from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.views import generate_jwt_token

User = get_user_model()


def auth_headers(user, env='Financeiro', filial=''):
    headers = {
        'HTTP_AUTHORIZATION': f'Bearer {generate_jwt_token(user)}',
        'HTTP_X_PROTHON_ENVIRONMENT': env,
    }
    if filial:
        headers['HTTP_X_PROTHON_FILIAL'] = filial
    return headers


class AuthAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin_test',
            password='admin123',
            role_id='1',
            name='Admin Test',
            environments=['Administração', 'Financeiro', 'Indicadores', 'Compras'],
            filiais={
                'Financeiro': ['Ibiporã (Matriz)'],
                'Indicadores': ['Ibiporã (Matriz)'],
                'Compras': ['Ibiporã (Matriz)'],
            },
        )
        self.operator = User.objects.create_user(
            username='oper_test',
            password='oper123',
            role_id='2',
            name='Operador Test',
            environments=['Financeiro'],
            filiais={'Financeiro': ['Ibiporã (Matriz)']},
        )

    def test_login_success_returns_token(self):
        response = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'admin123',
        })
        self.assertEqual(response.status_code, 200)
        self.assertIn('token', response.data)
        self.assertIn('user', response.data)

    def test_login_succeeds_with_blank_google_fields(self):
        self.admin.google_email = ''
        self.admin.google_picture_url = ''
        self.admin.save(update_fields=['google_email', 'google_picture_url'])
        response = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'admin123',
        })
        self.assertEqual(response.status_code, 200)
        self.assertIn('token', response.data)

    def test_login_invalid_credentials(self):
        response = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'wrong',
        })
        self.assertEqual(response.status_code, 401)

    def test_profile_requires_authentication(self):
        response = self.client.get('/api/auth/profile/')
        self.assertIn(response.status_code, (401, 403))

    def test_profile_with_valid_token(self):
        response = self.client.get('/api/auth/profile/', **auth_headers(self.admin))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['username'], 'admin_test')

    def test_logout_revokes_all_sessions(self):
        web = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'admin123',
        })
        app = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'admin123',
        })
        self.assertEqual(web.status_code, 200)
        self.assertEqual(app.status_code, 200)
        web_token = web.data['token']
        app_token = app.data['token']
        self.assertNotEqual(web_token, app_token)

        # Enquanto ninguém sai, web e app convivem.
        self.assertEqual(
            self.client.get('/api/auth/profile/', HTTP_AUTHORIZATION=f'Bearer {web_token}').status_code,
            200,
        )
        self.assertEqual(
            self.client.get('/api/auth/profile/', HTTP_AUTHORIZATION=f'Bearer {app_token}').status_code,
            200,
        )

        logout = self.client.post(
            '/api/auth/logout/',
            HTTP_AUTHORIZATION=f'Bearer {web_token}',
        )
        self.assertEqual(logout.status_code, 200)

        # Sair em um cliente derruba todos.
        self.assertIn(
            self.client.get('/api/auth/profile/', HTTP_AUTHORIZATION=f'Bearer {web_token}').status_code,
            (401, 403),
        )
        self.assertIn(
            self.client.get('/api/auth/profile/', HTTP_AUTHORIZATION=f'Bearer {app_token}').status_code,
            (401, 403),
        )

    def test_concurrent_logins_keep_both_sessions(self):
        first = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'admin123',
        })
        second = self.client.post('/api/auth/login/', {
            'username': 'admin_test',
            'password': 'admin123',
        })
        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 200)
        old_token = first.data['token']
        new_token = second.data['token']
        self.assertNotEqual(old_token, new_token)

        self.assertEqual(
            self.client.get('/api/auth/profile/', HTTP_AUTHORIZATION=f'Bearer {old_token}').status_code,
            200,
        )
        self.assertEqual(
            self.client.get('/api/auth/profile/', HTTP_AUTHORIZATION=f'Bearer {new_token}').status_code,
            200,
        )

    def test_non_admin_cannot_manage_users(self):
        response = self.client.get('/api/auth/users/', **auth_headers(self.operator, 'Administração'))
        self.assertEqual(response.status_code, 403)

    def test_admin_can_list_users(self):
        response = self.client.get('/api/auth/users/', **auth_headers(self.admin, 'Administração'))
        self.assertEqual(response.status_code, 200)
        self.assertIn('results', response.data)
        self.assertIn('count', response.data)

    def test_admin_list_users_includes_google_email(self):
        self.admin.google_email = 'admin.google@transcamila.com.br'
        self.admin.save(update_fields=['google_email'])
        response = self.client.get('/api/auth/users/', **auth_headers(self.admin, 'Administração'))
        self.assertEqual(response.status_code, 200)
        by_username = {row['username']: row for row in response.data['results']}
        self.assertEqual(by_username['admin_test']['googleEmail'], 'admin.google@transcamila.com.br')
        self.assertIn(by_username['oper_test'].get('googleEmail'), (None, ''))

    def test_google_link_requires_configuration(self):
        response = self.client.get('/api/auth/profile/google/link/', **auth_headers(self.admin))
        if response.status_code == 503:
            self.assertIn('detail', response.data)
        else:
            self.assertEqual(response.status_code, 200)
            self.assertIn('authUrl', response.data)

    def test_google_unlink_without_linked_account(self):
        response = self.client.post('/api/auth/profile/google/unlink/', **auth_headers(self.admin))
        self.assertEqual(response.status_code, 400)

    def test_admin_can_force_password_change(self):
        response = self.client.post(
            f'/api/auth/users/{self.operator.id}/force-password-change/',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['mustChangePassword'])
        self.operator.refresh_from_db()
        self.assertTrue(self.operator.must_change_password)

    def test_force_password_change_cannot_target_self(self):
        response = self.client.post(
            f'/api/auth/users/{self.admin.id}/force-password-change/',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 400)

    def test_change_password_clears_must_change_flag(self):
        self.operator.must_change_password = True
        self.operator.save(update_fields=['must_change_password'])

        response = self.client.post(
            '/api/auth/profile/change-password/',
            {
                'currentPassword': 'oper123',
                'newPassword': 'nova456',
                'confirmPassword': 'nova456',
            },
            **auth_headers(self.operator),
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data['mustChangePassword'])
        self.operator.refresh_from_db()
        self.assertTrue(self.operator.check_password('nova456'))
        self.assertFalse(self.operator.must_change_password)

    def test_login_includes_must_change_password(self):
        self.operator.must_change_password = True
        self.operator.save(update_fields=['must_change_password'])
        response = self.client.post('/api/auth/login/', {
            'username': 'oper_test',
            'password': 'oper123',
        })
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['user']['mustChangePassword'])


class ModulePermissionTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.finance_user = User.objects.create_user(
            username='fin_user',
            password='fin123',
            role_id='2',
            environments=['Financeiro'],
            filiais={'Financeiro': ['Ibiporã (Matriz)']},
        )
        self.indicadores_user = User.objects.create_user(
            username='ind_user',
            password='ind123',
            role_id='2',
            environments=['Indicadores'],
            filiais={'Indicadores': ['Ibiporã (Matriz)']},
        )

    def test_financeiro_denied_with_wrong_environment_header(self):
        response = self.client.get(
            '/api/financeiro/batches/',
            **auth_headers(self.finance_user, 'Indicadores', 'Ibiporã (Matriz)'),
        )
        self.assertEqual(response.status_code, 403)

    def test_indicadores_requires_filial_in_session(self):
        response = self.client.get(
            '/api/indicadores/kpis/',
            **auth_headers(self.indicadores_user, 'Indicadores'),
        )
        self.assertEqual(response.status_code, 403)

    def test_indicadores_allowed_with_filial(self):
        response = self.client.get(
            '/api/indicadores/kpis/',
            **auth_headers(self.indicadores_user, 'Indicadores', 'Ibiporã (Matriz)'),
        )
        self.assertEqual(response.status_code, 200)

    def test_compras_allowed_with_filial(self):
        # Compras é ambiente global (como Financeiro/RH): não exige filial na sessão.
        compras_user = User.objects.create_user(
            username='compras_user',
            password='com123',
            role_id='2',
            environments=['Compras'],
            filiais={'Compras': ['Ibiporã (Matriz)']},
        )
        from apps.accounts.permissions import check_module_request_access
        class MockRequest:
            def __init__(self, user, env, filial):
                self.user = user
                self.META = {
                    'HTTP_X_PROTHON_ENVIRONMENT': env,
                    'HTTP_X_PROTHON_FILIAL': filial
                }
        
        req = MockRequest(compras_user, 'Compras', 'Ibiporã (Matriz)')
        self.assertTrue(check_module_request_access(compras_user, req, 'Compras'))

        req_no_filial = MockRequest(compras_user, 'Compras', '')
        self.assertTrue(check_module_request_access(compras_user, req_no_filial, 'Compras'))

    def test_rh_allowed_with_filial(self):
        rh_user = User.objects.create_user(
            username='rh_user',
            password='rh123',
            role_id='2',
            environments=['RH'],
            filiais={'RH': ['Ibiporã (Matriz)']},
        )
        from apps.accounts.permissions import check_module_request_access
        class MockRequest:
            def __init__(self, user, env, filial):
                self.user = user
                self.META = {
                    'HTTP_X_PROTHON_ENVIRONMENT': env,
                    'HTTP_X_PROTHON_FILIAL': filial
                }
        
        req = MockRequest(rh_user, 'RH', 'Ibiporã (Matriz)')
        self.assertTrue(check_module_request_access(rh_user, req, 'RH'))

        req_no_filial = MockRequest(rh_user, 'RH', '')
        self.assertTrue(check_module_request_access(rh_user, req_no_filial, 'RH'))


class UserManagementPaginationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin_users_test',
            password='admin123',
            role_id='1',
            name='Admin Users Test',
            environments=['Administração'],
        )
        for i in range(15):
            User.objects.create_user(
                username=f'oper_{i:02d}',
                password='oper123',
                role_id='2',
                name=f'Operador Teste {i:02d}',
                status='ativo' if i % 2 == 0 else 'inativo',
                environments=['Financeiro'],
                filiais={'Financeiro': ['Ibiporã (Matriz)']},
            )

    def test_users_list_is_paginated(self):
        response = self.client.get('/api/auth/users/', **auth_headers(self.admin, 'Administração'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 16)
        self.assertEqual(len(response.data['results']), 10)

    def test_users_list_filters_by_status(self):
        response = self.client.get(
            '/api/auth/users/',
            {'status': 'inativo'},
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 7)
        self.assertTrue(all(row['status'] == 'inativo' for row in response.data['results']))

    def test_users_list_filters_by_role(self):
        response = self.client.get(
            '/api/auth/users/',
            {'roleId': '1'},
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 1)

    def test_users_list_search_by_name_or_username(self):
        response = self.client.get(
            '/api/auth/users/',
            {'search': 'Teste 01'},
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['username'], 'oper_01')

    def test_create_and_update_user_telefone_opcional(self):
        create = self.client.post(
            '/api/auth/users/',
            {
                'username': 'oper_fone',
                'name': 'Operador Telefone',
                'password': 'senha123',
                'roleId': '2',
                'status': 'ativo',
                'cargo': 'Analista Comercial',
                'telefone': '(43) 99999-1234',
                'cpf': '390.533.447-05',
                'environments': ['Comercial'],
                'filiais': {'Comercial': ['Ibiporã (Matriz)']},
            },
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(create.status_code, 201, create.content)
        self.assertEqual(create.data['telefone'], '(43) 99999-1234')
        self.assertEqual(create.data['cargo'], 'Analista Comercial')
        self.assertEqual(create.data['cpf'], '390.533.447-05')
        user_id = create.data['id']

        update = self.client.patch(
            f'/api/auth/users/{user_id}/',
            {'telefone': ''},
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(update.status_code, 200, update.content)
        self.assertEqual(update.data['telefone'], '')

    def test_cpf_obrigatorio_na_criacao_e_opcional_em_cadastro_antigo(self):
        base = {
            'username': 'oper_cpf',
            'name': 'Operador CPF',
            'password': 'senha123',
            'roleId': '2',
            'status': 'ativo',
            'environments': ['Financeiro'],
            'filiais': {'Financeiro': ['Ibiporã (Matriz)']},
        }
        sem_cpf = self.client.post(
            '/api/auth/users/',
            base,
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(sem_cpf.status_code, 400, sem_cpf.content)

        invalido = self.client.post(
            '/api/auth/users/',
            {**base, 'cpf': '111.111.111-11'},
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(invalido.status_code, 400, invalido.content)

        antigo = User.objects.get(username='oper_00')
        editado = self.client.patch(
            f'/api/auth/users/{antigo.id}/',
            {'name': 'Operador Teste 00'},
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(editado.status_code, 200, editado.content)
        self.assertEqual(editado.data['cpf'], '')

        com_mascara = self.client.patch(
            f'/api/auth/users/{antigo.id}/',
            {'cpf': '141.684.779-08'},
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(com_mascara.status_code, 200, com_mascara.content)
        self.assertEqual(com_mascara.data['cpf'], '141.684.779-08')


class UserManagementEnvironmentRulesTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username='admin_env_test',
            password='admin123',
            role_id='1',
            name='Admin Env Test',
            environments=['Administração/Manutenção'],
        )

    def test_admin_can_have_custom_environments_not_forced_to_full_access(self):
        """Admin deve poder escolher só um subconjunto de módulos/filiais;
        o backend não deve forçar acesso total a todos os ambientes."""
        response = self.client.post(
            '/api/auth/users/',
            {
                'username': 'novo_admin',
                'name': 'Novo Admin',
                'roleId': '1',
                'status': 'ativo',
                'environments': ['Financeiro'],
                'filiais': {'Financeiro': ['Ibiporã (Matriz)']},
                'password': 'senha-temp-123',
            },
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 201)
        self.assertIn('Administração/Manutenção', response.data['environments'])
        self.assertIn('Financeiro', response.data['environments'])
        self.assertNotIn('Indicadores', response.data['environments'])
        self.assertNotIn('Compras', response.data['environments'])
        self.assertEqual(response.data['filiais'].get('Financeiro'), ['Ibiporã (Matriz)'])

    def test_admin_environment_is_always_preserved(self):
        """Mesmo que o ambiente de Administração não seja enviado explicitamente,
        um usuário admin deve mantê-lo automaticamente."""
        response = self.client.post(
            '/api/auth/users/',
            {
                'username': 'outro_admin',
                'name': 'Outro Admin',
                'roleId': '1',
                'status': 'ativo',
                'environments': [],
                'filiais': {},
                'password': 'senha-temp-123',
            },
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['environments'], ['Administração/Manutenção'])

    def test_admin_cannot_remove_own_admin_role(self):
        response = self.client.patch(
            f'/api/auth/users/{self.admin.id}/',
            {'roleId': '2'},
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 400)
        self.admin.refresh_from_db()
        self.assertEqual(self.admin.role_id, '1')

    def test_admin_can_update_own_other_fields_while_keeping_admin_role(self):
        response = self.client.patch(
            f'/api/auth/users/{self.admin.id}/',
            {'roleId': '1', 'name': 'Admin Renomeado'},
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['name'], 'Admin Renomeado')

    def test_admin_can_change_role_of_other_admin_user(self):
        other_admin = User.objects.create_user(
            username='other_admin',
            password='admin123',
            role_id='1',
            name='Other Admin',
            environments=['Administração/Manutenção'],
        )
        response = self.client.patch(
            f'/api/auth/users/{other_admin.id}/',
            {'roleId': '2'},
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['roleId'], '2')

    def test_admin_can_restrict_abas_per_environment(self):
        operator = User.objects.create_user(
            username='op_abas',
            password='oper123',
            role_id='2',
            environments=['SGQ', 'Financeiro'],
            filiais={'SGQ': ['Ibiporã (Matriz)'], 'Financeiro': ['Ibiporã (Matriz)']},
        )
        response = self.client.patch(
            f'/api/auth/users/{operator.id}/',
            {
                'environments': ['SGQ', 'Financeiro'],
                'filiais': {'SGQ': ['Ibiporã (Matriz)'], 'Financeiro': ['Ibiporã (Matriz)']},
                'abas': {
                    'SGQ': ['pesquisa-satisfacao', 'aba-invalida'],
                    'Indicadores': ['fluxo-caixa'],
                    'Financeiro': ['calendario'],
                },
            },
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['abas']['SGQ'], ['home', 'pesquisa-satisfacao'])
        self.assertEqual(response.data['abas']['Financeiro'], ['home', 'calendario'])
        self.assertNotIn('Indicadores', response.data['abas'])

    def test_admin_restringe_filial_por_rotina(self):
        operator = User.objects.create_user(
            username='op_aba_filial',
            password='oper123',
            role_id='2',
            environments=['SGQ'],
            filiais={'SGQ': ['Ibiporã (Matriz)', 'Rondonópolis']},
        )
        response = self.client.patch(
            f'/api/auth/users/{operator.id}/',
            {
                'abaFiliais': {
                    'SGQ': {
                        'pesquisa-satisfacao': ['Ibiporã (Matriz)'],
                        'auditorias': ['Ibiporã (Matriz)', 'Rondonópolis', 'Paranaguá'],
                        'home': ['Ibiporã (Matriz)'],
                    },
                },
            },
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data['abaFiliais']['SGQ']['pesquisa-satisfacao'],
            ['Ibiporã (Matriz)'],
        )
        self.assertEqual(
            response.data['abaFiliais']['SGQ']['auditorias'],
            ['Ibiporã (Matriz)', 'Rondonópolis'],
        )
        self.assertNotIn('home', response.data['abaFiliais']['SGQ'])

    def test_admin_restringe_filiais_do_indicador(self):
        operator = User.objects.create_user(
            username='op_ind_filial',
            password='oper123',
            role_id='2',
            environments=['Indicadores'],
            filiais={'Indicadores': ['Ibiporã (Matriz)']},
        )
        response = self.client.patch(
            f'/api/auth/users/{operator.id}/',
            {'indicadorFiliais': {'movimentacao-rh': ['MATRIZ', ' MATRIZ', ''], 'fluxo-caixa': ['X']}},
            format='json',
            **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['indicadorFiliais'], {'movimentacao-rh': ['MATRIZ']})
        operator.refresh_from_db()
        self.assertEqual(operator.filiais_do_indicador('movimentacao-rh'), ['MATRIZ'])
        self.assertIsNone(self.admin.filiais_do_indicador('movimentacao-rh'))

        opcoes = self.client.get(
            '/api/auth/users/indicador-filiais-opcoes/', **auth_headers(self.admin, 'Administração'),
        )
        self.assertEqual(opcoes.status_code, 200)
        self.assertIn('movimentacao-rh', opcoes.data)


class SessionPresenceTests(TestCase):
    def test_admin_recebe_quem_esta_conectado_sem_consulta(self):
        from asgiref.sync import async_to_sync
        from channels.routing import URLRouter
        from channels.testing import WebsocketCommunicator
        from django.urls import path

        from apps.accounts.consumers import SessionPresenceConsumer

        admin = User.objects.create_user(
            username='presence.admin', password='x', role_id='1', name='Admin Vivo',
        )
        operador = User.objects.create_user(
            username='presence.op', password='x', role_id='2', name='Op Vivo',
        )
        rota = URLRouter([
            path('ws/presence/', SessionPresenceConsumer.as_asgi()),
        ])

        async def conversar():
            op = WebsocketCommunicator(rota, '/ws/presence/')
            adm = WebsocketCommunicator(rota, '/ws/presence/')
            op.scope['user'] = operador
            adm.scope['user'] = admin
            try:
                ok_op, _ = await op.connect()
                ok_adm, _ = await adm.connect()
                self.assertTrue(ok_op)
                self.assertTrue(ok_adm)
                quadro = await adm.receive_json_from(timeout=2)
                self.assertEqual(quadro['type'], 'presence')
                self.assertIn(str(admin.id), quadro['onlineIds'])
                self.assertIn(str(operador.id), quadro['onlineIds'])
                self.assertTrue(await op.receive_nothing(timeout=0.2))
            finally:
                await op.disconnect()
                await adm.disconnect()

        async_to_sync(conversar)()


class ResetUserPasswordCommandTests(TestCase):
    def test_reset_password_and_activate(self):
        user = User.objects.create_user(
            username='miguel.ribeiro',
            password='antiga',
            status='inativo',
        )
        user.is_active = False
        user.save(update_fields=['is_active'])

        call_command('reset_user_password', 'miguel.ribeiro', password='miguel@tcc08')
        user.refresh_from_db()
        self.assertTrue(user.check_password('miguel@tcc08'))
        self.assertEqual(user.status, 'ativo')
        self.assertTrue(user.is_active)


class GmailErrorFormattingTests(TestCase):
    def test_api_desabilitada(self):
        from apps.accounts.google_gmail_service import format_gmail_http_error

        message = format_gmail_http_error(
            403,
            '{"error":{"message":"Gmail API has not been used in project 123 before or it is disabled."}}',
        )
        self.assertIn('API Gmail', message)

    def test_permissao_insuficiente(self):
        from apps.accounts.google_gmail_service import format_gmail_http_error

        message = format_gmail_http_error(
            403,
            '{"error":{"message":"Request had insufficient authentication scopes."}}',
        )
        self.assertIn('permissão de envio', message.lower())
