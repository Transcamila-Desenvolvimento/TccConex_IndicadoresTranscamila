import re
import unicodedata
from datetime import timedelta

import jwt
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password, make_password
from django.db.models import Q, QuerySet
from django.utils import timezone

from apps.accounts.constants import DEPARTAMENTOS_QUADRO
from apps.rh.import_service import clean_cpf
from apps.rh.models import Colaborador, FuncionarioQuadro

from .models import UsuarioMotorista

DEPARTAMENTO_MOTORISTAS = 'Motoristas'
_PARTICULAS = {'de', 'da', 'do', 'dos', 'das', 'e'}

# Sessão Frota (ERP) → tokens que batem com Colaborador.filial do Excel/quadro (MATRIZ, RONDONOPOLIS 05…).
_FROTA_FILIAL_RH_TOKENS: dict[str, tuple[str, ...]] = {
    'Ibiporã (Matriz)': ('MATRIZ', 'IBIPORA', 'IBIPORÃ'),
    'Rondonópolis': ('RONDONOPOLIS', 'RONDONÓPOLIS'),
}
_CARGO_MOTORISTA_TOKENS = ('MOTORISTA', 'CONDUTOR', 'CARRETEIRO')


def _sem_acento_upper(texto: str) -> str:
    normalizado = unicodedata.normalize('NFD', texto or '')
    return ''.join(c for c in normalizado if unicodedata.category(c) != 'Mn').upper()


def q_filial_rh_da_sessao_frota(filial_sessao: str) -> Q:
    """Filtra Colaborador.filial pelos nomes do quadro/Excel equivalentes à filial da sessão Frota."""
    q = Q(filial__iexact=(filial_sessao or '').strip())
    for token in _FROTA_FILIAL_RH_TOKENS.get(filial_sessao, ()):
        q |= Q(filial__icontains=token)
    return q


def q_motorista_quadro() -> Q:
    """Motorista no quadro vivo: categoria, departamento ou cargo típico."""
    q = Q(categoria__iexact='MOTORISTA') | Q(departamento__iexact=DEPARTAMENTO_MOTORISTAS)
    for token in _CARGO_MOTORISTA_TOKENS:
        q |= Q(cargo__icontains=token)
    return q


def colaboradores_motoristas_ativos(filial_sessao: str) -> QuerySet[Colaborador]:
    return (
        Colaborador.objects
        .filter(ativo=True, desconsiderado=False)
        .filter(q_filial_rh_da_sessao_frota(filial_sessao))
        .filter(q_motorista_quadro())
        .order_by('nome_completo')
    )


def colaborador_bate_filial_frota(filial_colaborador: str | None, filial_sessao: str) -> bool:
    if not filial_sessao:
        return False
    atual = (filial_colaborador or '').strip()
    if not atual:
        return False
    if atual.casefold() == filial_sessao.strip().casefold():
        return True
    atual_norm = _sem_acento_upper(atual)
    for token in _FROTA_FILIAL_RH_TOKENS.get(filial_sessao, ()):
        if _sem_acento_upper(token) in atual_norm:
            return True
    return False


def eh_motorista_colaborador(colaborador: Colaborador) -> bool:
    if (colaborador.categoria or '').strip().upper() == 'MOTORISTA':
        return True
    if (colaborador.departamento or '').strip() == DEPARTAMENTO_MOTORISTAS:
        return True
    cargo = (colaborador.cargo or '').upper()
    return any(token in cargo for token in _CARGO_MOTORISTA_TOKENS)


def sincronizar_funcionario_quadro(colaborador: Colaborador, filial_sessao: str) -> FuncionarioQuadro:
    """Espelha o colaborador ativo no FuncionarioQuadro (FK legado de usuários/ocorrências)."""
    cpf = clean_cpf(colaborador.cpf) or (colaborador.cpf or '').strip()
    funcionario, _ = FuncionarioQuadro.objects.update_or_create(
        cpf=cpf,
        defaults={
            'nome': colaborador.nome_completo,
            'filial': filial_sessao,
            'cargo': colaborador.cargo or '',
            'departamento': DEPARTAMENTO_MOTORISTAS,
            'data_admissao': colaborador.data_admissao,
            'data_demissao': colaborador.data_demissao,
            'ativo': bool(colaborador.ativo),
        },
    )
    return funcionario


def sincronizar_motoristas_da_filial(filial_sessao: str) -> list[FuncionarioQuadro]:
    return [
        sincronizar_funcionario_quadro(colaborador, filial_sessao)
        for colaborador in colaboradores_motoristas_ativos(filial_sessao)
    ]


def _token(parte: str) -> str:
    texto = unicodedata.normalize('NFD', parte)
    texto = ''.join(caractere for caractere in texto if unicodedata.category(caractere) != 'Mn')
    return re.sub(r'[^a-z0-9]', '', texto.lower())


def partes_do_nome(nome: str) -> tuple[str, str]:
    partes = []
    for bruta in (nome or '').split():
        token = _token(bruta)
        if token and token not in _PARTICULAS:
            partes.append(token)
    if len(partes) < 2:
        raise ValueError('O nome do colaborador precisa ter nome e sobrenome para montar o usuário.')
    return partes[0], partes[-1]


def usernames_ocupados() -> set[str]:
    do_app = UsuarioMotorista.objects.values_list('username', flat=True)
    do_erp = get_user_model().objects.values_list('username', flat=True)
    return {item.lower() for item in [*do_app, *do_erp] if item}


def username_disponivel(nome: str, ocupados: set[str] | None = None) -> str:
    primeiro, ultimo = partes_do_nome(nome)
    base = f'{primeiro}.{ultimo}'
    usados = ocupados if ocupados is not None else usernames_ocupados()
    if base not in usados:
        return base
    numero = 2
    while f'{base}{numero}' in usados:
        numero += 1
    return f'{base}{numero}'


def motorista_elegivel(funcionario: FuncionarioQuadro, filial: str) -> str | None:
    """Valida elegibilidade preferindo o quadro vivo (Colaborador); fallback no espelho legado."""
    if DEPARTAMENTO_MOTORISTAS not in DEPARTAMENTOS_QUADRO:
        return 'Departamento de motoristas indisponível.'

    cpf = clean_cpf(funcionario.cpf) or (funcionario.cpf or '').strip()
    colaborador = Colaborador.objects.filter(cpf=cpf).first() if cpf else None
    if colaborador is not None:
        if not colaborador.ativo or colaborador.desconsiderado:
            return 'Somente colaboradores ativos do quadro podem receber usuário.'
        if not eh_motorista_colaborador(colaborador):
            return 'Somente motoristas do quadro de ativos podem receber usuário.'
        if not colaborador_bate_filial_frota(colaborador.filial, filial):
            return 'O colaborador não pertence à filial selecionada.'
        return None

    if not funcionario.ativo:
        return 'Somente colaboradores ativos podem receber usuário.'
    if (funcionario.departamento or '') != DEPARTAMENTO_MOTORISTAS:
        return 'Somente colaboradores do departamento Motoristas podem receber usuário.'
    if funcionario.filial != filial and not colaborador_bate_filial_frota(funcionario.filial, filial):
        return 'O colaborador não pertence à filial selecionada.'
    return None


def aplicar_senha(usuario: UsuarioMotorista, senha: str) -> None:
    usuario.password = make_password(senha)


TOKEN_MOTORISTA_DIAS = 7


def emitir_token_motorista(usuario: UsuarioMotorista) -> str:
    payload = {
        'tipo': 'motorista',
        'motorista_id': usuario.pk,
        'username': usuario.username,
        'exp': timezone.now() + timedelta(days=TOKEN_MOTORISTA_DIAS),
    }
    token = jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.JWT_SETTINGS.get('ALGORITHM', 'HS256'),
    )
    return token if isinstance(token, str) else token.decode()


def usuario_pelo_token(token: str) -> UsuarioMotorista:
    payload = jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[settings.JWT_SETTINGS.get('ALGORITHM', 'HS256')],
    )
    if payload.get('tipo') != 'motorista' or not payload.get('motorista_id'):
        raise jwt.InvalidTokenError('Token de motorista inválido.')
    return (
        UsuarioMotorista.objects
        .select_related('funcionario')
        .get(pk=payload['motorista_id'])
    )


def senha_confere(usuario: UsuarioMotorista, senha: str) -> bool:
    return bool(senha) and check_password(senha, usuario.password)
