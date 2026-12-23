from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

User = get_user_model()
from apps.faturamento.models import ClienteProtocolo

from .models import IrisOcrLote, PesquisaSatisfacao

IBIPORA = 'Ibiporã (Matriz)'


def _headers():
    return {
        'HTTP_X_PROTHON_ENVIRONMENT': 'SGQ',
        'HTTP_X_PROTHON_FILIAL': IBIPORA,
    }


class IrisOcrLoteTests(APITestCase):
    def setUp(self):
        self.indexador = User.objects.create_user(
            username='iris.indexador',
            password='x',
            name='Indexador IRIS',
            role_id='2',
            status='ativo',
            environments=['SGQ'],
            filiais={'SGQ': [IBIPORA]},
            funcoes={'SGQ': ['criar-pesquisas', 'iris-ocr-acesso', 'iris-ocr-aprovar']},
        )
        self.outro = User.objects.create_user(
            username='iris.outro',
            password='x',
            name='Outro Aprovador',
            role_id='2',
            status='ativo',
            environments=['SGQ'],
            filiais={'SGQ': [IBIPORA]},
            funcoes={'SGQ': ['criar-pesquisas', 'iris-ocr-acesso', 'iris-ocr-aprovar']},
        )
        self.sem_acesso = User.objects.create_user(
            username='iris.sem',
            password='x',
            name='Sem IRIS',
            role_id='2',
            status='ativo',
            environments=['SGQ'],
            filiais={'SGQ': [IBIPORA]},
            funcoes={'SGQ': ['criar-pesquisas']},
        )
        ClienteProtocolo.objects.create(
            nome='JECAL PRODUTOS AGROPECUARIOS LTDA',
            razao_social='JECAL PRODUTOS AGROPECUARIOS LTDA',
            nome_interno='JECAL',
            considerar_pesquisa_satisfacao=True,
        )
        PesquisaSatisfacao.objects.create(
            filial=IBIPORA,
            motorista='MARCOS ROBERTO DA SILVA',
            cte='1',
            data_entrega='2026-01-10',
            nota_fiscal='1',
            cliente='JECAL',
            prazo_entrega='bom',
            condicoes_mercadoria='bom',
            condicoes_veiculo='bom',
            apresentacao_motorista='bom',
            atendimento_dispensado='bom',
            criado_por='Base',
        )

    def test_lote_pendente_so_o_indexador_aprova(self):
        self.client.force_authenticate(self.sem_acesso)
        negado = self.client.get('/api/sgq/iris-ocr/sessao/', **_headers())
        self.assertEqual(negado.status_code, 403)

        self.client.force_authenticate(self.indexador)
        sessao = self.client.get('/api/sgq/iris-ocr/sessao/', **_headers())
        self.assertEqual(sessao.status_code, 200)

        conciliado = self.client.post(
            '/api/sgq/iris-ocr/conciliar/',
            {'cliente': 'JECAL PRODUTOS AGROPECUARIOS', 'motorista': 'Marcos Roberto Silva'},
            format='json',
            **_headers(),
        )
        self.assertEqual(conciliado.status_code, 200)
        self.assertTrue(conciliado.data['cliente']['matched'])
        self.assertEqual(conciliado.data['cliente']['label'], 'JECAL')
        self.assertEqual(conciliado.data['motorista']['nome'], 'MARCOS ROBERTO DA SILVA')

        novo = self.client.post(
            '/api/sgq/iris-ocr/conciliar/',
            {'cliente': 'JECAL', 'motorista': 'JOAO PEDRO ALMEIDA'},
            format='json',
            **_headers(),
        )
        self.assertTrue(novo.data['motorista']['novo'])
        self.assertEqual(novo.data['motorista']['nome'], 'JOAO PEDRO ALMEIDA')

        enviado = self.client.post(
            '/api/sgq/iris-ocr/lotes/',
            {
                'protocolo': 'IRIS-20261222-TEST',
                'itens': [{
                    'motorista': 'Marcos Roberto Silva',
                    'cte': '74947',
                    'dataEntrega': '2026-12-14',
                    'notaFiscal': '20321',
                    'cliente': 'JECAL PRODUTOS AGROPECUARIOS LTDA',
                    'prazoEntrega': 'otimo',
                    'condicoesMercadoria': 'otimo',
                    'condicoesVeiculo': 'otimo',
                    'apresentacaoMotorista': 'otimo',
                    'atendimentoDispensado': 'otimo',
                }],
            },
            format='json',
            **_headers(),
        )
        self.assertEqual(enviado.status_code, 201, enviado.data)
        lote_id = enviado.data['id']

        self.client.force_authenticate(self.outro)
        lista = self.client.get('/api/sgq/iris-ocr/lotes/', **_headers())
        self.assertEqual(lista.status_code, 200)
        self.assertEqual(lista.data['pendentes'], 1)
        self.assertFalse(lista.data['lotes'][0]['podeAprovar'])
        resumo = self.client.get('/api/sgq/iris-ocr/lotes/', {'resumo': '1'}, **_headers())
        self.assertEqual(resumo.status_code, 200)
        self.assertEqual(resumo.data, {'pendentes': 1})
        bloqueado = self.client.post(f'/api/sgq/iris-ocr/lotes/{lote_id}/aprovar/', **_headers())
        self.assertEqual(bloqueado.status_code, 403)

        self.client.force_authenticate(self.indexador)
        aprovado = self.client.post(f'/api/sgq/iris-ocr/lotes/{lote_id}/aprovar/', **_headers())
        self.assertEqual(aprovado.status_code, 200, aprovado.data)
        pesquisa = PesquisaSatisfacao.objects.get(cte='74947')
        self.assertEqual(pesquisa.criado_por, 'Indexador IRIS')
        self.assertEqual(pesquisa.motorista, 'MARCOS ROBERTO DA SILVA')
        self.assertEqual(pesquisa.filial, IBIPORA)
        self.assertEqual(IrisOcrLote.objects.get(pk=lote_id).status, 'aprovado')
        vazio = self.client.get('/api/sgq/iris-ocr/lotes/', **_headers())
        self.assertEqual(vazio.data['pendentes'], 0)

    def test_lote_leva_recusa_analise_e_escopo(self):
        self.client.force_authenticate(self.indexador)
        catalogo = self.client.get('/api/sgq/iris-ocr/catalogo/', **_headers())
        self.assertEqual(catalogo.status_code, 200)
        self.assertTrue(catalogo.data['escopos'])

        sem_escopo = self.client.post(
            '/api/sgq/iris-ocr/lotes/',
            {
                'protocolo': 'IRIS-20261223-SEM',
                'itens': [{
                    'motorista': 'Marcos Roberto Silva',
                    'cte': '2001',
                    'dataEntrega': '2026-12-14',
                    'notaFiscal': '31',
                    'cliente': 'JECAL',
                    'prazoEntrega': 'bom',
                    'condicoesMercadoria': 'bom',
                    'condicoesVeiculo': 'bom',
                    'apresentacaoMotorista': 'bom',
                    'atendimentoDispensado': 'bom',
                    'analise': 'Cliente reclamou do atraso.',
                }],
            },
            format='json',
            **_headers(),
        )
        self.assertEqual(sem_escopo.status_code, 400)

        enviado = self.client.post(
            '/api/sgq/iris-ocr/lotes/',
            {
                'protocolo': 'IRIS-20261223-REC',
                'itens': [{
                    'motorista': 'Marcos Roberto Silva',
                    'cte': '2002',
                    'dataEntrega': '2026-12-14',
                    'notaFiscal': '32',
                    'cliente': 'JECAL',
                    'clienteRecusouAssinar': True,
                    'analise': 'Cliente se recusou a assinar.',
                    'escopoAnalise': {'prazo_entrega': ['cliente_recusou_informar_motivos']},
                }],
            },
            format='json',
            **_headers(),
        )
        self.assertEqual(enviado.status_code, 201, enviado.data)
        self.assertTrue(enviado.data['itens'][0]['clienteRecusouAssinar'])
        self.assertEqual(enviado.data['itens'][0]['analise'], 'Cliente se recusou a assinar.')

        aprovado = self.client.post(
            f"/api/sgq/iris-ocr/lotes/{enviado.data['id']}/aprovar/",
            **_headers(),
        )
        self.assertEqual(aprovado.status_code, 200, aprovado.data)
        pesquisa = PesquisaSatisfacao.objects.get(cte='2002')
        self.assertTrue(pesquisa.cliente_recusou_assinar)
        self.assertEqual(pesquisa.prazo_entrega, '')
        self.assertEqual(pesquisa.analise, 'Cliente se recusou a assinar.')
        self.assertEqual(pesquisa.escopo_analise, {'prazo_entrega': ['cliente_recusou_informar_motivos']})

    def test_aprova_somente_a_pesquisa_selecionada(self):
        self.client.force_authenticate(self.indexador)
        item = {
            'motorista': 'Marcos Roberto Silva',
            'dataEntrega': '2026-12-14',
            'cliente': 'JECAL',
            'prazoEntrega': 'otimo',
            'condicoesMercadoria': 'bom',
            'condicoesVeiculo': 'bom',
            'apresentacaoMotorista': 'otimo',
            'atendimentoDispensado': 'bom',
        }
        enviado = self.client.post(
            '/api/sgq/iris-ocr/lotes/',
            {
                'protocolo': 'IRIS-20261222-PARC',
                'itens': [
                    {**item, 'cte': '1001', 'notaFiscal': '11'},
                    {**item, 'cte': '1002', 'notaFiscal': '22'},
                ],
            },
            format='json',
            **_headers(),
        )
        self.assertEqual(enviado.status_code, 201, enviado.data)
        lote_id = enviado.data['id']
        primeiro = enviado.data['itens'][0]['id']

        parcial = self.client.post(
            f'/api/sgq/iris-ocr/lotes/{lote_id}/aprovar/',
            {'itens': [primeiro]},
            format='json',
            **_headers(),
        )
        self.assertEqual(parcial.status_code, 200, parcial.data)
        self.assertEqual(parcial.data['status'], 'pendente')
        self.assertEqual(len(parcial.data['itens']), 1)
        self.assertEqual(parcial.data['itens'][0]['cte'], '1002')
        self.assertTrue(PesquisaSatisfacao.objects.filter(cte='1001').exists())
        self.assertFalse(PesquisaSatisfacao.objects.filter(cte='1002').exists())

        resto = self.client.post(
            f'/api/sgq/iris-ocr/lotes/{lote_id}/descartar/',
            {'itens': [parcial.data['itens'][0]['id']]},
            format='json',
            **_headers(),
        )
        self.assertEqual(resto.status_code, 200, resto.data)
        self.assertEqual(resto.data['status'], 'aprovado')
        self.assertEqual(resto.data['itens'], [])
