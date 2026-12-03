from django.contrib.auth import get_user_model
from django.test import TestCase

from apps.accounts.constants import FUNCOES_POR_AMBIENTE

from .proposta_expirada_destinatarios import (
    FUNCAO_EMAIL_PROPOSTA_EXPIRADA,
    destinatarios_proposta_expirada,
)

User = get_user_model()


class DestinatariosPropostaExpiradaTests(TestCase):
    def test_funcao_esta_no_catalogo_comercial(self):
        self.assertIn(FUNCAO_EMAIL_PROPOSTA_EXPIRADA, FUNCOES_POR_AMBIENTE['Comercial'])

    def test_so_entra_quem_marcou_a_funcao_e_tem_email(self):
        marcado = User.objects.create_user(
            username='comercial_aviso',
            password='test123',
            role_id='2',
            status='ativo',
            environments=['Comercial'],
            funcoes={'Comercial': [FUNCAO_EMAIL_PROPOSTA_EXPIRADA]},
            google_email='aviso@transcamila.com.br',
        )
        User.objects.create_user(
            username='comercial_sem_aviso',
            password='test123',
            role_id='2',
            status='ativo',
            environments=['Comercial'],
            funcoes={'Comercial': ['gerenciar-propostas']},
            google_email='sem-aviso@transcamila.com.br',
        )
        User.objects.create_user(
            username='comercial_sem_email',
            password='test123',
            role_id='2',
            status='ativo',
            environments=['Comercial'],
            funcoes={'Comercial': [FUNCAO_EMAIL_PROPOSTA_EXPIRADA]},
            google_email='',
        )

        destinatarios = destinatarios_proposta_expirada()
        self.assertEqual([user.pk for user in destinatarios], [marcado.pk])
