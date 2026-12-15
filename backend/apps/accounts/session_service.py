"""Sessões JWT do ERP (web + app).

Modelo:
- Cada login cria uma AuthSession própria (web e app podem coexistir).
- Sair / trocar senha revoga TODAS as sessões do usuário (caem juntos).
- O JWT carrega `jti` = id da AuthSession; sem sessão ativa, a API recusa.
"""

from __future__ import annotations

import datetime
import uuid

import jwt
from django.conf import settings
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed

from .models import AuthSession


def _lifetime_minutes() -> int:
    return int(settings.JWT_SETTINGS.get('ACCESS_TOKEN_LIFETIME_MINUTES', 60))


def revoke_all_sessions(user) -> int:
    """Encerra todas as sessões ativas do usuário (web e app caem juntos)."""
    now = timezone.now()
    return AuthSession.objects.filter(user=user, revoked_at__isnull=True).update(revoked_at=now)


def issue_access_token(user) -> str:
    """Cria AuthSession e devolve JWT com `jti`. Não derruba outras sessões."""
    lifetime = _lifetime_minutes()
    expires_at = timezone.now() + datetime.timedelta(minutes=lifetime)
    session = AuthSession.objects.create(user=user, expires_at=expires_at)
    payload = {
        'user_id': user.id,
        'username': user.username,
        'name': user.name,
        'role_id': user.role_id,
        'jti': str(session.id),
        'exp': datetime.datetime.utcnow() + datetime.timedelta(minutes=lifetime),
    }
    return jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.JWT_SETTINGS.get('ALGORITHM', 'HS256'),
    )


def assert_session_active(jti: str) -> AuthSession:
    if not jti:
        raise AuthenticationFailed('Sessão inválida. Faça login novamente.')
    try:
        session_id = uuid.UUID(str(jti))
    except (TypeError, ValueError):
        raise AuthenticationFailed('Sessão inválida. Faça login novamente.') from None

    try:
        session = AuthSession.objects.get(pk=session_id)
    except AuthSession.DoesNotExist:
        raise AuthenticationFailed('Sessão inválida. Faça login novamente.') from None

    if session.revoked_at is not None:
        raise AuthenticationFailed('Sessão encerrada. Faça login novamente.')

    if session.expires_at <= timezone.now():
        raise AuthenticationFailed('Token expirado. Por favor, faça login novamente.')

    return session
