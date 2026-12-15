import datetime
import jwt
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db.models import Q
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .google_contacts_service import build_google_token_record, fetch_google_contacts
from .google_gmail_service import GMAIL_SEND_SCOPE
from .google_oauth import build_google_auth_url, exchange_code_for_link, google_oauth_configured
from .models import Role
from .pagination import UserPagination
from .session_service import issue_access_token, revoke_all_sessions
from apps.audit.services import record_audit

from .serializers import (
    ChangePasswordSerializer,
    CreateUserSerializer,
    LoginSerializer,
    RoleSerializer,
    UpdateUserSerializer,
    UserDirectorySerializer,
    UserSerializer,
)

User = get_user_model()


def _build_google_oauth_state(user_id: int) -> str:
    payload = {
        'purpose': 'google_link',
        'user_id': user_id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(minutes=15),
    }
    return jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.JWT_SETTINGS.get('ALGORITHM', 'HS256'),
    )


def _validate_google_oauth_state(state: str, user_id: int) -> bool:
    try:
        payload = jwt.decode(
            state,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_SETTINGS.get('ALGORITHM', 'HS256')],
        )
    except jwt.PyJWTError:
        return False
    return payload.get('purpose') == 'google_link' and payload.get('user_id') == user_id


def _apply_google_link(user, userinfo: dict, token_data: dict | None = None) -> None:
    email = userinfo.get('email')
    google_sub = userinfo.get('sub')
    email_verified = userinfo.get('email_verified', False)
    hosted_domain = userinfo.get('hd')

    if not email or not google_sub:
        raise ValueError('Google não retornou e-mail válido.')

    if not email_verified:
        raise ValueError('O e-mail Google informado não está verificado.')

    expected_hd = getattr(settings, 'GOOGLE_OAUTH_HD', '') or ''
    if expected_hd and hosted_domain and hosted_domain != expected_hd:
        raise ValueError(f'Use uma conta @{expected_hd} para vincular.')

    if expected_hd and not email.lower().endswith(f'@{expected_hd}'):
        raise ValueError(f'Use uma conta corporativa @{expected_hd}.')

    existing = User.objects.filter(google_sub=google_sub).exclude(pk=user.pk).first()
    if existing:
        raise ValueError('Esta conta Google já está vinculada a outro usuário.')

    user.google_email = email
    user.google_sub = google_sub
    user.google_linked_at = timezone.now()
    user.google_picture_url = (userinfo.get('picture') or '')[:500]
    if token_data:
        previous = user.google_token if isinstance(user.google_token, dict) else None
        user.google_token = build_google_token_record(token_data, userinfo, previous=previous)
    user.save(update_fields=[
        'google_email', 'google_sub', 'google_linked_at', 'google_token', 'google_picture_url',
    ])


def generate_jwt_token(user):
    """Emite JWT com AuthSession. Web e app podem ter sessões simultâneas."""
    return issue_access_token(user)


class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        username = serializer.validated_data['username']
        password = serializer.validated_data['password']

        try:
            user = User.objects.get(username__iexact=username)
        except User.DoesNotExist:
            return Response(
                {"detail": "Nome de usuário ou senha incorretos."}, 
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.check_password(password):
            return Response(
                {"detail": "Nome de usuário ou senha incorretos."}, 
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_currently_active:
            return Response(
                {"detail": "Este usuário foi desativado pela administração."}, 
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            user.last_login = timezone.now()
            user.save(update_fields=['last_login'])
        except Exception:
            # Não bloqueia o login se o banco recusar last_login (ex.: datetime naive).
            pass

        try:
            record_audit(user, 'login', 'Login realizado com sucesso.')
        except Exception:
            pass

        token = generate_jwt_token(user)
        user_data = UserSerializer(user).data

        return Response({
            "token": token,
            "user": user_data
        }, status=status.HTTP_200_OK)


class LogoutAPIView(APIView):
    """Encerra todas as sessões ativas do usuário (web e app)."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        revoke_all_sessions(request.user)
        try:
            record_audit(request.user, 'logout', 'Sessão encerrada em todos os dispositivos.')
        except Exception:
            pass
        return Response({'detail': 'Sessão encerrada.'}, status=status.HTTP_200_OK)


class UserProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)


class GoogleLinkAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not google_oauth_configured():
            return Response(
                {'detail': 'Integração Google não configurada no servidor.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        state = _build_google_oauth_state(request.user.id)
        return Response({'authUrl': build_google_auth_url(state)}, status=status.HTTP_200_OK)


class GoogleCallbackAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        code = request.data.get('code')
        state = request.data.get('state')
        if not code or not state:
            return Response({'detail': 'Parâmetros OAuth inválidos.'}, status=status.HTTP_400_BAD_REQUEST)
        if not _validate_google_oauth_state(state, request.user.id):
            return Response({'detail': 'State OAuth inválido ou expirado.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            userinfo, token_data = exchange_code_for_link(code)
            _apply_google_link(request.user, userinfo, token_data)
        except ValueError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        granted = (request.user.google_token or {}).get('scopes') or []
        if GMAIL_SEND_SCOPE not in granted:
            return Response(
                {
                    **UserSerializer(request.user).data,
                    'googleMailWarning': (
                        'A conta foi vinculada, mas o Google não autorizou o envio de e-mail. '
                        'Confira se a permissão Gmail aparece na tela de consentimento.'
                    ),
                },
                status=status.HTTP_200_OK,
            )

        return Response(UserSerializer(request.user).data, status=status.HTTP_200_OK)


class GoogleUnlinkAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        if not user.google_email:
            return Response(
                {'detail': 'Nenhuma conta Google vinculada.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.google_email = None
        user.google_sub = None
        user.google_linked_at = None
        user.google_token = None
        user.google_picture_url = ''
        user.save(update_fields=[
            'google_email', 'google_sub', 'google_linked_at', 'google_token', 'google_picture_url',
        ])
        return Response(UserSerializer(user).data, status=status.HTTP_200_OK)


class GoogleContactsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            contacts = fetch_google_contacts(request.user)
        except ValueError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'contacts': contacts}, status=status.HTTP_200_OK)


class UserDirectoryAPIView(APIView):
    """Usuários ativos de um módulo — para atribuição colaborativa (ex.: Marketing)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        from .constants import ACTIVE_ENVIRONMENTS, normalize_environment

        module = normalize_environment((request.query_params.get('module') or 'Marketing').strip())
        if module not in ACTIVE_ENVIRONMENTS:
            return Response({'detail': 'Módulo inválido.'}, status=status.HTTP_400_BAD_REQUEST)

        user_envs = [normalize_environment(e) for e in (request.user.environments or [])]
        if not request.user.is_admin and module not in user_envs:
            return Response(
                {'detail': 'Acesso negado a este diretório de usuários.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        members = []
        for user in User.objects.filter(status='ativo').order_by('name', 'username'):
            envs = [normalize_environment(e) for e in (user.environments or [])]
            if user.is_admin or module in envs:
                members.append(user)

        return Response(UserDirectorySerializer(members, many=True).data)


class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    """Lista papéis disponíveis para atribuição a usuários (somente admin)."""
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        if not request.user.is_admin:
            self.permission_denied(
                request,
                message="Acesso negado. Apenas administradores possuem acesso a este recurso.",
            )


class UserManagementViewSet(viewsets.ModelViewSet):
    """
    CRUD Endpoint for managing users, restricted to admin users.
    """
    queryset = User.objects.all().order_by('-id')
    permission_classes = [IsAuthenticated]
    pagination_class = UserPagination

    def get_serializer_class(self):
        if self.action == 'create':
            return CreateUserSerializer
        elif self.action in ['update', 'partial_update']:
            return UpdateUserSerializer
        return UserSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        if self.action != 'list':
            return qs

        params = self.request.query_params

        search = (params.get('search') or '').strip()
        if search:
            consulta = Q(username__icontains=search) | Q(name__icontains=search)
            digitos = ''.join(caractere for caractere in search if caractere.isdigit())
            if digitos:
                consulta |= Q(cpf__icontains=digitos)
            qs = qs.filter(consulta)

        role_id = (params.get('roleId') or '').strip()
        if role_id:
            qs = qs.filter(role_id=role_id)

        status_param = (params.get('status') or '').strip()
        if status_param:
            qs = qs.filter(status=status_param)

        return qs

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        # Check permissions - only role_id == '1' (Admin) can manage users
        if not request.user.is_admin:
            self.permission_denied(
                request, 
                message="Acesso negado. Apenas administradores possuem acesso a este recurso."
            )

    @action(detail=False, methods=['get'], url_path='indicador-filiais-opcoes')
    def indicador_filiais_opcoes(self, request):
        """Filiais que podem ser recortadas por indicador (ver INDICADORES_COM_FILIAL)."""
        from apps.indicadores.rh_indicador_service import listar_filiais_rh

        return Response({'movimentacao-rh': listar_filiais_rh()})

    def perform_create(self, serializer):
        user = serializer.save()
        record_audit(
            self.request.user,
            'usuario.criado',
            f'Usuário {user.username} criado.',
        )

    def perform_update(self, serializer):
        instance = serializer.instance
        if instance.id == self.request.user.id and instance.role_id == '1':
            new_role_id = serializer.validated_data.get('role_id', instance.role_id)
            if new_role_id != '1':
                raise ValidationError({
                    'roleId': 'Não é permitido remover sua própria permissão de administrador.',
                })

        user = serializer.save()
        record_audit(
            self.request.user,
            'usuario.atualizado',
            f'Usuário {user.username} atualizado.',
        )

    def perform_destroy(self, instance):
        username = instance.username
        super().perform_destroy(instance)
        record_audit(
            self.request.user,
            'usuario.excluido',
            f'Usuário {username} excluído.',
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.id == request.user.id:
            return Response(
                {"detail": "Não é permitido excluir seu próprio usuário conectado."}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        self.perform_destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['post'])
    def toggle_status(self, request, pk=None):
        user_to_toggle = self.get_object()
        if user_to_toggle.id == request.user.id:
            return Response(
                {"detail": "Não é permitido alterar o status do seu próprio usuário."}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user_to_toggle.status = 'inativo' if user_to_toggle.status == 'ativo' else 'ativo'
        user_to_toggle.save()
        record_audit(
            request.user,
            'usuario.status',
            f'Usuário {user_to_toggle.username} alterado para {user_to_toggle.status}.',
        )
        return Response({
            "id": user_to_toggle.id,
            "username": user_to_toggle.username,
            "status": user_to_toggle.status
        }, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='force-password-change')
    def force_password_change(self, request, pk=None):
        """Solicita que o usuário altere a senha no próximo acesso."""
        target = self.get_object()
        if target.id == request.user.id:
            return Response(
                {"detail": "Use a troca de senha da própria conta para alterar sua senha."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if target.status != 'ativo':
            return Response(
                {"detail": "Só é possível solicitar redefinição para usuários ativos."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        target.must_change_password = True
        target.save(update_fields=['must_change_password'])
        record_audit(
            request.user,
            'usuario.senha.redefinicao_solicitada',
            f'Redefinição de senha solicitada para {target.username}.',
        )
        return Response({
            'id': target.id,
            'username': target.username,
            'mustChangePassword': True,
        }, status=status.HTTP_200_OK)


class ChangePasswordAPIView(APIView):
    """Troca de senha do próprio usuário (obrigatória quando must_change_password)."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = request.user
        current = serializer.validated_data['currentPassword']
        new_password = serializer.validated_data['newPassword']

        if not user.check_password(current):
            return Response(
                {'currentPassword': ['Senha atual incorreta.']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(new_password)
        user.must_change_password = False
        user.save(update_fields=['password', 'must_change_password'])
        # Senha nova: encerra web/app antigos e emite sessão só para este cliente.
        revoke_all_sessions(user)
        new_token = issue_access_token(user)
        record_audit(
            user,
            'usuario.senha.alterada',
            f'Senha alterada por {user.username}.',
        )
        data = UserSerializer(user).data
        data['token'] = new_token
        return Response(data, status=status.HTTP_200_OK)
