from datetime import datetime, timedelta

from django.contrib.auth import get_user_model
from django.core import mail
from django.test import TestCase, override_settings
from django.utils import timezone

from apps.comercial.models import AvisoPropostaExpiradaEnvio, PropostaComercial
from apps.comercial.proposta_expirada_destinatarios import FUNCAO_EMAIL_PROPOSTA_EXPIRADA
from apps.comercial.proposta_expirada_email import enviar_aviso_diario_se_devido

User = get_user_model()


def _as_16h(dia, hora):
    return timezone.make_aware(datetime(dia.year, dia.month, dia.day, hora, 0))


@override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
class AvisoPropostaExpiradaEmailTests(TestCase):
    def setUp(self):
        self.hoje = timezone.localdate()
        self.tarde = _as_16h(self.hoje, 16)
        User.objects.create_user(
            username='comercial_aviso_email',
            password='test123',
            role_id='2',
            status='ativo',
            environments=['Comercial'],
            funcoes={'Comercial': [FUNCAO_EMAIL_PROPOSTA_EXPIRADA]},
            google_email='aviso@transcamila.com.br',
        )

    def _expirada(self):
        return PropostaComercial.objects.create(
            tipo='armazenagem',
            status='enviada',
            validade='1 dia',
            data_proposta=self.hoje - timedelta(days=2),
            cliente_nome='CCAB Agro',
        )

    def test_antes_das_16_nao_envia(self):
        self._expirada()
        self.assertEqual(enviar_aviso_diario_se_devido(_as_16h(self.hoje, 15)), 'cedo')
        self.assertEqual(len(mail.outbox), 0)
        self.assertFalse(AvisoPropostaExpiradaEnvio.objects.filter(dia=self.hoje).exists())

    def test_as_16_envia_uma_vez_para_quem_marcou(self):
        self._expirada()
        self.assertEqual(enviar_aviso_diario_se_devido(self.tarde), 'enviado')
        self.assertEqual(enviar_aviso_diario_se_devido(self.tarde), 'ja_enviado')
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(mail.outbox[0].to, ['aviso@transcamila.com.br'])
        self.assertNotIn('teste do modelo', mail.outbox[0].subject)
        self.assertIn('CCAB Agro', mail.outbox[0].body)

    def test_sem_expirada_nao_envia_e_nao_repete_no_dia(self):
        PropostaComercial.objects.create(
            tipo='armazenagem',
            status='aprovada',
            validade='1 dia',
            data_proposta=self.hoje - timedelta(days=2),
            cliente_nome='Aceita',
        )
        self.assertEqual(enviar_aviso_diario_se_devido(self.tarde), 'sem_propostas')
        self.assertEqual(len(mail.outbox), 0)
        self.assertEqual(enviar_aviso_diario_se_devido(self.tarde), 'ja_enviado')

    def test_sem_destinatario_ignora_o_dia(self):
        self._expirada()
        User.objects.all().delete()
        self.assertEqual(enviar_aviso_diario_se_devido(self.tarde), 'sem_destinatarios')
        self.assertEqual(len(mail.outbox), 0)
        User.objects.create_user(
            username='comercial_aviso_tarde',
            password='test123',
            role_id='2',
            status='ativo',
            environments=['Comercial'],
            funcoes={'Comercial': [FUNCAO_EMAIL_PROPOSTA_EXPIRADA]},
            google_email='tarde@transcamila.com.br',
        )
        self.assertEqual(enviar_aviso_diario_se_devido(self.tarde), 'ja_enviado')
        self.assertEqual(len(mail.outbox), 0)
