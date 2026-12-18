import io
import re
from datetime import date
from decimal import Decimal
from django.db import transaction
from django.db.models import Q, Sum, Avg
from django.http import FileResponse, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from apps.accounts.mixins import ModuleScopedViewMixin
from apps.audit.services import record_audit

from .pagination import RHPagination
from .models import (
    Colaborador,
    LoteMovimentacaoRH,
    MovimentacaoColaborador,
    InconsistenciaColaborador,
    CargoMapping,
    ColaboradorPJ,
    ColaboradorPJHistorico,
    DocumentoRH,
    PastaMatrizRH,
)
from .colaborador_service import inativar_colaborador, reativar_colaborador
from .lote_fechamento import fechar_mes
from .serializers import (
    ColaboradorSerializer,
    FuncionarioQuadroSerializer,
    LoteMovimentacaoRHSerializer,
    MovimentacaoColaboradorSerializer,
    InconsistenciaColaboradorSerializer,
    CargoMappingSerializer,
    ColaboradorPJSerializer,
    ColaboradorPJHistoricoSerializer,
    DocumentoRHSerializer,
    PastaMatrizRHSerializer,
)
from .pj_sync_service import sync_pj_nos_lotes, remove_pj_de_todos_lotes
from .import_service import (
    import_movimentacao_mensal,
    import_movimentacao_lote_completo,
    importar_historico_salarial_completo,
    ler_planilha_movimentacao,
    preview_movimentacao_mensal,
)
from .utils import (
    chave_cpf,
    contar_grupos_situacao,
    definir_categoria_colaborador,
    montar_quadro_categorias_pessoal,
)


def _status_quadro_solicitados(request) -> list[str]:
    """Aceita statusQuadro repetido ou separado por vírgula."""
    pedidos = []
    for bruto in request.query_params.getlist('statusQuadro'):
        pedidos.extend(parte.strip().lower() for parte in str(bruto).split(','))
    validos = []
    for item in pedidos:
        if item in ('ativo', 'afastado', 'desligado') and item not in validos:
            validos.append(item)
    return validos


def _mapa_por_cpf(queryset):
    mapa = {}
    for item in queryset:
        chave = chave_cpf(item.cpf)
        if chave:
            mapa[chave] = item
    return mapa


def _cpfs_desconsiderados():
    return {
        chave_cpf(cpf)
        for cpf in Colaborador.objects.filter(desconsiderado=True).values_list('cpf', flat=True)
        if chave_cpf(cpf)
    }


def _visiveis_por_cpf(queryset, cpfs_desconsiderados=None):
    excluidos = cpfs_desconsiderados if cpfs_desconsiderados is not None else _cpfs_desconsiderados()
    return {
        chave: item
        for chave, item in _mapa_por_cpf(queryset).items()
        if chave not in excluidos
    }


def _queryset_sem_desconsiderados(queryset, cpfs_desconsiderados=None):
    visiveis = _visiveis_por_cpf(queryset, cpfs_desconsiderados)
    return queryset.filter(pk__in=[item.pk for item in visiveis.values()])


def _parse_periodo(request):
    try:
        mes = int(request.data.get('mes'))
        ano = int(request.data.get('ano'))
    except (TypeError, ValueError):
        return None, None, Response({'error': 'Informe mês e ano válidos.'}, status=status.HTTP_400_BAD_REQUEST)
    if mes < 1 or mes > 12:
        return None, None, Response({'error': 'Mês inválido.'}, status=status.HTTP_400_BAD_REQUEST)
    if ano < 2000 or ano > 2100:
        return None, None, Response({'error': 'Ano inválido.'}, status=status.HTTP_400_BAD_REQUEST)
    return mes, ano, None


def _parse_emails(value) -> list[str]:
    """Aceita lista (`EmailTagsInput`) ou string separada por vírgula/ponto-e-vírgula."""
    if value is None:
        return []
    if isinstance(value, list):
        parts = value
    else:
        parts = re.split(r'[,;]+', str(value))
    return [p.strip() for p in parts if p and '@' in p]


def _meses_afastado(cpf: str, lote_atual: 'LoteMovimentacaoRH') -> int:
    """Conta há quantos meses consecutivos (incluindo o mês do lote atual) o
    colaborador aparece com situação de afastamento. Não existe um campo de
    "data de início do afastamento" na planilha mensal, então a contagem é
    feita retroagindo mês a mês pelos lotes já importados até encontrar uma
    lacuna: lote inexistente, colaborador ausente naquele mês, ou situação
    diferente de afastado."""
    meses = 0
    mes, ano = lote_atual.mes, lote_atual.ano
    chave = chave_cpf(cpf)
    while True:
        lote_mes = LoteMovimentacaoRH.objects.filter(mes=mes, ano=ano).first()
        if not lote_mes:
            break
        registro = next(
            (item for item in lote_mes.colaboradores.all() if chave_cpf(item.cpf) == chave),
            None,
        )
        if not registro or not registro.situacao or 'AFASTADO' not in registro.situacao.upper():
            break
        meses += 1
        mes -= 1
        if mes == 0:
            mes = 12
            ano -= 1
    return meses


class LoteMovimentacaoRHViewSet(ModuleScopedViewMixin, viewsets.ModelViewSet):
    permission_module = 'RH'
    serializer_class = LoteMovimentacaoRHSerializer
    queryset = LoteMovimentacaoRH.objects.all()

    @action(detail=False, methods=['post'])
    def prepare_import(self, request):
        mes = int(request.data.get('mes', timezone.now().month))
        ano = int(request.data.get('ano', timezone.now().year))
        
        batch, created = LoteMovimentacaoRH.objects.get_or_create(
            mes=mes,
            ano=ano,
            defaults={'usuario': request.user}
        )
        
        action_name = 'rh.lote.criado' if created else 'rh.lote.reutilizado'
        record_audit(
            request.user,
            action_name,
            f'Lote de movimentação para {mes:02d}/{ano} {"criado" if created else "reutilizado"}.'
        )
        
        return Response(LoteMovimentacaoRHSerializer(batch).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def preview_arquivo(self, request):
        mes, ano, erro = _parse_periodo(request)
        if erro:
            return erro

        arquivo = request.FILES.get('arquivo')
        if not arquivo:
            return Response({'error': 'Arquivo Excel não fornecido.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            res = preview_movimentacao_mensal(mes, ano, arquivo.read())
            return Response(res, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def importar_arquivo(self, request):
        mes, ano, erro = _parse_periodo(request)
        if erro:
            return erro
        arquivo = request.FILES.get('arquivo')

        if not arquivo:
            return Response({'error': 'Arquivo Excel não fornecido.'}, status=status.HTTP_400_BAD_REQUEST)

        # Ler os bytes ANTES de salvar no FileField: o Storage do Django consome
        # todo o stream do upload ao salvar (chunks() percorre até o EOF), então um
        # `arquivo.read()` posterior retornaria vazio e quebraria o parsing do Excel.
        file_bytes = arquivo.read()
        arquivo.seek(0)

        try:
            ler_planilha_movimentacao(file_bytes, mes, ano)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

        try:
            with transaction.atomic():
                lote, _ = LoteMovimentacaoRH.objects.update_or_create(
                    mes=mes, ano=ano,
                    defaults={'usuario': request.user, 'data_importacao': timezone.now()},
                )
                res = import_movimentacao_mensal(lote, file_bytes, request.user)
                lote.arquivo = arquivo
                lote.usuario = request.user
                lote.data_importacao = timezone.now()
                lote.save(update_fields=['arquivo', 'usuario', 'data_importacao'])
            record_audit(
                request.user,
                'rh.movimentacao.importada',
                f'Planilha de movimentação importada para o período {mes:02d}/{ano}.'
            )
            return Response(res, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def importar_lote(self, request):
        arquivo = request.FILES.get('arquivo')
        if not arquivo:
            return Response({'error': 'Arquivo Excel não fornecido.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            res = import_movimentacao_lote_completo(arquivo.read(), request.user)
            record_audit(
                request.user,
                'rh.lote_completo.importado',
                f'Planilha multi-período de movimentações importada com sucesso ({res.get("lotes_count")} períodos).'
            )
            return Response(res, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def fechar_mes(self, request):
        try:
            mes = int(request.data.get('mes'))
            ano = int(request.data.get('ano'))
        except (TypeError, ValueError):
            return Response({'error': 'Informe mes e ano válidos.'}, status=status.HTTP_400_BAD_REQUEST)
        sobrescrever = str(request.data.get('sobrescrever', 'true')).lower() not in ('false', '0', 'nao', 'não')
        try:
            res = fechar_mes(mes, ano, usuario=request.user, sobrescrever=sobrescrever)
        except ValueError as exc:
            return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        record_audit(
            request.user,
            'rh.lote.fechado',
            f'Lote {mes:02d}/{ano} fechado a partir da base viva ({res.get("total")} colaboradores).',
        )
        return Response(res, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def exportar_modelo(self, request):
        import openpyxl
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Lote_Movimentacoes"
        
        colunas = [
            'C.P.F.', 'Nome', 'Salario', 'Filial', 'Estado', 
            'Desc. Cargo', 'Data Admis.', 'Data Nasc.', 'Mes', 'Ano'
        ]
        ws.append(colunas)
        
        output = io.BytesIO()
        wb.save(output)
        output.seek(0)
        
        response = HttpResponse(
            output.read(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename=modelo_importacao_lote_rh.xlsx'
        return response

    @action(detail=True, methods=['post'])
    def enviar_email(self, request, pk=None):
        lote = self.get_object()
        to_emails = _parse_emails(request.data.get('to') or request.data.get('email'))
        cc_emails = _parse_emails(request.data.get('cc') or request.data.get('emailCopia'))

        if not to_emails:
            return Response({'error': 'Informe ao menos um destinatário.'}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Compilar estatísticas para o e-mail
        cpfs_desconsiderados = _cpfs_desconsiderados()
        atuais_por_cpf = _visiveis_por_cpf(lote.colaboradores.all(), cpfs_desconsiderados)
        colaboradores = lote.colaboradores.filter(pk__in=[item.pk for item in atuais_por_cpf.values()])
        
        mes_ant = 12 if lote.mes == 1 else lote.mes - 1
        ano_ant = lote.ano - 1 if lote.mes == 1 else lote.ano
        lote_ant = LoteMovimentacaoRH.objects.filter(mes=mes_ant, ano=ano_ant).first()
        
        cpfs_atuais = set(atuais_por_cpf)
        anteriores_por_cpf = {}
        if lote_ant:
            anteriores_por_cpf = _visiveis_por_cpf(lote_ant.colaboradores.all(), cpfs_desconsiderados)
        cpfs_anteriores = set(anteriores_por_cpf)
            
        cpfs_novos = cpfs_atuais - cpfs_anteriores
        cpfs_desligados = cpfs_anteriores - cpfs_atuais
        
        filiais = colaboradores.values_list('filial', flat=True).distinct()
        relatorio_filiais = []
        novos_detalhes = []
        desligados_detalhes = []
        
        hoje = date.today()
        total_idades_geral = []
        total_tempos_geral = []

        def format_tenure(months_count):
            months_rounded = round(months_count)
            anos = int(months_rounded // 12)
            meses = int(months_rounded % 12)
            partes = []
            if anos > 0:
                partes.append(f"{anos} {'ano' if anos == 1 else 'anos'}")
            if meses > 0:
                partes.append(f"{meses} {'mês' if meses == 1 else 'meses'}")
            return " e ".join(partes) if partes else "0 meses"

        def format_currency_br(val):
            return f"R$ {val:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.')

        for f_nome in filiais:
            colabs_f = colaboradores.filter(filial=f_nome)
            qty = colabs_f.count()
            payroll = colabs_f.aggregate(Sum('salario'))['salario__sum'] or Decimal('0')
            
            novos_f = [n for n in colabs_f if chave_cpf(n.cpf) in cpfs_novos]
            for n in novos_f:
                novos_detalhes.append({
                    'nome': n.nome.upper(),
                    'filial': n.filial or 'N/I',
                    'cargo': n.funcao or 'N/I'
                })
                
            des_count = 0
            if lote_ant:
                des_objs = [
                    d for d in anteriores_por_cpf.values()
                    if (d.filial or '') == (f_nome or '') and chave_cpf(d.cpf) in cpfs_desligados
                ]
                des_count = len(des_objs)
                for d in des_objs:
                    desligados_detalhes.append({
                        'nome': d.nome.upper(),
                        'filial': d.filial or 'N/I',
                        'cargo': d.funcao or 'N/I'
                    })
                    
            idades = []
            tempos = []
            for c in colabs_f:
                if c.data_nascimento:
                    idade = hoje.year - c.data_nascimento.year - ((hoje.month, hoje.day) < (c.data_nascimento.month, c.data_nascimento.day))
                    idades.append(idade)
                    total_idades_geral.append(idade)
                if c.data_admissao:
                    tempo_anos = (hoje - c.data_admissao).days / 365.25
                    tempo_meses = tempo_anos * 12
                    tempos.append(tempo_meses)
                    total_tempos_geral.append(tempo_meses)
                    
            avg_age = sum(idades) / len(idades) if idades else 0
            avg_tenure = sum(tempos) / len(tempos) if tempos else 0
            
            situacao_filial = contar_grupos_situacao(colabs_f.values_list('situacao', flat=True))
            relatorio_filiais.append({
                'nome': f_nome or 'Não Informada',
                'qty': qty,
                'total_payroll': payroll,
                'total_payroll_str': format_currency_br(payroll),
                'avg_age': round(avg_age, 1),
                'avg_tenure_str': format_tenure(avg_tenure),
                'novos': len(novos_f),
                'desligados': des_count,
                'ativos': situacao_filial['ativos'],
                'afastados': situacao_filial['afastados'],
                'ferias': situacao_filial['ferias'],
            })

        total_colabs = colaboradores.count()
        registros_pessoal = list(colaboradores.values_list('categoria', 'situacao'))
        situacao_geral = contar_grupos_situacao(s for _, s in registros_pessoal)
        categorias_pessoal = montar_quadro_categorias_pessoal(registros_pessoal)
        total_folha = colaboradores.aggregate(Sum('salario'))['salario__sum'] or Decimal('0')
        avg_age_g = sum(total_idades_geral) / len(total_idades_geral) if total_idades_geral else 0
        avg_tenure_g = sum(total_tempos_geral) / len(total_tempos_geral) if total_tempos_geral else 0

        # Alterações (inconsistências)
        alteracoes = [
            item for item in lote.inconsistencias.order_by('nome')
            if chave_cpf(item.cpf) not in cpfs_desconsiderados
        ]

        # Afastados
        afastados_objs = colaboradores.filter(situacao__icontains='AFASTADO').order_by('filial', 'nome')
        afastados_por_filial = {}
        for a in afastados_objs:
            f_key = a.filial or 'Não Informada'
            if f_key not in afastados_por_filial:
                afastados_por_filial[f_key] = []
            meses = _meses_afastado(a.cpf, lote)
            afastados_por_filial[f_key].append({
                'nome': a.nome.upper(),
                'cargo': a.funcao or 'N/I',
                'situacao': a.situacao or 'AFASTADO',
                'meses_afastado': meses,
                'tempo_afastado': (
                    f'há {meses} mês' if meses == 1 else f'há {meses} meses'
                ) if meses else '',
            })

        # 2. Gerar Anexo Excel
        import openpyxl
        from openpyxl.styles import Font, PatternFill, Alignment
        from openpyxl.utils import get_column_letter
        
        excel_buffer = io.BytesIO()
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Alterações"
        
        header_fill = PatternFill(start_color="118CC4", end_color="118CC4", fill_type="solid")
        header_font = Font(color="FFFFFF", bold=True)
        
        headers = ["Funcionário", "CPF", "Tipo", "Valor Anterior", "Valor Atual", "Data", "Justificativa"]
        ws.append(headers)
        for cell in ws[1]:
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal="center")
            
        periodo_lote = date(lote.ano, lote.mes, 1)

        for alt in alteracoes:
            ws.append([
                alt.nome.upper(),
                alt.cpf,
                alt.get_tipo_display(),
                alt.valor_anterior or "",
                alt.valor_atual or "",
                periodo_lote,
                alt.justificativa or ""
            ])
            ws.cell(row=ws.max_row, column=6).number_format = 'MM/YYYY'
            
        for col in ws.columns:
            max_len = max(len(str(cell.value or '')) for cell in col)
            col_letter = get_column_letter(col[0].column)
            ws.column_dimensions[col_letter].width = max(max_len + 3, 12)
            
        wb.save(excel_buffer)
        excel_buffer.seek(0)

        # 3. Disparar e-mail
        from django.core.mail import EmailMessage
        from django.template.loader import render_to_string
        
        meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
        meses_abrev = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
        mes_nome = meses[lote.mes - 1]

        # Histórico da folha de pagamento dos últimos 5 meses, para o gráfico do e-mail
        lotes_recentes = list(
            LoteMovimentacaoRH.objects.filter(
                Q(ano__lt=lote.ano) | Q(ano=lote.ano, mes__lte=lote.mes)
            ).order_by('-ano', '-mes')[:5]
        )
        lotes_recentes.reverse()

        folha_historico = []
        for lr in lotes_recentes:
            colabs_lr = _queryset_sem_desconsiderados(lr.colaboradores.all(), cpfs_desconsiderados)
            payroll_lr = colabs_lr.aggregate(Sum('salario'))['salario__sum'] or Decimal('0')
            folha_historico.append({
                'label': f'{meses_abrev[lr.mes - 1]}/{str(lr.ano)[-2:]}',
                'valor': payroll_lr,
                'valor_str': format_currency_br(payroll_lr),
                'atual': lr.id == lote.id,
            })

        from .chart_service import gerar_grafico_evolucao_folha
        grafico_folha_bytes = gerar_grafico_evolucao_folha(folha_historico) if len(folha_historico) > 1 else b''

        from django.conf import settings
        from django.utils import timezone

        dashboard_base = getattr(settings, 'FRONTEND_BASE_URL', 'http://localhost:5173').rstrip('/')
        dashboard_url = f'{dashboard_base}/indicadores/rh/movimentacao'

        context = {
            'lote': lote,
            'relatorio': relatorio_filiais,
            'geral': {
                'total_colabs': total_colabs,
                'total_ativos': situacao_geral['ativos'],
                'total_afastados': situacao_geral['afastados'],
                'total_ferias': situacao_geral['ferias'],
                'total_folha_str': format_currency_br(total_folha),
                'avg_age': round(avg_age_g, 1),
                'avg_tenure_str': format_tenure(avg_tenure_g)
            },
            'categorias_pessoal': categorias_pessoal,
            'novos_detalhes': novos_detalhes,
            'desligados_detalhes': desligados_detalhes,
            'alteracoes': alteracoes,
            'afastados_por_filial': afastados_por_filial,
            'tem_grafico_folha': bool(grafico_folha_bytes),
            'ano': lote.ano,
            'mes_nome': mes_nome,
            'dashboard_url': dashboard_url,
            'ref_date': timezone.localtime(lote.data_importacao) if lote.data_importacao else timezone.localtime(),
        }
        
        html_body = render_to_string('rh/email_movimentacao.html', context)

        from .pdf_service import gerar_pdf_relatorio_movimentacoes
        pdf_bytes = gerar_pdf_relatorio_movimentacoes(context)

        email_obj = EmailMessage(
            subject=f'Movimentações de RH - {mes_nome}/{lote.ano}',
            body=html_body,
            from_email=None,
            to=to_emails,
            cc=cc_emails,
        )
        email_obj.content_subtype = "html"
        email_obj.attach(
            f'Relatorio_Alteracoes_{lote.mes:02d}_{lote.ano}.xlsx',
            excel_buffer.getvalue(),
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        email_obj.attach(
            f'Relatorio_Movimentacoes_{lote.mes:02d}_{lote.ano}.pdf',
            pdf_bytes,
            'application/pdf'
        )

        if grafico_folha_bytes:
            from email.mime.image import MIMEImage
            grafico_img = MIMEImage(grafico_folha_bytes, _subtype='png')
            grafico_img.add_header('Content-ID', '<grafico_folha>')
            grafico_img.add_header('Content-Disposition', 'inline', filename='grafico_folha.png')
            email_obj.attach(grafico_img)

        try:
            email_obj.send(fail_silently=False)
            record_audit(
                request.user,
                'rh.email.enviado',
                f'Relatório de movimentação do período {lote.mes:02d}/{lote.ano} enviado por e-mail para {", ".join(to_emails)}.'
            )
            return Response({'success': True, 'message': f'E-mail enviado para {", ".join(to_emails)}.'}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': f'Falha ao enviar e-mail: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


_MOVIMENTACAO_ORDERING_MAP = {
    # Idade e Tempo de Empresa não são campos do banco (são propriedades calculadas
    # a partir de data_nascimento/data_admissao), então a ordenação usa a data
    # correspondente, invertida quando necessário para refletir o significado do rótulo.
    'idade_asc': ('-data_nascimento', 'nome'),
    'idade_desc': ('data_nascimento', 'nome'),
    'tempoEmpresa_asc': ('-data_admissao', 'nome'),
    'tempoEmpresa_desc': ('data_admissao', 'nome'),
    'admissao_asc': ('data_admissao', 'nome'),
    'admissao_desc': ('-data_admissao', 'nome'),
    'salario_asc': ('salario', 'nome'),
    'salario_desc': ('-salario', 'nome'),
}


class MovimentacaoColaboradorViewSet(ModuleScopedViewMixin, viewsets.ReadOnlyModelViewSet):
    permission_module = 'RH'
    serializer_class = MovimentacaoColaboradorSerializer
    queryset = MovimentacaoColaborador.objects.select_related('lote')
    pagination_class = RHPagination

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['lote_atual_id'] = (
            LoteMovimentacaoRH.objects.order_by('-ano', '-mes').values_list('pk', flat=True).first()
        )
        return context

    def get_queryset(self):
        qs = super().get_queryset()
        lote_id = self.request.query_params.get('loteId')
        if lote_id:
            qs = qs.filter(lote_id=lote_id)
        filial = self.request.query_params.get('filial')
        if filial:
            qs = qs.filter(filial=filial)
        categoria = self.request.query_params.get('categoria')
        if categoria:
            qs = qs.filter(categoria=categoria)
        situacao = self.request.query_params.get('situacao')
        if situacao:
            qs = qs.filter(situacao=situacao)
            
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(nome__icontains=search) | Q(cpf__icontains=search) | Q(funcao__icontains=search))
            
        # Ocultar desconsiderados
        qs = _queryset_sem_desconsiderados(qs)

        ordering = self.request.query_params.get('ordering')
        order_fields = _MOVIMENTACAO_ORDERING_MAP.get(ordering, ('nome',))
        return qs.order_by(*order_fields)

    @action(detail=False, methods=['get'])
    def dashboard_summary(self, request):
        mes = request.query_params.get('mes')
        ano = request.query_params.get('ano')
        lote_id = request.query_params.get('loteId')

        def _parse_int(value, default):
            try:
                return max(int(value), 1)
            except (TypeError, ValueError):
                return default

        page_size = _parse_int(request.query_params.get('pageSize'), 10)
        novos_page = _parse_int(request.query_params.get('novosPage'), 1)
        desligados_page = _parse_int(request.query_params.get('desligadosPage'), 1)
        alteracoes_page = _parse_int(request.query_params.get('alteracoesPage'), 1)

        novos_search = (request.query_params.get('novosSearch') or '').strip()
        desligados_search = (request.query_params.get('desligadosSearch') or '').strip()
        alteracoes_search = (request.query_params.get('alteracoesSearch') or '').strip()

        def _empty_section():
            return {'results': [], 'count': 0}

        if lote_id:
            lote = get_object_or_404(LoteMovimentacaoRH, id=lote_id)
        elif mes and ano:
            lote = LoteMovimentacaoRH.objects.filter(mes=int(mes), ano=int(ano)).first()
        else:
            lote = LoteMovimentacaoRH.objects.first()

        lotes_disponiveis = LoteMovimentacaoRHSerializer(LoteMovimentacaoRH.objects.all(), many=True).data

        if not lote:
            return Response({
                'lote': None,
                'lotesDisponiveis': lotes_disponiveis,
                'resumoFiliais': [],
                'novos': _empty_section(),
                'desligados': _empty_section(),
                'alteracoes': _empty_section(),
                'totais': {
                    'totalColaboradores': 0,
                    'admitidos': 0,
                    'desligados': 0,
                    'alteracoes': 0,
                    'payroll': Decimal('0'),
                    'mediaIdade': 0,
                    'mediaTempo': 0,
                }
            })

        # Excluir desconsiderados
        cpfs_desconsiderados = _cpfs_desconsiderados()
        colaboradores = lote.colaboradores.all()
        atuais_por_cpf = _visiveis_por_cpf(colaboradores, cpfs_desconsiderados)
        cpfs_atuais = set(atuais_por_cpf)

        # Buscar lote anterior para comparação
        mes_ant = 12 if lote.mes == 1 else lote.mes - 1
        ano_ant = lote.ano - 1 if lote.mes == 1 else lote.ano
        lote_ant = LoteMovimentacaoRH.objects.filter(mes=mes_ant, ano=ano_ant).first()
        
        cpfs_anteriores = set()
        anteriores_por_cpf = {}
        colaboradores_ant = MovimentacaoColaborador.objects.none()
        if lote_ant:
            colaboradores_ant = lote_ant.colaboradores.all()
            anteriores_por_cpf = _visiveis_por_cpf(colaboradores_ant, cpfs_desconsiderados)
            cpfs_anteriores = set(anteriores_por_cpf)

        # 1. Admitidos (Atuais - Anteriores)
        cpfs_novos = cpfs_atuais - cpfs_anteriores
        novos_qs = colaboradores.filter(
            pk__in=[atuais_por_cpf[chave].pk for chave in cpfs_novos]
        ).order_by('nome')
        if novos_search:
            novos_qs = novos_qs.filter(
                Q(nome__icontains=novos_search) | Q(cpf__icontains=novos_search)
                | Q(funcao__icontains=novos_search) | Q(filial__icontains=novos_search)
            )
        novos_total = novos_qs.count()
        novos_start = (novos_page - 1) * page_size
        novos_data = MovimentacaoColaboradorSerializer(novos_qs[novos_start:novos_start + page_size], many=True).data

        # 2. Desligados (Anteriores - Atuais)
        cpfs_desligados = cpfs_anteriores - cpfs_atuais
        desligados_qs = colaboradores_ant.filter(
            pk__in=[anteriores_por_cpf[chave].pk for chave in cpfs_desligados]
        ).order_by('nome')
        if desligados_search:
            desligados_qs = desligados_qs.filter(
                Q(nome__icontains=desligados_search) | Q(cpf__icontains=desligados_search)
                | Q(funcao__icontains=desligados_search) | Q(filial__icontains=desligados_search)
            )
        desligados_total = desligados_qs.count()
        desligados_start = (desligados_page - 1) * page_size
        desligados_data = MovimentacaoColaboradorSerializer(desligados_qs[desligados_start:desligados_start + page_size], many=True).data

        # 3. Alterações (Inconsistências registradas no lote)
        alteracoes_qs = lote.inconsistencias.filter(
            pk__in=[
                item.pk for item in lote.inconsistencias.all()
                if chave_cpf(item.cpf) not in cpfs_desconsiderados
            ]
        ).order_by('nome')
        if alteracoes_search:
            tipos_correspondentes = [
                chave for chave, label in InconsistenciaColaborador.TIPO_CHOICES
                if alteracoes_search.lower() in label.lower()
            ]
            search_q = Q(nome__icontains=alteracoes_search) | Q(cpf__icontains=alteracoes_search)
            if tipos_correspondentes:
                search_q |= Q(tipo__in=tipos_correspondentes)
            alteracoes_qs = alteracoes_qs.filter(search_q)
        alteracoes_total = alteracoes_qs.count()
        alteracoes_start = (alteracoes_page - 1) * page_size
        alteracoes_data = InconsistenciaColaboradorSerializer(alteracoes_qs[alteracoes_start:alteracoes_start + page_size], many=True).data

        # 4. Resumo por Filial
        hoje = date.today()
        colaboradores_visiveis = colaboradores.filter(pk__in=[item.pk for item in atuais_por_cpf.values()])
        filiais = colaboradores_visiveis.values_list('filial', flat=True).distinct()
        resumo_filiais = []
        idades_geral = []
        tempos_geral = []

        for f in filiais:
            colabs_f = colaboradores_visiveis.filter(filial=f)
            total = colabs_f.count()
            
            # Idades e tempos
            idades = []
            tempos = []
            for c in colabs_f:
                if c.data_nascimento:
                    idade = hoje.year - c.data_nascimento.year - ((hoje.month, hoje.day) < (c.data_nascimento.month, c.data_nascimento.day))
                    idades.append(idade)
                    idades_geral.append(idade)
                if c.data_admissao:
                    tempo = (hoje - c.data_admissao).days / 365.25
                    tempos.append(tempo)
                    tempos_geral.append(tempo)
                    
            avg_age = sum(idades) / len(idades) if idades else 0
            avg_tenure = sum(tempos) / len(tempos) if tempos else 0
            
            novos_count = sum(1 for item in colabs_f if chave_cpf(item.cpf) in cpfs_novos)
            desligados_count = sum(
                1 for item in anteriores_por_cpf.values()
                if (item.filial or '') == (f or '') and chave_cpf(item.cpf) in cpfs_desligados
            )
            payroll = colabs_f.aggregate(Sum('salario'))['salario__sum'] or Decimal('0')

            resumo_filiais.append({
                'filial': f or 'Não Informada',
                'total': total,
                'payroll': payroll,
                'mediaIdade': round(avg_age, 1),
                'mediaTempo': round(avg_tenure, 1),
                'novos': novos_count,
                'desligados': desligados_count
            })

        avg_age_geral = sum(idades_geral) / len(idades_geral) if idades_geral else 0
        avg_tenure_geral = sum(tempos_geral) / len(tempos_geral) if tempos_geral else 0
        payroll_geral = colaboradores_visiveis.aggregate(Sum('salario'))['salario__sum'] or Decimal('0')

        totais = {
            'totalColaboradores': colaboradores_visiveis.count(),
            'admitidos': novos_total,
            'desligados': desligados_total,
            'alteracoes': alteracoes_total,
            'payroll': payroll_geral,
            'mediaIdade': round(avg_age_geral, 1),
            'mediaTempo': round(avg_tenure_geral, 1),
        }

        return Response({
            'lote': LoteMovimentacaoRHSerializer(lote).data,
            'lotesDisponiveis': lotes_disponiveis,
            'resumoFiliais': resumo_filiais,
            'novos': {'results': novos_data, 'count': novos_total},
            'desligados': {'results': desligados_data, 'count': desligados_total},
            'alteracoes': {'results': alteracoes_data, 'count': alteracoes_total},
            'totais': totais
        })

    @action(detail=False, methods=['get'])
    def exportar_relatorio(self, request):
        """Gera um Excel com todas as ocorrências do período: contratações, demissões e alterações
        (cargo/salário), com a filial e o tipo de ocorrência de cada colaborador."""
        mes = request.query_params.get('mes')
        ano = request.query_params.get('ano')
        lote_id = request.query_params.get('loteId')

        if lote_id:
            lote = get_object_or_404(LoteMovimentacaoRH, id=lote_id)
        elif mes and ano:
            lote = LoteMovimentacaoRH.objects.filter(mes=int(mes), ano=int(ano)).first()
        else:
            lote = LoteMovimentacaoRH.objects.first()

        if not lote:
            return Response({'error': 'Nenhum lote de movimentação encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        cpfs_desconsiderados = _cpfs_desconsiderados()
        atuais_por_cpf = _visiveis_por_cpf(lote.colaboradores.all(), cpfs_desconsiderados)
        colaboradores = lote.colaboradores.filter(pk__in=[item.pk for item in atuais_por_cpf.values()])
        cpfs_atuais = set(atuais_por_cpf)

        mes_ant = 12 if lote.mes == 1 else lote.mes - 1
        ano_ant = lote.ano - 1 if lote.mes == 1 else lote.ano
        lote_ant = LoteMovimentacaoRH.objects.filter(mes=mes_ant, ano=ano_ant).first()

        anteriores_por_cpf = {}
        colaboradores_ant = MovimentacaoColaborador.objects.none()
        if lote_ant:
            anteriores_por_cpf = _visiveis_por_cpf(lote_ant.colaboradores.all(), cpfs_desconsiderados)
            colaboradores_ant = lote_ant.colaboradores.filter(
                pk__in=[item.pk for item in anteriores_por_cpf.values()]
            )
        cpfs_anteriores = set(anteriores_por_cpf)

        cpfs_novos = cpfs_atuais - cpfs_anteriores
        cpfs_desligados = cpfs_anteriores - cpfs_atuais

        novos_qs = colaboradores.filter(
            pk__in=[atuais_por_cpf[chave].pk for chave in cpfs_novos]
        ).order_by('filial', 'nome')
        desligados_qs = colaboradores_ant.filter(
            pk__in=[anteriores_por_cpf[chave].pk for chave in cpfs_desligados]
        ).order_by('filial', 'nome')
        alteracoes_qs = [
            item for item in lote.inconsistencias.order_by('nome')
            if chave_cpf(item.cpf) not in cpfs_desconsiderados
        ]
        colaboradores_por_cpf = atuais_por_cpf

        import openpyxl
        from openpyxl.styles import Font, PatternFill, Alignment
        from openpyxl.utils import get_column_letter

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = 'Movimentações'

        headers = ['Filial', 'Colaborador', 'CPF', 'Ocorrência', 'Cargo', 'Valor Anterior', 'Valor Atual', 'Justificativa']
        ws.append(headers)
        header_fill = PatternFill(start_color='118CC4', end_color='118CC4', fill_type='solid')
        header_font = Font(color='FFFFFF', bold=True)
        for col_idx in range(1, len(headers) + 1):
            cell = ws.cell(row=1, column=col_idx)
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal='center')

        for c in novos_qs:
            ws.append([c.filial or 'Não Informada', c.nome.upper(), c.cpf, 'Contratação', c.funcao or '-', '-', '-', '-'])

        for c in desligados_qs:
            ws.append([c.filial or 'Não Informada', c.nome.upper(), c.cpf, 'Demissão', c.funcao or '-', '-', '-', '-'])

        for a in alteracoes_qs:
            colab_atual = colaboradores_por_cpf.get(chave_cpf(a.cpf))
            filial = colab_atual.filial if colab_atual else None
            cargo = colab_atual.funcao if colab_atual else None
            ws.append([
                filial or 'Não Informada',
                a.nome.upper(),
                a.cpf,
                a.get_tipo_display(),
                cargo or '-',
                a.valor_anterior or '-',
                a.valor_atual or '-',
                a.justificativa or '-',
            ])

        for col in ws.columns:
            max_len = max(len(str(cell.value or '')) for cell in col)
            col_letter = get_column_letter(col[0].column)
            ws.column_dimensions[col_letter].width = max(max_len + 3, 12)

        output = io.BytesIO()
        wb.save(output)
        output.seek(0)

        record_audit(
            request.user,
            'rh.relatorio.exportado',
            f'Relatório de movimentações exportado para o período {lote.mes:02d}/{lote.ano}.'
        )

        response = HttpResponse(
            output.read(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename=Relatorio_Movimentacoes_{lote.mes:02d}_{lote.ano}.xlsx'
        return response

    @action(detail=False, methods=['get'])
    def buscar_comparar(self, request):
        term = request.query_params.get('term', '')
        if not term:
            return Response({'results': []})

        colaboradores_query = MovimentacaoColaborador.objects.filter(
            Q(nome__icontains=term) | Q(funcao__icontains=term) | Q(filial__icontains=term)
        ).values('cpf', 'nome', 'funcao', 'filial').order_by('nome')
        
        seen_cpfs = set()
        results = []
        
        for c in colaboradores_query:
            if c['cpf'] not in seen_cpfs:
                results.append({
                    'cpf': c['cpf'],
                    'nome': c['nome'],
                    'cargo': c['funcao'] or '-',
                    'filial': c['filial'] or '-'
                })
                seen_cpfs.add(c['cpf'])
            if len(results) >= 20:
                break
                
        return Response({'results': results})

    @action(detail=False, methods=['get'])
    def dados_comparacao(self, request):
        cpfs = request.query_params.getlist('cpfs[]')
        if len(cpfs) != 2:
            return Response({'error': 'Selecione exatamente dois colaboradores.'}, status=status.HTTP_400_BAD_REQUEST)
            
        data_final = {}
        for cpf in cpfs:
            historico = MovimentacaoColaborador.objects.filter(cpf=cpf).select_related('lote').order_by('lote__ano', 'lote__mes')
            
            labels = []
            valores = []
            for h in historico:
                label = f"{h.lote.mes:02d}/{h.lote.ano}"
                labels.append(label)
                valores.append(float(h.salario or 0))
                
            colab_info = MovimentacaoColaborador.objects.filter(cpf=cpf).first()
            nome = colab_info.nome if colab_info else "Desconhecido"
            
            data_final[cpf] = {
                'nome': nome,
                'labels': labels,
                'valores': valores
            }
            
        return Response(data_final)


class ColaboradorPJViewSet(ModuleScopedViewMixin, viewsets.ModelViewSet):
    permission_module = 'RH'
    serializer_class = ColaboradorPJSerializer
    queryset = ColaboradorPJ.objects.all()

    def get_queryset(self):
        qs = super().get_queryset()
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(nome__icontains=search) | Q(cpf__icontains=search) | Q(cargo__icontains=search))
        return qs

    def perform_create(self, serializer):
        pj = serializer.save()
        sync = sync_pj_nos_lotes(pj)
        record_audit(
            self.request.user,
            'rh.pj.criado',
            f'PJ {pj.nome} (CPF: {pj.cpf}) cadastrado e sincronizado nos lotes '
            f'(upserted={sync["upserted"]}, removed={sync["removed"]}).',
        )

    def perform_update(self, serializer):
        pj = serializer.save()
        sync = sync_pj_nos_lotes(pj)
        record_audit(
            self.request.user,
            'rh.pj.atualizado',
            f'PJ {pj.nome} (CPF: {pj.cpf}) atualizado e sincronizado nos lotes '
            f'(upserted={sync["upserted"]}, removed={sync["removed"]}).',
        )

    def perform_destroy(self, instance):
        cpf = instance.cpf
        nome = instance.nome
        removed = remove_pj_de_todos_lotes(cpf)
        instance.delete()
        record_audit(
            self.request.user,
            'rh.pj.excluido',
            f'PJ {nome} (CPF: {cpf}) excluído; {removed} linha(s) removida(s) dos lotes.',
        )

    @action(detail=True, methods=['get', 'post'], url_path='historico')
    def historico(self, request, pk=None):
        pj = self.get_object()

        if request.method == 'GET':
            qs = pj.historico.all().order_by('-ano', '-mes')
            return Response(ColaboradorPJHistoricoSerializer(qs, many=True).data)

        serializer = ColaboradorPJHistoricoSerializer(data=request.data, context={'pj': pj})
        serializer.is_valid(raise_exception=True)
        ano = serializer.validated_data['ano']
        mes = serializer.validated_data['mes']
        if ColaboradorPJHistorico.objects.filter(pj=pj, ano=ano, mes=mes).exists():
            return Response(
                {'error': f'Já existe histórico para {mes:02d}/{ano}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        entry = serializer.save(pj=pj)
        sync = sync_pj_nos_lotes(pj)
        record_audit(
            request.user,
            'rh.pj.historico.criado',
            f'Histórico {mes:02d}/{ano} do PJ {pj.nome} criado '
            f'(salário={entry.salario}; sync upserted={sync["upserted"]}).',
        )
        return Response(ColaboradorPJHistoricoSerializer(entry).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch', 'delete'], url_path=r'historico/(?P<hid>[^/.]+)')
    def historico_detail(self, request, pk=None, hid=None):
        pj = self.get_object()
        entry = get_object_or_404(ColaboradorPJHistorico, pk=hid, pj=pj)

        if request.method == 'DELETE':
            label = f'{entry.mes:02d}/{entry.ano}'
            entry.delete()
            sync = sync_pj_nos_lotes(pj)
            record_audit(
                request.user,
                'rh.pj.historico.excluido',
                f'Histórico {label} do PJ {pj.nome} excluído '
                f'(sync upserted={sync["upserted"]}, removed={sync["removed"]}).',
            )
            return Response(status=status.HTTP_204_NO_CONTENT)

        serializer = ColaboradorPJHistoricoSerializer(entry, data=request.data, partial=True, context={'pj': pj})
        serializer.is_valid(raise_exception=True)
        ano = serializer.validated_data.get('ano', entry.ano)
        mes = serializer.validated_data.get('mes', entry.mes)
        conflict = ColaboradorPJHistorico.objects.filter(pj=pj, ano=ano, mes=mes).exclude(pk=entry.pk).exists()
        if conflict:
            return Response(
                {'error': f'Já existe histórico para {mes:02d}/{ano}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        entry = serializer.save()
        sync = sync_pj_nos_lotes(pj)
        record_audit(
            request.user,
            'rh.pj.historico.atualizado',
            f'Histórico {entry.mes:02d}/{entry.ano} do PJ {pj.nome} atualizado '
            f'(salário={entry.salario}; sync upserted={sync["upserted"]}).',
        )
        return Response(ColaboradorPJHistoricoSerializer(entry).data)


def _aplicar_categoria_cargo(cargo_nome: str, nova_cat: str | None) -> None:
    """Propaga categoria para CLT e PJ (comparação case-insensitive)."""
    if not cargo_nome:
        return
    Colaborador.objects.filter(cargo__iexact=cargo_nome).update(categoria=nova_cat)
    MovimentacaoColaborador.objects.filter(funcao__iexact=cargo_nome).update(categoria=nova_cat)


def _garantir_cargos_dos_pjs() -> None:
    """Garante que cargos cadastrados em PJs existam no mapeamento para classificação."""
    cargos = (
        ColaboradorPJ.objects
        .exclude(cargo__isnull=True)
        .exclude(cargo='')
        .values_list('cargo', flat=True)
        .distinct()
    )
    for cargo in cargos:
        definir_categoria_colaborador(cargo)


class CargoMappingViewSet(ModuleScopedViewMixin, viewsets.ModelViewSet):
    permission_module = 'RH'
    serializer_class = CargoMappingSerializer
    queryset = CargoMapping.objects.all()

    def get_queryset(self):
        _garantir_cargos_dos_pjs()
        qs = super().get_queryset()
        status_filter = self.request.query_params.get('status')
        search = self.request.query_params.get('search')

        if search:
            qs = qs.filter(cargo__icontains=search)

        if status_filter == 'pendente':
            qs = qs.filter(categoria__isnull=True)
        elif status_filter == 'definido':
            qs = qs.filter(categoria__isnull=False)

        return qs

    def perform_create(self, serializer):
        with transaction.atomic():
            mapping = serializer.save()
            cargo_nome = str(mapping.cargo or '').strip().upper()
            if mapping.cargo != cargo_nome:
                mapping.cargo = cargo_nome
                mapping.save(update_fields=['cargo'])
            _aplicar_categoria_cargo(cargo_nome, mapping.categoria)

    def perform_update(self, serializer):
        with transaction.atomic():
            mapping = serializer.save()
            cargo_nome = str(mapping.cargo or '').strip().upper()
            _aplicar_categoria_cargo(cargo_nome, mapping.categoria)


class FuncionarioQuadroViewSet(ModuleScopedViewMixin, viewsets.ModelViewSet):
    """Proxy de compatibilidade: /api/rh/quadro/ opera sobre Colaborador (SoT)."""

    permission_module = 'RH'
    serializer_class = FuncionarioQuadroSerializer
    queryset = Colaborador.objects.all()
    pagination_class = RHPagination
    http_method_names = ['get', 'post', 'patch', 'delete', 'head', 'options']

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        user = request.user
        if getattr(user, 'is_admin', False):
            return
        abas = (getattr(user, 'abas', None) or {}).get('RH') or []
        # Aceita aba quadro OU movimentacoes (rotina unificada)
        if abas and 'quadro-funcionarios' not in abas and 'movimentacoes' not in abas:
            self.permission_denied(request, message='Sem acesso ao Quadro de Funcionários.')

    def get_queryset(self):
        qs = super().get_queryset()
        search = (self.request.query_params.get('search') or '').strip()
        filial = (self.request.query_params.get('filial') or '').strip()
        ativo = (self.request.query_params.get('ativo') or '').strip().lower()
        departamento = (self.request.query_params.get('departamento') or '').strip()
        status_quadro = _status_quadro_solicitados(self.request)
        if search:
            digitos = re.sub(r'\D', '', search)
            filtro = (
                Q(nome_completo__icontains=search)
                | Q(cargo__icontains=search)
                | Q(departamento__icontains=search)
                | Q(filial__icontains=search)
                | Q(cpf__icontains=search)
            )
            if digitos and digitos != search:
                filtro |= Q(cpf__icontains=digitos)
            qs = qs.filter(filtro)
        if filial:
            qs = qs.filter(filial__iexact=filial)
        if departamento == '__vazio__':
            qs = qs.filter(Q(departamento='') | Q(departamento__isnull=True))
        elif departamento:
            qs = qs.filter(departamento=departamento)
        if status_quadro:
            filtro_status = Q()
            if 'desligado' in status_quadro:
                filtro_status |= Q(ativo=False)
            if 'afastado' in status_quadro:
                filtro_status |= Q(ativo=True, situacao__icontains='AFASTADO TEMP')
            if 'ativo' in status_quadro:
                filtro_status |= Q(ativo=True) & ~Q(situacao__icontains='AFASTADO TEMP')
            qs = qs.filter(filtro_status)
        elif ativo in ('true', '1', 'ativo'):
            qs = qs.filter(ativo=True)
        elif ativo in ('false', '0', 'inativo'):
            qs = qs.filter(ativo=False)
        return qs.order_by('filial', 'nome_completo')

    def perform_create(self, serializer):
        funcionario = serializer.save()
        record_audit(
            self.request.user,
            'rh.quadro.cadastrado',
            f'Funcionário {funcionario.nome_completo} (CPF: {funcionario.cpf}) cadastrado no quadro.',
        )

    def perform_update(self, serializer):
        funcionario = serializer.save()
        record_audit(
            self.request.user,
            'rh.quadro.editado',
            f'Funcionário {funcionario.nome_completo} (CPF: {funcionario.cpf}) atualizado no quadro.',
        )

    def perform_destroy(self, instance):
        nome = instance.nome_completo
        cpf = instance.cpf
        instance.delete()
        record_audit(
            self.request.user,
            'rh.quadro.excluido',
            f'Funcionário {nome} (CPF: {cpf}) excluído do quadro.',
        )

    @action(detail=False, methods=['get'])
    def filiais(self, request):
        """Filiais exatamente como no último lote importado (MATRIZ, RONDONOPOLIS 05…)."""
        from .models import LoteMovimentacaoRH, MovimentacaoColaborador

        atual = LoteMovimentacaoRH.objects.order_by('-ano', '-mes').first()
        if atual:
            no_lote = (
                MovimentacaoColaborador.objects.filter(lote=atual)
                .exclude(filial__isnull=True)
                .exclude(filial='')
                .values_list('filial', flat=True)
                .distinct()
                .order_by('filial')
            )
            return Response(list(no_lote))
        # Sem lote: fallback nos ativos da base viva, sem misturar nomes canônicos.
        no_banco = (
            Colaborador.objects.filter(ativo=True)
            .exclude(filial__isnull=True)
            .exclude(filial='')
            .values_list('filial', flat=True)
            .distinct()
            .order_by('filial')
        )
        return Response(list(no_banco))

    def _definir_ativo(self, request, ativo_flag):
        funcionario = self.get_object()
        if funcionario.ativo != ativo_flag:
            if ativo_flag:
                reativar_colaborador(funcionario, usuario=request.user, limpar_demissao=False)
            else:
                inativar_colaborador(funcionario, usuario=request.user, preencher_demissao_se_vazia=False)
            funcionario.refresh_from_db()
            record_audit(
                request.user,
                'rh.quadro.ativado' if ativo_flag else 'rh.quadro.inativado',
                f'Funcionário {funcionario.nome_completo} (CPF: {funcionario.cpf}) '
                f'{"ativado" if ativo_flag else "inativado"} no quadro.',
            )
        return Response(self.get_serializer(funcionario).data)

    @action(detail=True, methods=['post'])
    def ativar(self, request, pk=None):
        return self._definir_ativo(request, True)

    @action(detail=True, methods=['post'])
    def inativar(self, request, pk=None):
        return self._definir_ativo(request, False)


class ColaboradorViewSet(ModuleScopedViewMixin, viewsets.ModelViewSet):
    permission_module = 'RH'
    serializer_class = ColaboradorSerializer
    queryset = Colaborador.objects.all()
    pagination_class = RHPagination

    def paginate_queryset(self, queryset):
        # Listagens legadas (desconsiderados) sem page → lista completa
        if self.request.query_params.get('desconsiderados') == 'true' and 'page' not in self.request.query_params:
            return None
        if 'page' not in self.request.query_params and 'page_size' not in self.request.query_params:
            if self.request.query_params.get('desconsiderados') == 'true':
                return None
        return super().paginate_queryset(queryset)

    def get_queryset(self):
        qs = super().get_queryset()
        search = (self.request.query_params.get('search') or '').strip()
        if search:
            digitos = re.sub(r'\D', '', search)
            filtro = (
                Q(nome_completo__icontains=search)
                | Q(cpf__icontains=search)
                | Q(matricula__icontains=search)
                | Q(cargo__icontains=search)
                | Q(filial__icontains=search)
            )
            if digitos and digitos != search:
                filtro |= Q(cpf__icontains=digitos)
            qs = qs.filter(filtro)

        desconsiderados_only = self.request.query_params.get('desconsiderados')
        if desconsiderados_only == 'true':
            qs = qs.filter(desconsiderado=True)

        filial = (self.request.query_params.get('filial') or '').strip()
        if filial:
            qs = qs.filter(filial__iexact=filial)

        categoria = (self.request.query_params.get('categoria') or '').strip().upper()
        if categoria:
            qs = qs.filter(categoria=categoria)

        ativo = (self.request.query_params.get('ativo') or '').strip().lower()
        if ativo in ('true', '1', 'ativo'):
            qs = qs.filter(ativo=True)
        elif ativo in ('false', '0', 'inativo'):
            qs = qs.filter(ativo=False)

        return qs.order_by('-desconsiderado', 'nome_completo')

    def perform_create(self, serializer):
        from .colaborador_service import criar_colaborador
        dados = dict(serializer.validated_data)
        cpf = dados.get('cpf') or ''
        dados.setdefault('matricula', cpf[:8] if cpf else 'SEM-MAT')
        dados.setdefault('ativo', True)
        colab = criar_colaborador(dados, usuario=self.request.user)
        serializer.instance = colab
        record_audit(
            self.request.user,
            'rh.colaborador.criado',
            f'Colaborador {colab.nome_completo} (CPF: {colab.cpf}) criado na base viva.',
        )

    def perform_update(self, serializer):
        from .colaborador_service import atualizar_colaborador
        colab = atualizar_colaborador(
            serializer.instance,
            serializer.validated_data,
            usuario=self.request.user,
        )
        serializer.instance = colab
        record_audit(
            self.request.user,
            'rh.colaborador.editado',
            f'Colaborador {colab.nome_completo} (CPF: {colab.cpf}) atualizado.',
        )

    @action(detail=True, methods=['post'])
    def inativar(self, request, pk=None):
        colab = self.get_object()
        data_dem = request.data.get('dataDemissao') or request.data.get('data_demissao')
        parsed = None
        if data_dem:
            try:
                parsed = date.fromisoformat(str(data_dem)[:10])
            except ValueError:
                return Response({'error': 'dataDemissao inválida.'}, status=status.HTTP_400_BAD_REQUEST)
        colab = inativar_colaborador(
            colab,
            usuario=request.user,
            data_demissao=parsed,
            preencher_demissao_se_vazia=True,
        )
        record_audit(
            request.user,
            'rh.colaborador.inativado',
            f'Colaborador {colab.nome_completo} (CPF: {colab.cpf}) inativado.',
        )
        return Response(self.get_serializer(colab).data)

    @action(detail=True, methods=['post'])
    def reativar(self, request, pk=None):
        colab = self.get_object()
        limpar = str(request.data.get('limparDemissao', 'true')).lower() not in ('false', '0')
        colab = reativar_colaborador(colab, usuario=request.user, limpar_demissao=limpar)
        record_audit(
            request.user,
            'rh.colaborador.reativado',
            f'Colaborador {colab.nome_completo} (CPF: {colab.cpf}) reativado.',
        )
        return Response(self.get_serializer(colab).data)

    @action(detail=True, methods=['post'])
    def toggle_desconsiderar(self, request, pk=None):
        colab = self.get_object()
        colab.desconsiderado = not colab.desconsiderado
        colab.save(update_fields=['desconsiderado', 'data_atualizacao'])

        record_audit(
            request.user,
            'rh.colaborador.toggle_desconsiderar',
            f'Colaborador {colab.nome_completo} (CPF: {colab.cpf}) marcado como '
            f'{"desconsiderado" if colab.desconsiderado else "considerado"} nos indicadores.'
        )

        return Response({
            'success': True,
            'desconsiderado': colab.desconsiderado
        }, status=status.HTTP_200_OK)


class HistoricoSalarialViewSet(ModuleScopedViewMixin, viewsets.ReadOnlyModelViewSet):
    permission_module = 'RH'
    serializer_class = InconsistenciaColaboradorSerializer
    queryset = InconsistenciaColaborador.objects.filter(tipo='salario')

    def get_queryset(self):
        qs = super().get_queryset().select_related('lote').order_by('-lote__ano', '-lote__mes', 'nome')
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(nome__icontains=search) | Q(cpf__icontains=search))
        return qs

    @action(detail=False, methods=['post'], parser_classes=[MultiPartParser, FormParser])
    def importar_historico(self, request):
        arquivo = request.FILES.get('arquivo')
        if not arquivo:
            return Response({'error': 'Arquivo Excel não fornecido.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            res = importar_historico_salarial_completo(arquivo.read(), request.user)
            record_audit(
                request.user,
                'rh.historico_salarial.importado',
                f'Planilha de histórico salarial importada com sucesso. ({res.get("imported_count")} reajustes inseridos).'
            )
            return Response(res, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class InconsistenciaColaboradorViewSet(ModuleScopedViewMixin, viewsets.ModelViewSet):
    permission_module = 'RH'
    serializer_class = InconsistenciaColaboradorSerializer
    queryset = InconsistenciaColaborador.objects.all()

    @action(detail=True, methods=['post'])
    def salvar_justificativa(self, request, pk=None):
        inc = self.get_object()
        justificativa = request.data.get('justificativa', '')
        
        inc.justificativa = justificativa
        inc.save()
        
        record_audit(
            request.user,
            'rh.inconsistencia.justificada',
            f'Justificativa de alteração para {inc.nome} (CPF: {inc.cpf}) atualizada.'
        )
        
        return Response({'success': True, 'justificativa': inc.justificativa}, status=status.HTTP_200_OK)


DOCUMENTO_EXTENSOES = {
    '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
    '.png', '.jpg', '.jpeg', '.txt', '.csv',
}
DOCUMENTO_MAX_BYTES = 15 * 1024 * 1024


def _aplicar_conteudo_drive(documento, dados):
    from io import BytesIO

    from apps.rh.documento_texto import extrair_texto

    if documento.arquivo:
        documento.arquivo.delete(save=False)
        documento.arquivo = ''
    documento.drive_file_id = dados['id']
    documento.link_externo = dados['link']
    documento.nome_original = dados['nome']
    documento.tamanho = dados['tamanho']
    documento.texto = extrair_texto(BytesIO(dados['conteudo']), dados['nome'], dados['tamanho'])
    documento.texto_extraido = True


def _erro_arquivo_documento(arquivo):
    from pathlib import Path

    if not arquivo:
        return Response({'arquivo': 'Escolha o arquivo.'}, status=status.HTTP_400_BAD_REQUEST)
    ext = Path(arquivo.name).suffix.lower()
    if ext not in DOCUMENTO_EXTENSOES:
        return Response({'arquivo': 'Tipo de arquivo não aceito.'}, status=status.HTTP_400_BAD_REQUEST)
    if arquivo.size > DOCUMENTO_MAX_BYTES:
        return Response({'arquivo': 'O arquivo passou de 15 MB.'}, status=status.HTTP_400_BAD_REQUEST)
    return None


_PROFUNDIDADE_MAXIMA_PASTA = 8


def _resolver_pasta(valor):
    if valor in (None, '', 'null'):
        return None, None
    pasta = PastaMatrizRH.objects.filter(pk=str(valor)).first()
    if not pasta:
        return None, Response({'pastaId': 'Pasta não encontrada.'}, status=status.HTTP_400_BAD_REQUEST)
    return pasta, None


def _profundidade_pasta(pasta):
    nivel = 1
    atual = pasta.parent
    while atual is not None and nivel <= _PROFUNDIDADE_MAXIMA_PASTA + 1:
        nivel += 1
        atual = atual.parent
    return nivel


def _nome_pasta(valor):
    nome = str(valor or '').strip()
    if not nome:
        return None, Response({'nome': 'Informe o nome da pasta.'}, status=status.HTTP_400_BAD_REQUEST)
    if len(nome) > 120:
        return None, Response({'nome': 'O nome passou de 120 caracteres.'}, status=status.HTTP_400_BAD_REQUEST)
    return nome, None


class PastaMatrizRHViewSet(ModuleScopedViewMixin, viewsets.ModelViewSet):
    permission_module = 'RH'
    serializer_class = PastaMatrizRHSerializer
    queryset = PastaMatrizRH.objects.all()
    pagination_class = None
    http_method_names = ['get', 'post', 'delete', 'head', 'options']

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        user = request.user
        if getattr(user, 'is_admin', False):
            return
        abas = (getattr(user, 'abas', None) or {}).get('RH') or []
        if abas and 'documentos' not in abas:
            self.permission_denied(request, message='Sem acesso à Matriz de conhecimento.')

    def list(self, request, *args, **kwargs):
        pastas = self.get_queryset()
        dados = self.get_serializer(pastas, many=True).data
        return Response({'count': len(dados), 'results': dados})

    def create(self, request, *args, **kwargs):
        nome, erro = _nome_pasta(request.data.get('nome'))
        if erro:
            return erro
        parent, erro = _resolver_pasta(request.data.get('parentId'))
        if erro:
            return erro
        if parent and _profundidade_pasta(parent) >= _PROFUNDIDADE_MAXIMA_PASTA:
            return Response({'parentId': 'Essa pasta já está no limite de níveis.'}, status=status.HTTP_400_BAD_REQUEST)
        if PastaMatrizRH.objects.filter(parent=parent, nome__iexact=nome).exists():
            return Response({'nome': 'Já existe uma pasta com esse nome aqui.'}, status=status.HTTP_400_BAD_REQUEST)
        pasta = PastaMatrizRH.objects.create(nome=nome, parent=parent)
        record_audit(request.user, 'rh.matriz.pasta_criar', nome)
        return Response(self.get_serializer(pasta).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def renomear(self, request, pk=None):
        pasta = self.get_object()
        nome, erro = _nome_pasta(request.data.get('nome'))
        if erro:
            return erro
        if PastaMatrizRH.objects.filter(parent=pasta.parent, nome__iexact=nome).exclude(pk=pasta.pk).exists():
            return Response({'nome': 'Já existe uma pasta com esse nome aqui.'}, status=status.HTTP_400_BAD_REQUEST)
        pasta.nome = nome
        pasta.save(update_fields=['nome'])
        record_audit(request.user, 'rh.matriz.pasta_renomear', nome)
        return Response(self.get_serializer(pasta).data)

    def destroy(self, request, *args, **kwargs):
        pasta = self.get_object()
        if pasta.subpastas.exists() or pasta.documentos.exists():
            return Response(
                {'detail': 'A pasta tem itens. Esvazie antes de excluir.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        nome = pasta.nome
        pasta.delete()
        record_audit(request.user, 'rh.matriz.pasta_excluir', nome)
        return Response(status=status.HTTP_204_NO_CONTENT)


class DocumentoRHViewSet(ModuleScopedViewMixin, viewsets.ModelViewSet):
    permission_module = 'RH'
    serializer_class = DocumentoRHSerializer
    queryset = DocumentoRH.objects.select_related('incluido_por')
    pagination_class = RHPagination
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    http_method_names = ['get', 'post', 'delete', 'head', 'options']

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        user = request.user
        if getattr(user, 'is_admin', False):
            return
        abas = (getattr(user, 'abas', None) or {}).get('RH') or []
        if abas and 'documentos' not in abas:
            self.permission_denied(request, message='Sem acesso à Matriz de conhecimento.')

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        if request.query_params.get('todos') == '1':
            dados = self.get_serializer(queryset, many=True).data
            return Response({'count': len(dados), 'results': dados})
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        qs = super().get_queryset()
        search = (self.request.query_params.get('search') or '').strip()
        if search:
            qs = qs.filter(Q(titulo__icontains=search) | Q(nome_original__icontains=search))
        return qs

    def create(self, request, *args, **kwargs):
        from pathlib import Path

        titulo = str(request.data.get('titulo') or '').strip()
        drive_id = str(request.data.get('driveFileId') or '').strip()
        arquivo = request.FILES.get('arquivo')
        if not titulo:
            return Response({'titulo': 'Informe o título do documento.'}, status=status.HTTP_400_BAD_REQUEST)
        if len(titulo) > 160:
            return Response({'titulo': 'O título passou de 160 caracteres.'}, status=status.HTTP_400_BAD_REQUEST)
        pasta, erro_pasta = _resolver_pasta(request.data.get('pastaId'))
        if erro_pasta:
            return erro_pasta
        if drive_id:
            from apps.rh.drive_documento import baixar_conteudo_drive
            try:
                dados = baixar_conteudo_drive(request.user, drive_id)
            except ValueError as exc:
                return Response({'arquivo': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            documento = DocumentoRH(
                titulo=titulo,
                nome_original=dados['nome'],
                tamanho=dados['tamanho'],
                incluido_por=request.user,
                pasta=pasta,
            )
            _aplicar_conteudo_drive(documento, dados)
            documento.save()
            record_audit(request.user, 'rh.documento.incluir', titulo)
            return Response(DocumentoRHSerializer(documento).data, status=status.HTTP_201_CREATED)
        erro = _erro_arquivo_documento(arquivo)
        if erro:
            return erro

        documento = DocumentoRH.objects.create(
            titulo=titulo,
            arquivo=arquivo,
            nome_original=Path(arquivo.name).name[:180],
            tamanho=arquivo.size,
            incluido_por=request.user,
            pasta=pasta,
        )
        from apps.rh.documento_texto import garantir_texto
        garantir_texto(documento)
        record_audit(request.user, 'rh.documento.incluir', titulo)
        return Response(
            DocumentoRHSerializer(documento).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=['post'])
    def substituir(self, request, pk=None):
        from pathlib import Path

        from apps.rh.documento_texto import garantir_texto

        documento = self.get_object()
        drive_id = str(request.data.get('driveFileId') or '').strip()
        arquivo = request.FILES.get('arquivo')
        titulo = str(request.data.get('titulo') or documento.titulo).strip()
        if drive_id:
            from apps.rh.drive_documento import baixar_conteudo_drive
            if not titulo:
                return Response({'titulo': 'Informe o título do documento.'}, status=status.HTTP_400_BAD_REQUEST)
            if len(titulo) > 160:
                return Response({'titulo': 'O título passou de 160 caracteres.'}, status=status.HTTP_400_BAD_REQUEST)
            try:
                dados = baixar_conteudo_drive(request.user, drive_id)
            except ValueError as exc:
                return Response({'arquivo': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            documento.titulo = titulo
            _aplicar_conteudo_drive(documento, dados)
            documento.save()
            record_audit(request.user, 'rh.documento.substituir', documento.titulo)
            return Response(DocumentoRHSerializer(documento).data)
        erro = _erro_arquivo_documento(arquivo)
        if erro:
            return erro
        titulo = str(request.data.get('titulo') or documento.titulo).strip()
        if not titulo:
            return Response({'titulo': 'Informe o título do documento.'}, status=status.HTTP_400_BAD_REQUEST)
        if len(titulo) > 160:
            return Response({'titulo': 'O título passou de 160 caracteres.'}, status=status.HTTP_400_BAD_REQUEST)
        if documento.arquivo:
            documento.arquivo.delete(save=False)
        documento.titulo = titulo
        documento.arquivo = arquivo
        documento.drive_file_id = ''
        documento.link_externo = ''
        documento.nome_original = Path(arquivo.name).name[:180]
        documento.tamanho = arquivo.size
        documento.texto = ''
        documento.texto_extraido = False
        documento.save()
        garantir_texto(documento)
        record_audit(request.user, 'rh.documento.substituir', documento.titulo)
        return Response(DocumentoRHSerializer(documento).data)

    @action(detail=True, methods=['post'])
    def renomear(self, request, pk=None):
        documento = self.get_object()
        titulo = str(request.data.get('titulo') or '').strip()
        if not titulo:
            return Response({'titulo': 'Informe o título do documento.'}, status=status.HTTP_400_BAD_REQUEST)
        if len(titulo) > 160:
            return Response({'titulo': 'O título passou de 160 caracteres.'}, status=status.HTTP_400_BAD_REQUEST)
        documento.titulo = titulo
        documento.save(update_fields=['titulo'])
        record_audit(request.user, 'rh.documento.renomear', titulo)
        return Response(DocumentoRHSerializer(documento).data)

    @action(detail=True, methods=['post'])
    def mover(self, request, pk=None):
        documento = self.get_object()
        pasta, erro = _resolver_pasta(request.data.get('pastaId'))
        if erro:
            return erro
        documento.pasta = pasta
        documento.save(update_fields=['pasta'])
        destino = pasta.nome if pasta else 'a raiz'
        record_audit(request.user, 'rh.documento.mover', f'{documento.titulo} → {destino}')
        return Response(DocumentoRHSerializer(documento).data)

    def perform_destroy(self, instance):
        titulo = instance.titulo
        if instance.arquivo:
            instance.arquivo.delete(save=False)
        instance.delete()
        record_audit(self.request.user, 'rh.documento.excluir', titulo)

    @action(detail=True, methods=['get'])
    def arquivo(self, request, pk=None):
        documento = self.get_object()
        if not documento.arquivo:
            return Response({'detail': 'Arquivo não encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        nome = documento.nome_original or 'documento'
        return FileResponse(documento.arquivo.open('rb'), as_attachment=True, filename=nome)
