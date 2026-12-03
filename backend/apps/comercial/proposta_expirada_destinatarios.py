"""Quem recebe o aviso das propostas comerciais expiradas."""

from __future__ import annotations

from django.contrib.auth import get_user_model

FUNCAO_EMAIL_PROPOSTA_EXPIRADA = 'receber-email-proposta-expirada'


def _google_email(user) -> str:
    return (getattr(user, 'google_email', None) or '').strip().lower()


def usuario_recebe_proposta_expirada(user) -> bool:
    if (getattr(user, 'status', '') or '') != 'ativo':
        return False
    if 'Comercial' not in (user.environments or []):
        return False
    funcoes = (user.funcoes or {}).get('Comercial') or []
    return FUNCAO_EMAIL_PROPOSTA_EXPIRADA in funcoes and bool(_google_email(user))


def destinatarios_proposta_expirada():
    User = get_user_model()
    candidatos = User.objects.filter(status='ativo').exclude(google_email__isnull=True).exclude(google_email='')
    return [user for user in candidatos if usuario_recebe_proposta_expirada(user)]
