import re
import unicodedata
from io import BytesIO
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

import openpyxl
from django.db import transaction
from django.db.models import Q

import calendar

from .models import (
    Colaborador,
    LoteMovimentacaoRH,
    MovimentacaoColaborador,
    InconsistenciaColaborador,
    CargoMapping,
)
from .utils import chave_cpf, definir_categoria_colaborador
from .pj_sync_service import sync_todos_pjs
from .colaborador_service import (
    backfill_ativo_do_ultimo_lote,
    marcar_ausentes_do_lote_como_inativos,
    upsert_colaborador_from_import,
)


def _normalize_header(value) -> str:
    text = str(value or '').strip()
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if ord(c) < 128 or c.isalnum() or c.isspace())
    return re.sub(r'\s+', ' ', text.lower().strip())


def find_column_index(headers, aliases) -> int | None:
    """Retorna o índice da coluna que corresponde a uma lista de aliases."""
    normalized_headers = [_normalize_header(h) for h in headers]
    
    # 1. Busca exata
    for alias in aliases:
        norm_alias = _normalize_header(alias)
        if norm_alias in normalized_headers:
            return normalized_headers.index(norm_alias)
            
    # 2. Busca parcial (se contiver a string do alias)
    for idx, header in enumerate(normalized_headers):
        for alias in aliases:
            norm_alias = _normalize_header(alias)
            if len(norm_alias) > 2 and norm_alias in header:
                return idx
                
    return None


def clean_cpf(val) -> str | None:
    if val is None or val == '':
        return None
    s = str(val).strip()
    if s.endswith('.0'):
        s = s[:-2]
    s = re.sub(r'\D', '', s)
    # Aceita somente CPF (11 dígitos). Ignora PIS/outros identificadores da planilha.
    if len(s) != 11:
        return None
    return s


def clean_money(val) -> Decimal:
    if val is None or val == '':
        return Decimal('0')
    if isinstance(val, (int, float, Decimal)):
        return Decimal(str(val))
        
    s = str(val).replace('R$', '').replace(' ', '').strip()
    if not s:
        return Decimal('0')
        
    # Identificar padrão BR (1.234,56) ou US (1,234.56)
    if ',' in s and '.' in s:
        if s.rfind(',') > s.rfind('.'):
            # Padrão BR
            s = s.replace('.', '').replace(',', '.')
        else:
            # Padrão US
            s = s.replace(',', '')
    elif ',' in s:
        s = s.replace(',', '.')
        
    try:
        return Decimal(s)
    except (InvalidOperation, ValueError):
        return Decimal('0')


def parse_date(val) -> date | None:
    if val is None or val == '':
        return None
    if isinstance(val, (datetime, date)):
        return val.date() if isinstance(val, datetime) else val
        
    s_val = str(val).strip()
    if not re.search(r'\d', s_val):
        return None
        
    # Tentar vários formatos comuns
    for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%d-%m-%Y', '%Y/%m/%d'):
        try:
            return datetime.strptime(s_val, fmt).date()
        except ValueError:
            continue
            
    # Fallback para parsing genérico do pandas/openpyxl
    try:
        # Se for timestamp float do Excel
        if s_val.isdigit():
            # Apenas um número inteiro representando dias desde 1900
            # Para simplificar, tentamos converter para float e ver
            pass
        return datetime.fromisoformat(s_val.split(' ')[0]).date()
    except:
        return None


_MES_NOME_ALIASES = {
    1: ('jan', 'janeiro'),
    2: ('fev', 'fever'),
    3: ('mar', 'marco', 'março'),
    4: ('abr', 'abril'),
    5: ('mai', 'maio'),
    6: ('jun', 'junho'),
    7: ('jul', 'julho'),
    8: ('ago', 'agosto'),
    9: ('set', 'setembro'),
    10: ('out', 'outubro'),
    11: ('nov', 'novembro'),
    12: ('dez', 'dezembro'),
}


def _sheet_has_cpf_header(sheet, cpf_aliases) -> bool:
    sample = []
    for i, row in enumerate(sheet.iter_rows(max_row=5, values_only=True)):
        sample.extend(row or [])
        if i >= 4:
            break
    flat = ' '.join(_normalize_header(c) for c in sample)
    return any(_normalize_header(alias) in flat for alias in cpf_aliases)


def _score_sheet_for_lote(sheet_name: str, lote: LoteMovimentacaoRH, has_cpf: bool) -> int:
    """Pontua aba para o mês/ano do lote (planilhas históricas multi-aba)."""
    if not has_cpf:
        return -1
    name = _normalize_header(sheet_name)
    # ignora abas auxiliares
    if 'grafico' in name:
        return -1

    score = 10  # base: tem CPF
    mes_aliases = _MES_NOME_ALIASES.get(lote.mes, ())
    mes_hit = any(
        name == alias
        or name.startswith(f'{alias} ')
        or name.endswith(f' {alias}')
        or f' {alias} ' in f' {name} '
        or name.startswith(alias)
        for alias in mes_aliases
    )
    if mes_hit:
        score += 100

    ano = str(lote.ano)
    ano2 = ano[-2:]
    if ano in name or re.search(rf'(^|\D){re.escape(ano2)}(\D|$)', name):
        score += 50

    return score


def _pick_sheet_for_lote(workbook, lote: LoteMovimentacaoRH):
    cpf_aliases = ['c.p.f.', 'cpf', 'fis_cpf', 'identificador']
    best_name = workbook.sheetnames[0]
    best_score = -1
    # Em empate, a última aba do arquivo costuma ser a competência mais recente
    # (ex.: várias abas "ABRIL" ao longo dos anos — a última é a vigente).
    for name in workbook.sheetnames:
        sheet = workbook[name]
        has_cpf = _sheet_has_cpf_header(sheet, cpf_aliases)
        score = _score_sheet_for_lote(name, lote, has_cpf)
        if score >= best_score:
            best_score = score
            best_name = name
    return workbook[best_name], best_name


class _LotePeriodo:
    def __init__(self, mes: int, ano: int):
        self.mes = mes
        self.ano = ano


def ler_planilha_movimentacao(file_bytes: bytes, mes: int, ano: int) -> tuple[list[dict], str]:
    """Lê a planilha do período e devolve as linhas válidas, sem gravar nada."""
    workbook = openpyxl.load_workbook(BytesIO(file_bytes), read_only=True, data_only=True)

    cpf_aliases = ['c.p.f.', 'cpf', 'fis_cpf', 'identificador']
    best_sheet, best_sheet_name = _pick_sheet_for_lote(workbook, _LotePeriodo(mes, ano))

    rows = list(best_sheet.iter_rows(values_only=True))
    if not rows:
        raise ValueError(f"A aba '{best_sheet_name}' está vazia.")

    header_idx = 0
    for i, row in enumerate(rows[:10]):
        if any(any(_normalize_header(alias) in _normalize_header(cell) for alias in cpf_aliases) for cell in (row or []) if cell):
            header_idx = i
            break

    headers = [str(c).strip() if c is not None else f"Col{idx}" for idx, c in enumerate(rows[header_idx])]

    col_cpf = find_column_index(headers, cpf_aliases)
    col_nome = find_column_index(headers, ['nome complet', 'nome completo', 'funcionario', 'nome do colaborador', 'nome'])
    col_salario = find_column_index(headers, ['salario atual', 'salário atual', 'salario', 'salário', 'remuneracao', 'valor'])
    col_filial = find_column_index(headers, ['filial', 'unidade', 'empresa', 'estabelecimento'])
    col_cargo = find_column_index(headers, ['desc. cargo', 'cargo', 'funcao', 'função'])
    col_situacao = find_column_index(
        headers,
        [
            'status funcionarios', 'status funcionário', 'status do funcionario',
            'status do colaborador', 'status colaborador', 'situacao funcionario',
            'situação funcionário', 'situacao', 'situação', 'status',
        ],
    )
    col_estado = find_column_index(headers, ['estado', 'uf', 'u.f.'])
    col_admissao = find_column_index(headers, ['data admis.', 'data admissão', 'dt. adm.', 'admissão', 'admissao'])
    col_nasc = find_column_index(headers, ['data nasc.', 'data nascimento', 'dt. nasc.', 'nascimento', 'nasc'])
    col_matricula = find_column_index(headers, ['matricula', 'matrícula', 'chapa'])
    col_lider = find_column_index(headers, ['lider', 'líder', 'nome lider', 'nome do lider'])
    col_sexo = find_column_index(headers, ['sexo', 'genero', 'gênero'])
    col_escolaridade = find_column_index(headers, ['escolaridade', 'instrucao', 'instrução'])
    col_telefone = find_column_index(headers, ['telefone', 'fone', 'celular'])
    col_empresa = find_column_index(headers, ['empresa', 'nome empresa', 'razao social'])

    if col_cpf is None:
        raise ValueError(f"Não foi possível localizar a coluna de CPF na planilha (Aba: {best_sheet_name}).")

    linhas = []
    for row in rows[header_idx + 1:]:
        if not row or all(c is None for c in row):
            continue

        cpf = clean_cpf(row[col_cpf])
        if not cpf:
            continue

        nome = str(row[col_nome] or '').strip() if col_nome is not None else ""
        salario = clean_money(row[col_salario]) if col_salario is not None else Decimal('0')
        cargo = str(row[col_cargo] or '').strip() if col_cargo is not None else ""
        filial = str(row[col_filial] or '').strip() if col_filial is not None else ""
        situacao = str(row[col_situacao] or '').strip() if col_situacao is not None else ""
        uf = str(row[col_estado] or '').strip() if col_estado is not None else ""
        dt_adm = parse_date(row[col_admissao]) if col_admissao is not None else None
        dt_nasc = parse_date(row[col_nasc]) if col_nasc is not None else None

        colab_defaults = {
            'nome_completo': nome,
            'filial': filial,
            'cargo': cargo,
            'situacao': situacao,
            'data_admissao': dt_adm,
            'data_nascimento': dt_nasc,
            'categoria': definir_categoria_colaborador(cargo),
        }
        if col_matricula is not None and row[col_matricula]:
            colab_defaults['matricula'] = str(row[col_matricula]).strip().split('.')[0]
        else:
            colab_defaults['matricula'] = cpf[:8]

        # Departamento do quadro é preenchido à mão: a planilha traz Desc. Depto. da folha, não o departamento do ERP.
        if col_lider is not None and row[col_lider]:
            colab_defaults['nome_lider'] = str(row[col_lider]).strip()
        if col_sexo is not None and row[col_sexo]:
            val_sexo = str(row[col_sexo]).strip().upper()
            colab_defaults['sexo'] = 'M' if val_sexo.startswith('M') else 'F' if val_sexo.startswith('F') else None
        if col_escolaridade is not None and row[col_escolaridade]:
            colab_defaults['escolaridade'] = str(row[col_escolaridade]).strip()
        if col_telefone is not None and row[col_telefone]:
            colab_defaults['telefone'] = str(row[col_telefone]).strip()
        if col_empresa is not None and row[col_empresa]:
            colab_defaults['empresa'] = str(row[col_empresa]).strip()

        linhas.append({
            'cpf': cpf,
            'nome': nome,
            'salario': salario,
            'cargo': cargo,
            'filial': filial,
            'situacao': situacao,
            'uf': uf,
            'data_admissao': dt_adm,
            'data_nascimento': dt_nasc,
            'colab_defaults': colab_defaults,
        })

    if not linhas:
        raise ValueError(f"A aba '{best_sheet_name}' não contém colaboradores com CPF válido.")

    # CPF repetido: a última linha válida prevalece, igual à prévia e ao snapshot do mês.
    por_cpf = {}
    for item in linhas:
        por_cpf[item['cpf']] = item
    return list(por_cpf.values()), best_sheet_name


def import_movimentacao_mensal(lote: LoteMovimentacaoRH, file_bytes: bytes, user) -> dict:
    """Processa a importação de uma planilha para um lote mensal."""
    linhas, best_sheet_name = ler_planilha_movimentacao(file_bytes, lote.mes, lote.ano)
    atualiza_sot = not LoteMovimentacaoRH.objects.filter(
        Q(ano__gt=lote.ano) | Q(ano=lote.ano, mes__gt=lote.mes)
    ).exists()

    with transaction.atomic():
        # Limpar dados antigos do lote
        MovimentacaoColaborador.objects.filter(lote=lote).delete()
        InconsistenciaColaborador.objects.filter(lote=lote).delete()
        
        # Buscar lote anterior para comparação de alterações (Salário/Cargo)
        lote_ant = LoteMovimentacaoRH.objects.filter(
            Q(ano__lt=lote.ano) | Q(ano=lote.ano, mes__lt=lote.mes)
        ).order_by('-ano', '-mes').first()
        
        colabs_ant_dict = {}
        if lote_ant:
            colabs_ant_dict = {chave_cpf(c.cpf): c for c in lote_ant.colaboradores.all()}
            
        novos_objs = []
        cpfs_importados = set()

        for item in linhas:
            cpf = item['cpf']
            nome = item['nome']
            salario = item['salario']
            cargo = item['cargo']
            filial = item['filial']
            situacao = item['situacao']
            uf = item['uf']
            dt_adm = item['data_admissao']
            dt_nasc = item['data_nascimento']

            cpfs_importados.add(cpf)

            if atualiza_sot:
                upsert_colaborador_from_import(
                    cpf=cpf,
                    defaults=item['colab_defaults'],
                    salario=salario,
                )

            mov = MovimentacaoColaborador(
                lote=lote,
                filial=filial,
                nome=nome,
                situacao=situacao,
                uf_estado=uf,
                funcao=cargo,
                data_admissao=dt_adm,
                data_nascimento=dt_nasc,
                cpf=cpf,
                salario=salario,
                categoria=definir_categoria_colaborador(cargo)
            )
            novos_objs.append(mov)

            if cpf in colabs_ant_dict:
                ant = colabs_ant_dict[cpf]
                if float(salario) != float(ant.salario or 0):
                    InconsistenciaColaborador.objects.create(
                        lote=lote,
                        cpf=cpf,
                        nome=nome,
                        tipo='salario',
                        valor_anterior=f"R$ {ant.salario:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.'),
                        valor_atual=f"R$ {salario:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.'),
                        justificativa="Atualização de dissídio ou mérito"
                    )
                cargo_ant = str(ant.funcao or "").strip().upper()
                cargo_novo = cargo.upper()
                if cargo_ant and cargo_novo and cargo_ant != cargo_novo:
                    InconsistenciaColaborador.objects.create(
                        lote=lote,
                        cpf=cpf,
                        nome=nome,
                        tipo='cargo',
                        valor_anterior=ant.funcao,
                        valor_atual=cargo,
                        justificativa="Alteração de Cargo/Promoção"
                    )

        if novos_objs:
            MovimentacaoColaborador.objects.bulk_create(novos_objs)

        # Reprojeta PJs em todos os lotes (admissão/demissão + histórico salarial)
        pj_sync = sync_todos_pjs()
        pjs_in_lote = MovimentacaoColaborador.objects.filter(
            lote=lote,
            situacao__icontains='PJ',
        ).count()

        inativados = 0
        if atualiza_sot:
            cpfs_anteriores = set(colabs_ant_dict.keys()) if colabs_ant_dict else set()
            ultimo_dia = calendar.monthrange(lote.ano, lote.mes)[1]
            inativados = marcar_ausentes_do_lote_como_inativos(
                cpfs_presentes=cpfs_importados | set(
                    MovimentacaoColaborador.objects.filter(lote=lote).values_list('cpf', flat=True)
                ),
                cpfs_anteriores=cpfs_anteriores,
                data_ref=date(lote.ano, lote.mes, ultimo_dia),
            )
        # A base viva segue o lote de competência mais recente, mesmo se o arquivo for de um mês antigo.
        backfill_ativo_do_ultimo_lote()

        return {
            'success': True,
            'imported': len(novos_objs),
            'pjs_injected': pjs_in_lote,
            'pj_sync': pj_sync,
            'inativadosSoT': inativados,
            'total': len(novos_objs) + pjs_in_lote,
            'aba': best_sheet_name,
        }


def _fmt_data(value) -> str:
    if not value:
        return ''
    return value.strftime('%d/%m/%Y')


def _competencia_anterior(mes: int, ano: int) -> tuple[int, int]:
    if mes <= 1:
        return 12, ano - 1
    return mes - 1, ano


def preview_movimentacao_mensal(mes: int, ano: int, file_bytes: bytes) -> dict:
    """Calcula a prévia das movimentações sem gravar lote, SoT ou inconsistências."""
    from .models import ColaboradorPJ
    from .pj_sync_service import (
        SITUACAO_PJ,
        format_salario_br,
        pj_ativo_na_competencia,
        salario_e_overrides_para_competencia,
    )

    linhas, aba = ler_planilha_movimentacao(file_bytes, mes, ano)
    atuais = {}
    for item in linhas:
        atuais[item['cpf']] = {
            'cpf': item['cpf'],
            'nome': item['nome'],
            'filial': item['filial'],
            'funcao': item['cargo'],
            'situacao': item['situacao'],
            'salario': item['salario'],
            'dataAdmissao': _fmt_data(item['data_admissao']),
            'categoria': definir_categoria_colaborador(item['cargo']) or '',
            'origem': 'planilha',
        }

    pjs_injetados = []
    for pj in ColaboradorPJ.objects.prefetch_related('historico').all():
        cpf_pj = chave_cpf(pj.cpf)
        if not cpf_pj or atuais.get(cpf_pj):
            continue
        if not pj_ativo_na_competencia(pj, ano, mes):
            continue
        salario, cargo, filial = salario_e_overrides_para_competencia(pj, ano, mes)
        cargo_norm = str(cargo).strip().upper() if cargo else ''
        atuais[cpf_pj] = {
            'cpf': cpf_pj,
            'nome': pj.nome,
            'filial': filial or '',
            'funcao': cargo_norm,
            'situacao': SITUACAO_PJ,
            'salario': salario,
            'dataAdmissao': _fmt_data(pj.data_admissao),
            'categoria': definir_categoria_colaborador(cargo_norm) or '',
            'origem': 'pj',
        }
        pjs_injetados.append({
            'cpf': cpf_pj,
            'nome': pj.nome,
            'filial': filial or '',
            'funcao': cargo_norm,
        })

    cpfs_desconsiderados = {
        chave_cpf(cpf) for cpf in Colaborador.objects.filter(desconsiderado=True).values_list('cpf', flat=True)
    }
    atuais_visiveis = {
        cpf: row for cpf, row in atuais.items() if cpf not in cpfs_desconsiderados
    }

    mes_ant, ano_ant = _competencia_anterior(mes, ano)
    lote_anterior = LoteMovimentacaoRH.objects.filter(mes=mes_ant, ano=ano_ant).first()
    anteriores = {}
    if lote_anterior:
        for colab in lote_anterior.colaboradores.all():
            chave = chave_cpf(colab.cpf)
            if chave and chave not in cpfs_desconsiderados:
                anteriores[chave] = colab

    cpfs_atuais = set(atuais_visiveis)
    cpfs_anteriores = set(anteriores)
    novos = sorted(
        [atuais_visiveis[cpf] for cpf in (cpfs_atuais - cpfs_anteriores)],
        key=lambda row: (row['nome'] or '').upper(),
    )
    desligados = []
    for cpf in sorted(cpfs_anteriores - cpfs_atuais, key=lambda c: (anteriores[c].nome or '').upper()):
        ant = anteriores[cpf]
        desligados.append({
            'cpf': chave_cpf(ant.cpf) or ant.cpf,
            'nome': ant.nome,
            'filial': ant.filial or '',
            'funcao': ant.funcao or '',
            'dataAdmissao': _fmt_data(ant.data_admissao),
            'salario': ant.salario,
            'categoria': ant.categoria or '',
        })

    lote_base = (
        LoteMovimentacaoRH.objects.filter(Q(ano__lt=ano) | Q(ano=ano, mes__lt=mes))
        .order_by('-ano', '-mes')
        .first()
    )
    base_alteracoes = {}
    if lote_base:
        base_alteracoes = {chave_cpf(c.cpf): c for c in lote_base.colaboradores.all()}

    alteracoes = []
    for item in linhas:
        cpf = item['cpf']
        if cpf in cpfs_desconsiderados or cpf not in base_alteracoes:
            continue
        ant = base_alteracoes[cpf]
        if float(item['salario']) != float(ant.salario or 0):
            alteracoes.append({
                'cpf': cpf,
                'nome': item['nome'],
                'tipo': 'salario',
                'tipoDisplay': 'Alteração de Salário',
                'valorAnterior': format_salario_br(ant.salario),
                'valorAtual': format_salario_br(item['salario']),
                'justificativa': 'Atualização de dissídio ou mérito',
            })
        cargo_ant = str(ant.funcao or '').strip().upper()
        cargo_novo = (item['cargo'] or '').upper()
        if cargo_ant and cargo_novo and cargo_ant != cargo_novo:
            alteracoes.append({
                'cpf': cpf,
                'nome': item['nome'],
                'tipo': 'cargo',
                'tipoDisplay': 'Alteração de Cargo',
                'valorAnterior': ant.funcao,
                'valorAtual': item['cargo'],
                'justificativa': 'Alteração de Cargo/Promoção',
            })

    cpfs_planilha = {item['cpf'] for item in linhas}
    for pj in ColaboradorPJ.objects.prefetch_related('historico').all():
        cpf_pj = chave_cpf(pj.cpf)
        if not cpf_pj or cpf_pj in cpfs_planilha or cpf_pj in cpfs_desconsiderados:
            continue
        if not pj_ativo_na_competencia(pj, ano, mes):
            continue
        if not pj_ativo_na_competencia(pj, ano_ant, mes_ant):
            continue
        salario_atual, _, _ = salario_e_overrides_para_competencia(pj, ano, mes)
        salario_ant, _, _ = salario_e_overrides_para_competencia(pj, ano_ant, mes_ant)
        if Decimal(salario_atual or 0) == Decimal(salario_ant or 0):
            continue
        alteracoes.append({
            'cpf': cpf_pj,
            'nome': pj.nome,
            'tipo': 'salario',
            'tipoDisplay': 'Alteração de Salário',
            'valorAnterior': format_salario_br(salario_ant),
            'valorAtual': format_salario_br(salario_atual),
            'justificativa': 'Alteração salarial PJ',
        })

    alteracoes.sort(key=lambda row: (row['nome'] or '').upper())

    lote_existente = LoteMovimentacaoRH.objects.filter(mes=mes, ano=ano).first()
    return {
        'aba': aba,
        'mes': mes,
        'ano': ano,
        'substituiLoteExistente': bool(lote_existente),
        'loteAnterior': (
            {'mes': lote_anterior.mes, 'ano': lote_anterior.ano}
            if lote_anterior else None
        ),
        'totais': {
            'planilha': len(linhas),
            'ativos': len(atuais_visiveis),
            'novos': len(novos),
            'desligados': len(desligados),
            'alteracoes': len(alteracoes),
            'pjs': len(pjs_injetados),
        },
        'novos': novos,
        'desligados': desligados,
        'alteracoes': alteracoes,
        'pjsInjetados': pjs_injetados,
    }


def import_movimentacao_lote_completo(file_bytes: bytes, user) -> dict:
    """Processa a importação de uma planilha com múltiplos períodos."""
    workbook = openpyxl.load_workbook(BytesIO(file_bytes), read_only=True, data_only=True)
    ws = workbook.active
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        raise ValueError("A planilha de lote está vazia.")
        
    headers = [str(c).strip() if c is not None else f"Col{idx}" for idx, c in enumerate(rows[0])]
    
    col_cpf = find_column_index(headers, ['c.p.f.', 'cpf', 'fis_cpf', 'identificador'])
    col_mes = find_column_index(headers, ['mes', 'mês', 'mes_referencia'])
    col_ano = find_column_index(headers, ['ano', 'ano_referencia'])
    
    if col_cpf is None or col_mes is None or col_ano is None:
        raise ValueError("A planilha de lote deve conter as colunas de CPF, Mes e Ano.")
        
    col_nome = find_column_index(headers, ['nome complet', 'nome', 'nome completo', 'funcionario'])
    col_salario = find_column_index(headers, ['salario', 'salário', 'remuneracao', 'valor'])
    col_filial = find_column_index(headers, ['filial', 'unidade', 'empresa'])
    col_cargo = find_column_index(headers, ['desc. cargo', 'cargo', 'funcao', 'função'])
    col_estado = find_column_index(headers, ['estado', 'uf', 'u.f.'])
    col_admissao = find_column_index(headers, ['data admis.', 'admissão', 'data admissão'])
    col_nasc = find_column_index(headers, ['data nasc.', 'nascimento', 'data nascimento'])

    # Organizar linhas por período (ano, mes)
    periodos = {}
    for row in rows[1:]:
        if not row or all(c is None for c in row):
            continue
            
        m_val = row[col_mes]
        a_val = row[col_ano]
        if m_val is None or a_val is None:
            continue
            
        try:
            mes = int(m_val)
            ano = int(a_val)
        except (ValueError, TypeError):
            continue
        if mes < 1 or mes > 12 or ano < 2000 or ano > 2100:
            continue
            
        key = (ano, mes)
        if key not in periodos:
            periodos[key] = []
        periodos[key].append(row)
        
    # Processar cada período cronologicamente para consistência
    ordenados = sorted(periodos.keys())
    lotes_processados = 0
    registros_total = 0
    
    with transaction.atomic():
        for (ano, mes) in ordenados:
            lote, _ = LoteMovimentacaoRH.objects.update_or_create(
                mes=mes, ano=ano,
                defaults={'usuario': user}
            )
            
            # Limpar dados antigos do lote
            MovimentacaoColaborador.objects.filter(lote=lote).delete()
            InconsistenciaColaborador.objects.filter(lote=lote).delete()
            
            lote_ant = LoteMovimentacaoRH.objects.filter(
                Q(ano__lt=ano) | Q(ano=ano, mes__lt=mes)
            ).order_by('-ano', '-mes').first()
            
            colabs_ant_dict = {}
            if lote_ant:
                colabs_ant_dict = {chave_cpf(c.cpf): c for c in lote_ant.colaboradores.all()}
                
            por_cpf = {}
            for row in periodos[(ano, mes)]:
                cpf = clean_cpf(row[col_cpf])
                if not cpf:
                    continue
                por_cpf[cpf] = row
            if not por_cpf:
                raise ValueError(f'O período {mes:02d}/{ano} não contém colaboradores com CPF válido.')

            novos_objs = []
            cpfs_importados = set()

            for cpf, row in por_cpf.items():
                cpfs_importados.add(cpf)
                
                nome = str(row[col_nome] or '').strip() if col_nome is not None else ""
                salario = clean_money(row[col_salario]) if col_salario is not None else Decimal('0')
                cargo = str(row[col_cargo] or '').strip() if col_cargo is not None else ""
                filial = str(row[col_filial] or '').strip() if col_filial is not None else ""
                uf = str(row[col_estado] or '').strip() if col_estado is not None else ""
                dt_adm = parse_date(row[col_admissao]) if col_admissao is not None else None
                dt_nasc = parse_date(row[col_nasc]) if col_nasc is not None else None
                
                upsert_colaborador_from_import(
                    cpf=cpf,
                    defaults={
                        'matricula': cpf[:8],
                        'nome_completo': nome,
                        'filial': filial,
                        'cargo': cargo,
                        'situacao': 'SITUACAO NORMAL',
                        'data_admissao': dt_adm,
                        'data_nascimento': dt_nasc,
                        'categoria': definir_categoria_colaborador(cargo),
                    },
                    salario=salario,
                )

                # MovimentacaoColaborador
                mov = MovimentacaoColaborador(
                    lote=lote,
                    filial=filial,
                    nome=nome,
                    situacao='SITUACAO NORMAL',
                    uf_estado=uf,
                    funcao=cargo,
                    data_admissao=dt_adm,
                    data_nascimento=dt_nasc,
                    cpf=cpf,
                    salario=salario,
                    categoria=definir_categoria_colaborador(cargo)
                )
                novos_objs.append(mov)
                
                # Inconsistências
                if cpf in colabs_ant_dict:
                    ant = colabs_ant_dict[cpf]
                    # Salário
                    if float(salario) != float(ant.salario or 0):
                        InconsistenciaColaborador.objects.create(
                            lote=lote,
                            cpf=cpf,
                            nome=nome,
                            tipo='salario',
                            valor_anterior=f"R$ {ant.salario:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.'),
                            valor_atual=f"R$ {salario:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.'),
                            justificativa="Ajuste salarial de lote"
                        )
                    # Cargo
                    cargo_ant = str(ant.funcao or "").strip().upper()
                    cargo_novo = cargo.upper()
                    if cargo_ant and cargo_novo and cargo_ant != cargo_novo:
                        InconsistenciaColaborador.objects.create(
                            lote=lote,
                            cpf=cpf,
                            nome=nome,
                            tipo='cargo',
                            valor_anterior=ant.funcao,
                            valor_atual=cargo,
                            justificativa="Alteração de Cargo de lote"
                        )
                        
            if novos_objs:
                MovimentacaoColaborador.objects.bulk_create(novos_objs)

            ultimo_dia = calendar.monthrange(ano, mes)[1]
            marcar_ausentes_do_lote_como_inativos(
                cpfs_presentes=cpfs_importados | set(
                    MovimentacaoColaborador.objects.filter(lote=lote).values_list('cpf', flat=True)
                ),
                cpfs_anteriores=set(colabs_ant_dict.keys()),
                data_ref=date(ano, mes, ultimo_dia),
            )

            lotes_processados += 1
            registros_total += len(novos_objs)

    pj_sync = sync_todos_pjs()
    backfill_ativo_do_ultimo_lote()
    pjs_total = MovimentacaoColaborador.objects.filter(situacao__icontains='PJ').count()
    registros_total += pjs_total

    return {
        'success': True,
        'lotes_count': lotes_processados,
        'records_count': registros_total,
        'pj_sync': pj_sync,
    }


def importar_historico_salarial_completo(file_bytes: bytes, user) -> dict:
    """Importa histórico de alterações salariais a partir de planilha personalizada."""
    workbook = openpyxl.load_workbook(BytesIO(file_bytes), read_only=True, data_only=True)
    
    # Geralmente os históricos estão na segunda aba, se houver
    aba_idx = 1 if len(workbook.sheetnames) > 1 else 0
    ws = workbook[workbook.sheetnames[aba_idx]]
    rows = list(ws.iter_rows(values_only=True))
    
    records = []
    
    for row in rows:
        if not row or all(c is None for c in row):
            continue
            
        matricula = str(row[0]).strip().split('.')[0] if row[0] is not None else ""
        if not matricula.isdigit():
            continue
            
        try:
            nome = str(row[1] or '').strip()
            dt_val = row[2]
            dt = parse_date(dt_val)
            tipo_alteracao = str(row[3] or '').strip()
            valor = clean_money(row[6])
            
            if dt and valor > 0:
                records.append({
                    'matricula': matricula,
                    'nome': nome,
                    'data': dt,
                    'tipo': tipo_alteracao,
                    'valor': valor
                })
        except:
            continue
            
    if not records:
        raise ValueError("Nenhum registro válido de histórico salarial encontrado. Verifique se os dados estão na segunda aba.")
        
    # Ordenar por matricula e data
    records.sort(key=lambda x: (x['matricula'], x['data']))
    
    count_created = 0
    last_salaries = {} # matricula -> valor
    
    with transaction.atomic():
        for rec in records:
            mat = rec['matricula']
            val_atual = rec['valor']
            val_ant = last_salaries.get(mat, Decimal('0'))
            
            last_salaries[mat] = val_atual
            
            # Localizar CPF
            colab = Colaborador.objects.filter(matricula=mat).first()
            if not colab:
                colab = Colaborador.objects.filter(nome_completo__icontains=rec['nome']).first()
                
            cpf = colab.cpf if colab else f"MAT-{mat}"
            
            lote, _ = LoteMovimentacaoRH.objects.get_or_create(
                mes=rec['data'].month,
                ano=rec['data'].year,
                defaults={'usuario': user}
            )
            
            v_atual_str = f"R$ {val_atual:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.')
            v_ant_str = f"R$ {val_ant:,.2f}".replace(',', 'X').replace('.', ',').replace('X', '.') if val_ant > 0 else "-"
            
            # Evitar duplicados exatos
            if not InconsistenciaColaborador.objects.filter(lote=lote, cpf=cpf, tipo='salario', valor_atual=v_atual_str).exists():
                InconsistenciaColaborador.objects.create(
                    lote=lote,
                    cpf=cpf,
                    nome=rec['nome'],
                    tipo='salario',
                    valor_anterior=v_ant_str,
                    valor_atual=v_atual_str,
                    justificativa=rec['tipo']
                )
                count_created += 1
                
    return {
        'success': True,
        'imported_count': count_created
    }
