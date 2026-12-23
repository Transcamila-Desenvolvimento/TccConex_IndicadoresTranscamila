"""API do IRIS OCR: sessão, catálogo, conciliação e lotes pendentes."""

from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.mixins import ModuleScopedViewMixin
from apps.accounts.permissions import (
    allowed_filiais_for_module,
    get_request_context,
    resolve_filial_name,
    user_has_aba_na_filial,
    user_has_filial_access,
    user_has_module_access,
)
from apps.audit.services import record_audit

from .escopo_analise import load_catalogo, normalize_escopo_analise
from .iris_match import catalogo_clientes, conciliar_cliente, conciliar_motorista, nomes_motoristas
from .models import IrisOcrLote
from .serializers import PesquisaSatisfacaoSerializer

_ACESSO_DETAIL = 'Acesso negado. Solicite ao administrador a função "Permitir acesso" do IRIS OCR.'
_APROVAR_DETAIL = 'Acesso negado. Solicite ao administrador a função "Aprovar Lotes" do IRIS OCR.'
_CRIAR_DETAIL = 'Acesso negado. Solicite ao administrador a função "Criar pesquisas" do SGQ.'
_FILIAIS_IRIS = ('Ibiporã (Matriz)', 'Rondonópolis')


def _display(user) -> str:
    return (user.name or user.get_full_name() or user.username or '').strip()


def _aba_pesquisa(user) -> bool:
    if getattr(user, 'is_admin', False):
        return True
    selecionadas = [item for item in ((user.abas or {}).get('SGQ') or []) if item]
    if not selecionadas:
        return True
    return 'pesquisa-satisfacao' in selecionadas


def _filial_sessao(request) -> str:
    _, filial = get_request_context(request)
    allowed = allowed_filiais_for_module(request.user, 'SGQ')
    return resolve_filial_name(filial, allowed) or ''


def _pode_acessar(user, filial: str) -> bool:
    if not user_has_module_access(user, 'SGQ'):
        return False
    if not _aba_pesquisa(user):
        return False
    if filial and not user_has_filial_access(user, 'SGQ', filial):
        return False
    if filial and not user_has_aba_na_filial(user, 'SGQ', 'pesquisa-satisfacao', filial):
        return False
    if not user.has_funcao('SGQ', 'criar-pesquisas', filial):
        return False
    return user.has_funcao('SGQ', 'iris-ocr-acesso', filial)


def _pode_aprovar(user, filial: str) -> bool:
    if not user_has_module_access(user, 'SGQ') or not _aba_pesquisa(user):
        return False
    if filial and not user_has_aba_na_filial(user, 'SGQ', 'pesquisa-satisfacao', filial):
        return False
    return user.has_funcao('SGQ', 'iris-ocr-aprovar', filial)


def _garantir_itens(lote: IrisOcrLote) -> list[dict]:
    itens = list(lote.itens or [])
    mudou = False
    usados = {str(item.get('id')) for item in itens if isinstance(item, dict) and item.get('id')}
    proximo = 1
    for item in itens:
        if not isinstance(item, dict):
            continue
        if not item.get('id'):
            while str(proximo) in usados:
                proximo += 1
            item['id'] = str(proximo)
            usados.add(str(proximo))
            mudou = True
        if not item.get('status'):
            item['status'] = IrisOcrLote.STATUS_PENDENTE
            mudou = True
    if mudou:
        lote.itens = itens
        lote.save(update_fields=['itens'])
    return itens


def catalogo_escopos() -> list[dict]:
    choices, catalogo = load_catalogo(ativos=True)
    return [
        {
            'escopo': chave,
            'label': label,
            'opcoes': [{'value': valor, 'label': nome} for valor, nome in catalogo.get(chave, [])],
        }
        for chave, label in choices
        if catalogo.get(chave)
    ]


def _escopo_texto(escopo) -> str:
    mapa = normalize_escopo_analise(escopo)
    if not mapa:
        return ''
    choices, catalogo = load_catalogo(ativos=False)
    labels = {chave: label for chave, label in choices}
    partes = []
    for chave, opcoes in mapa.items():
        nomes = {valor: nome for valor, nome in catalogo.get(chave, [])}
        for opcao in opcoes:
            partes.append(f"{labels.get(chave, chave)}: {nomes.get(opcao, opcao)}")
    return ' · '.join(partes)


def _pesquisa_payload(item: dict, cliente: str, motorista: str) -> dict:
    recusou = bool(item.get('clienteRecusouAssinar'))
    analise = str(item.get('analise') or '').strip()
    return {
        'motorista': motorista,
        'cte': str(item.get('cte') or '').strip(),
        'dataEntrega': str(item.get('dataEntrega') or '').strip(),
        'notaFiscal': str(item.get('notaFiscal') or '').strip(),
        'cliente': cliente,
        'clienteRecusouAssinar': recusou,
        'prazoEntrega': '' if recusou else str(item.get('prazoEntrega') or '').strip(),
        'condicoesMercadoria': '' if recusou else str(item.get('condicoesMercadoria') or '').strip(),
        'condicoesVeiculo': '' if recusou else str(item.get('condicoesVeiculo') or '').strip(),
        'apresentacaoMotorista': '' if recusou else str(item.get('apresentacaoMotorista') or '').strip(),
        'atendimentoDispensado': '' if recusou else str(item.get('atendimentoDispensado') or '').strip(),
        'analise': analise,
        'escopoAnalise': normalize_escopo_analise(item.get('escopoAnalise')) if analise else {},
    }


def _itens_pendentes(itens: list[dict]) -> list[dict]:
    return [
        item for item in itens
        if isinstance(item, dict) and (item.get('status') or IrisOcrLote.STATUS_PENDENTE) == IrisOcrLote.STATUS_PENDENTE
    ]


def _lote_payload(lote: IrisOcrLote, user) -> dict:
    itens = _garantir_itens(lote)
    return {
        'id': str(lote.pk),
        'protocolo': lote.protocolo,
        'filial': lote.filial,
        'usuario': lote.indexador_nome,
        'inclusao': lote.criado_em.isoformat() if lote.criado_em else '',
        'status': lote.status,
        'podeAprovar': lote.indexador_id == user.id and lote.status == IrisOcrLote.STATUS_PENDENTE,
        'itens': _itens_pendentes(itens),
    }


class IrisOcrBaseView(ModuleScopedViewMixin, APIView):
    permission_module = 'SGQ'
    permission_aba = 'pesquisa-satisfacao'


class IrisOcrSessaoView(IrisOcrBaseView):
    def get(self, request):
        filial = _filial_sessao(request)
        if not filial or filial not in _FILIAIS_IRIS:
            return Response({'detail': 'Selecione Ibiporã ou Rondonópolis como destino da leitura.'}, status=400)
        if not _pode_acessar(request.user, filial):
            detail = _CRIAR_DETAIL if not request.user.has_funcao('SGQ', 'criar-pesquisas', filial) else _ACESSO_DETAIL
            return Response({'detail': detail}, status=status.HTTP_403_FORBIDDEN)
        return Response({
            'ok': True,
            'admin': bool(request.user.is_admin),
            'nome': _display(request.user),
            'username': request.user.username,
            'filial': filial,
            'podeAprovar': _pode_aprovar(request.user, filial),
        })


class IrisOcrCatalogoView(IrisOcrBaseView):
    def get(self, request):
        filial = _filial_sessao(request)
        if not _pode_acessar(request.user, filial):
            return Response({'detail': _ACESSO_DETAIL}, status=status.HTTP_403_FORBIDDEN)
        clientes = catalogo_clientes()
        return Response({
            'clientes': [{'value': item['value'], 'label': item['label']} for item in clientes],
            'motoristas': nomes_motoristas(),
            'escopos': catalogo_escopos(),
        })


class IrisOcrConciliarView(IrisOcrBaseView):
    def post(self, request):
        filial = _filial_sessao(request)
        if not _pode_acessar(request.user, filial):
            return Response({'detail': _ACESSO_DETAIL}, status=status.HTTP_403_FORBIDDEN)
        cliente = conciliar_cliente(str(request.data.get('cliente') or ''))
        motorista = conciliar_motorista(str(request.data.get('motorista') or ''))
        return Response({'cliente': cliente, 'motorista': motorista})


class IrisOcrLotesView(IrisOcrBaseView):
    def get(self, request):
        filial = _filial_sessao(request)
        if not _pode_aprovar(request.user, filial):
            return Response({'detail': _APROVAR_DETAIL}, status=status.HTTP_403_FORBIDDEN)
        lotes = IrisOcrLote.objects.filter(filial=filial, status=IrisOcrLote.STATUS_PENDENTE)
        if str(request.query_params.get('resumo') or '') == '1':
            return Response({'pendentes': lotes.count()})
        return Response({
            'pendentes': lotes.count(),
            'lotes': [_lote_payload(lote, request.user) for lote in lotes],
        })

    def post(self, request):
        filial = _filial_sessao(request)
        if not filial or filial not in _FILIAIS_IRIS:
            return Response({'detail': 'Destino da leitura inválido.'}, status=400)
        if not _pode_acessar(request.user, filial):
            return Response({'detail': _ACESSO_DETAIL}, status=status.HTTP_403_FORBIDDEN)

        protocolo = str(request.data.get('protocolo') or '').strip()
        itens = request.data.get('itens')
        if not protocolo or not isinstance(itens, list) or not itens:
            return Response({'detail': 'Informe o protocolo e as pesquisas do lote.'}, status=400)
        if IrisOcrLote.objects.filter(protocolo=protocolo).exists():
            return Response({'detail': 'Este protocolo já foi enviado.'}, status=400)

        catalogo = catalogo_clientes()
        por_valor = {item['value']: item for item in catalogo}
        por_label = {item['label'].casefold(): item for item in catalogo}
        preparados = []
        for indice, item in enumerate(itens):
            if not isinstance(item, dict):
                return Response({'detail': f'Pesquisa {indice + 1} inválida.'}, status=400)
            cliente_bruto = str(item.get('cliente') or '').strip()
            cadastro = por_valor.get(cliente_bruto) or por_label.get(cliente_bruto.casefold())
            if cadastro is None:
                conciliado = conciliar_cliente(cliente_bruto, catalogo)
                if not conciliado['matched']:
                    return Response({
                        'detail': f'O cliente da pesquisa {indice + 1} não está cadastrado.',
                    }, status=400)
                cadastro = {'value': conciliado['value'], 'label': conciliado['label']}
            motorista = conciliar_motorista(str(item.get('motorista') or ''))
            payload = _pesquisa_payload(item, cadastro['value'], motorista['nome'])
            serializer = PesquisaSatisfacaoSerializer(data=payload)
            if not serializer.is_valid():
                return Response({'detail': f'Pesquisa {indice + 1} incompleta.', 'errors': serializer.errors}, status=400)
            preparados.append({
                **payload,
                'id': str(len(preparados) + 1),
                'status': IrisOcrLote.STATUS_PENDENTE,
                'clienteLabel': cadastro['label'],
                'dataEntregaBr': str(item.get('dataEntregaBr') or '').strip(),
                'escopoTexto': _escopo_texto(payload.get('escopoAnalise')),
            })

        lote = IrisOcrLote.objects.create(
            protocolo=protocolo,
            filial=filial,
            indexador=request.user,
            indexador_nome=_display(request.user),
            itens=preparados,
        )
        record_audit(
            request.user,
            'sgq.iris.lote_enviado',
            f'Lote IRIS OCR {lote.protocolo} enviado para aprovação ({len(preparados)} pesquisa(s)).',
        )
        return Response(_lote_payload(lote, request.user), status=201)


class IrisOcrLoteDecisaoView(IrisOcrBaseView):
    decisao = ''

    def post(self, request, lote_id):
        filial = _filial_sessao(request)
        if not _pode_aprovar(request.user, filial):
            return Response({'detail': _APROVAR_DETAIL}, status=status.HTTP_403_FORBIDDEN)
        lote = IrisOcrLote.objects.filter(pk=lote_id, filial=filial).first()
        if lote is None:
            return Response({'detail': 'Lote não encontrado.'}, status=404)
        if lote.status != IrisOcrLote.STATUS_PENDENTE:
            return Response({'detail': 'Este lote já foi decidido.'}, status=400)
        if lote.indexador_id != request.user.id:
            return Response({'detail': 'Somente o indexador deste lote pode aprovar ou descartar.'}, status=403)

        itens = _garantir_itens(lote)
        pendentes = _itens_pendentes(itens)
        pedidos = request.data.get('itens') if isinstance(request.data, dict) else None
        if pedidos is None:
            escolhidos = pendentes
        else:
            if not isinstance(pedidos, list) or not pedidos:
                return Response({'detail': 'Selecione ao menos uma pesquisa.'}, status=400)
            wanted = {str(item) for item in pedidos}
            escolhidos = [item for item in pendentes if str(item.get('id')) in wanted]
            if len(escolhidos) != len(wanted):
                return Response({'detail': 'Há pesquisa selecionada que já foi decidida ou não pertence a este lote.'}, status=400)

        if self.decisao == 'descartar':
            ids = {str(item.get('id')) for item in escolhidos}
            for item in itens:
                if str(item.get('id')) in ids:
                    item['status'] = IrisOcrLote.STATUS_DESCARTADO
            self._fechar_se_acabou(lote, itens, request.user)
            record_audit(
                request.user,
                'sgq.iris.lote_descartado',
                f'{len(escolhidos)} pesquisa(s) do lote IRIS OCR {lote.protocolo} descartada(s).',
            )
            return Response(_lote_payload(lote, request.user))

        serializers_ok = []
        for indice, item in enumerate(escolhidos):
            payload = {chave: item.get(chave) for chave in (
                'motorista', 'cte', 'dataEntrega', 'notaFiscal', 'cliente',
                'clienteRecusouAssinar',
                'prazoEntrega', 'condicoesMercadoria', 'condicoesVeiculo',
                'apresentacaoMotorista', 'atendimentoDispensado',
                'analise', 'escopoAnalise',
            )}
            serializer = PesquisaSatisfacaoSerializer(data=payload)
            if not serializer.is_valid():
                return Response({'detail': f'Pesquisa {indice + 1} não pode ser lançada.', 'errors': serializer.errors}, status=400)
            serializers_ok.append((item, serializer))

        with transaction.atomic():
            pesquisas = [
                serializer.save(criado_por=lote.indexador_nome, filial=lote.filial)
                for _, serializer in serializers_ok
            ]
            ids = {str(item.get('id')) for item, _ in serializers_ok}
            for item in itens:
                if str(item.get('id')) in ids:
                    item['status'] = IrisOcrLote.STATUS_APROVADO
            self._fechar_se_acabou(lote, itens, request.user)

        record_audit(
            request.user,
            'sgq.iris.lote_aprovado',
            f'{len(pesquisas)} pesquisa(s) do lote IRIS OCR {lote.protocolo} aprovada(s).',
        )
        return Response(_lote_payload(lote, request.user))

    def _fechar_se_acabou(self, lote, itens, user):
        lote.itens = itens
        if _itens_pendentes(itens):
            lote.save(update_fields=['itens'])
            return
        aprovou = any(
            isinstance(item, dict) and item.get('status') == IrisOcrLote.STATUS_APROVADO
            for item in itens
        )
        lote.status = IrisOcrLote.STATUS_APROVADO if aprovou else IrisOcrLote.STATUS_DESCARTADO
        lote.decidido_em = timezone.now()
        lote.decidido_por = _display(user)
        lote.save(update_fields=['itens', 'status', 'decidido_em', 'decidido_por'])


class IrisOcrLoteAprovarView(IrisOcrLoteDecisaoView):
    decisao = 'aprovar'


class IrisOcrLoteDescartarView(IrisOcrLoteDecisaoView):
    decisao = 'descartar'
