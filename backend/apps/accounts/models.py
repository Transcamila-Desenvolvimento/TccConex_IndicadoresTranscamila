import uuid

from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class Role(models.Model):
    id = models.CharField(max_length=10, primary_key=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    permissions = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return self.name


class CustomUser(AbstractUser):
    # Full name representation
    name = models.CharField(max_length=255, blank=True)
    # Cargo / função operacional (opcional)
    cargo = models.CharField(max_length=120, blank=True, default='')
    # Telefone de contato (opcional) — usado na assinatura do e-mail comercial
    telefone = models.CharField(max_length=80, blank=True, default='')
    # CPF só com dígitos. Vazio nos cadastros anteriores à obrigatoriedade.
    cpf = models.CharField(max_length=11, blank=True, default='')

    # roleId: '1' = Admin, '2' = Operador
    role_id = models.CharField(max_length=10, default='2')
    
    # status: 'ativo' | 'inativo'
    status = models.CharField(max_length=15, default='ativo')
    
    # JSON arrays/objects for dynamic permissions configuration
    # Example: ["Financeiro", "Indicadores"]
    environments = models.JSONField(default=list, blank=True)
    
    # Example: {"Indicadores": ["Ibiporã (Matriz)", "Rondonópolis"], "Financeiro": ["Paranaguá"]}
    filiais = models.JSONField(default=dict, blank=True)

    # Indicadores/abas liberados no ambiente Indicadores (chaves de
    # constants.INDICADORES_KEYS). Lista vazia = acesso a todos.
    indicadores = models.JSONField(default=list, blank=True)

    # Recorte de filiais por indicador (chaves de constants.INDICADORES_COM_FILIAL).
    # Example: {"movimentacao-rh": ["MATRIZ"]}. Ausente/vazio = todas as filiais.
    indicador_filiais = models.JSONField(default=dict, blank=True)

    # Funções extras liberadas por ambiente para operadores.
    # Example: {"Faturamento": ["excluir-protocolos", "gerenciar-clientes"]}
    funcoes = models.JSONField(default=dict, blank=True)

    # Abas de menu liberadas por ambiente (exceto Indicadores).
    # Example: {"SGQ": ["home", "pesquisa-satisfacao"]}. Vazio no módulo = todas as abas.
    # A aba home é sempre incluída quando há recorte.
    abas = models.JSONField(default=dict, blank=True)

    # Filiais de cada rotina. Example: {"SGQ": {"pesquisa-satisfacao": ["Ibiporã (Matriz)"]}}.
    # Ausente ou lista vazia = todas as filiais liberadas no ambiente.
    aba_filiais = models.JSONField(default=dict, blank=True)

    # Filiais de cada função. Example: {"SGQ": {"criar-pesquisa": ["Ibiporã (Matriz)"]}}.
    # Ausente ou lista vazia = a função vale em todas as filiais do ambiente.
    funcao_filiais = models.JSONField(default=dict, blank=True)

    google_email = models.EmailField(blank=True, null=True)
    google_sub = models.CharField(max_length=255, blank=True, null=True)
    google_linked_at = models.DateTimeField(blank=True, null=True)
    google_token = models.JSONField(blank=True, null=True)
    google_picture_url = models.URLField(max_length=500, blank=True, default='')

    # Admin solicita; usuário deve trocar a senha no próximo acesso.
    must_change_password = models.BooleanField(default=False)

    class Meta(AbstractUser.Meta):
        constraints = [
            models.UniqueConstraint(
                fields=['cpf'],
                condition=models.Q(cpf__gt=''),
                name='accounts_user_cpf_unique',
            ),
        ]

    def __str__(self):
        return self.username

    @property
    def is_admin(self):
        return self.role_id == '1'

    @property
    def is_operator(self):
        return self.role_id == '2'

    @property
    def is_currently_active(self):
        return self.status == 'ativo'

    def filiais_do_indicador(self, indicador: str) -> list[str] | None:
        """Filiais liberadas no indicador; None = sem recorte (admin ou não configurado)."""
        if self.is_admin:
            return None
        return (self.indicador_filiais or {}).get(indicador) or None

    def has_funcao(self, module: str, funcao: str, filial: str = '') -> bool:
        """Admin tem todas as funções; operador só as liberadas em `funcoes`.

        Com `filial`, a função também precisa valer naquela unidade.
        Lista vazia em `funcao_filiais` significa todas as filiais.
        """
        if self.is_admin:
            return True
        if funcao not in (self.funcoes or {}).get(module, []):
            return False
        if not filial:
            return True
        lista = ((self.funcao_filiais or {}).get(module) or {}).get(funcao) or []
        if not lista:
            return True
        from apps.accounts.permissions import resolve_filial_name
        return resolve_filial_name(filial, lista) is not None


class AuthSession(models.Model):
    """Sessão de acesso do ERP (web/app). O JWT carrega o `jti` = id desta linha."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='auth_sessions',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'revoked_at']),
            models.Index(fields=['expires_at']),
        ]

    def __str__(self):
        return f'{self.user_id}:{self.id}'

    @property
    def is_active(self) -> bool:
        if self.revoked_at is not None:
            return False
        return self.expires_at > timezone.now()
