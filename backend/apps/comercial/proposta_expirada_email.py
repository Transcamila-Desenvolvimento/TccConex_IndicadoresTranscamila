"""Aviso diário de propostas comerciais expiradas, às 16:00 de Brasília."""

from __future__ import annotations

import logging
import os
import sys
import threading
import time

from django.core.mail import EmailMessage
from django.db import IntegrityError, connection, transaction
from django.template.loader import render_to_string
from django.utils import timezone

from .homologacao_email_service import LOGO_CID, _from_email_sistema, _logo_tccconex_bytes
from .models import AvisoPropostaExpiradaEnvio, PropostaComercial, SITUACAO_PROPOSTA_EXPIRADA
from .proposta_expirada_destinatarios import destinatarios_proposta_expirada
from .proposta_tarifas import rotulo_revisao

logger = logging.getLogger(__name__)

MAX_PROPOSTAS_EMAIL = 40
HORA_ENVIO = 16
_agenda_iniciada = False


def _rotulo_servico(proposta) -> str:
    base = proposta.get_tipo_display() or 'Proposta'
    if proposta.tipo != 'transporte_rodoviario':
        return base
    if proposta.inclui_transferencia:
        operacao = 'Transferência'
    elif proposta.inclui_distribuicao:
        operacao = 'Distribuição'
    elif proposta.inclui_op_portuaria:
        operacao = 'Logística Retroportuária'
    elif proposta.inclui_spot:
        operacao = 'SPOT'
    elif proposta.inclui_carga_fechada:
        operacao = 'Carga Fechada'
    else:
        return base
    return f'{base} · {operacao}'


def _nome_cliente(proposta) -> str:
    cliente = proposta.cliente
    if cliente is not None:
        nome = (cliente.razao_social or cliente.nome_fantasia or '').strip()
        if nome:
            return nome
    return (proposta.cliente_nome or '').strip() or '—'


def propostas_expiradas(hoje=None):
    hoje = hoje or timezone.localdate()
    encontradas = []
    consultas = PropostaComercial.objects.select_related('cliente').order_by('numero', 'ano')
    for proposta in consultas.iterator():
        if proposta.situacao(hoje) != SITUACAO_PROPOSTA_EXPIRADA:
            continue
        vencimento = proposta.data_vencimento()
        encontradas.append({
            'numero': rotulo_revisao(proposta),
            'cliente': _nome_cliente(proposta),
            'servico': _rotulo_servico(proposta),
            'vencimento': vencimento.strftime('%d/%m/%Y') if vencimento else '—',
            'ordem': vencimento or hoje,
        })
    encontradas.sort(key=lambda item: (item['ordem'], item['numero']))
    for item in encontradas:
        item.pop('ordem', None)
    return encontradas


def enviar_propostas_expiradas(destinos: list[str], *, teste: bool = False) -> int:
    itens = propostas_expiradas()
    visiveis = itens[:MAX_PROPOSTAS_EMAIL]
    html_body = render_to_string('comercial/emails/propostas_expiradas.html', {
        'total': len(itens),
        'propostas': visiveis,
        'restantes': max(len(itens) - len(visiveis), 0),
        'teste': teste,
        'logo_cid': LOGO_CID if _logo_tccconex_bytes() else '',
    })
    assunto = 'TccConex — Propostas comerciais expiradas'
    if teste:
        assunto = f'{assunto} (teste do modelo)'
    if itens:
        assunto = f'{assunto}: {len(itens)}'
    email_obj = EmailMessage(
        subject=assunto,
        body=html_body,
        from_email=_from_email_sistema(),
        to=destinos,
    )
    email_obj.content_subtype = 'html'
    logo_bytes = _logo_tccconex_bytes()
    if logo_bytes:
        from email.mime.image import MIMEImage

        logo = MIMEImage(logo_bytes, _subtype='png')
        logo.add_header('Content-ID', f'<{LOGO_CID}>')
        logo.add_header('Content-Disposition', 'inline', filename='Logo_TccConex_Branca.png')
        email_obj.attach(logo)
    email_obj.send(fail_silently=False)
    return len(itens)


def _emails_destinatarios() -> list[str]:
    vistos = []
    for user in destinatarios_proposta_expirada():
        email = (user.google_email or '').strip()
        if email and email.lower() not in {item.lower() for item in vistos}:
            vistos.append(email)
    return vistos


def enviar_aviso_diario_se_devido(agora=None) -> str:
    """Envia no máximo um aviso por dia, só a partir das 16:00 no fuso do sistema."""
    agora = timezone.localtime(agora or timezone.now())
    if agora.hour < HORA_ENVIO:
        return 'cedo'
    dia = agora.date()
    if AvisoPropostaExpiradaEnvio.objects.filter(dia=dia).exists():
        return 'ja_enviado'
    itens = propostas_expiradas(dia)
    if not itens:
        AvisoPropostaExpiradaEnvio.objects.get_or_create(dia=dia)
        return 'sem_propostas'
    destinos = _emails_destinatarios()
    if not destinos:
        AvisoPropostaExpiradaEnvio.objects.get_or_create(dia=dia)
        return 'sem_destinatarios'
    try:
        with transaction.atomic():
            registro = AvisoPropostaExpiradaEnvio.objects.create(dia=dia)
    except IntegrityError:
        return 'ja_enviado'
    try:
        quantidade = enviar_propostas_expiradas(destinos)
    except Exception:
        registro.delete()
        raise
    registro.quantidade = quantidade
    registro.destinatarios = len(destinos)
    registro.save(update_fields=['quantidade', 'destinatarios'])
    logger.info('Aviso de propostas expiradas enviado para %s destinatário(s).', len(destinos))
    return 'enviado'


def _loop_agenda_aviso() -> None:
    while True:
        try:
            enviar_aviso_diario_se_devido()
        except Exception:
            logger.exception('Falha no aviso diário de propostas expiradas')
        finally:
            connection.close()
        time.sleep(30)


def iniciar_agenda_aviso_proposta_expirada() -> None:
    """Confere o horário enquanto o processo está no ar. Não usa um agendador externo."""
    global _agenda_iniciada
    if _agenda_iniciada:
        return
    comando = sys.argv[1] if len(sys.argv) > 1 else ''
    if comando in {'test', 'migrate', 'makemigrations', 'shell', 'collectstatic', 'check'}:
        return
    if comando == 'runserver' and os.environ.get('RUN_MAIN') != 'true':
        return
    _agenda_iniciada = True
    threading.Thread(
        target=_loop_agenda_aviso,
        name='aviso-proposta-expirada',
        daemon=True,
    ).start()
