"""Regras da base viva de colaboradores (fonte da verdade do RH)."""

from __future__ import annotations

from datetime import date
from decimal import Decimal

from django.db import transaction
from django.utils import timezone

from .models import (
    Colaborador,
    EventoColaborador,
    FuncionarioQuadro,
    LoteMovimentacaoRH,
    MovimentacaoColaborador,
)
from .utils import normalizar_filial_rh


def snapshot_colaborador(colab: Colaborador) -> dict:
    return {
        'cpf': colab.cpf,
        'matricula': colab.matricula,
        'nomeCompleto': colab.nome_completo,
        'filial': colab.filial or '',
        'departamento': colab.departamento or '',
        'cargo': colab.cargo or '',
        'situacao': colab.situacao or '',
        'categoria': colab.categoria or '',
        'regime': colab.regime or 'CLT',
        'ativo': bool(colab.ativo),
        'salarioAtual': str(colab.salario_atual) if colab.salario_atual is not None else None,
        'dataAdmissao': colab.data_admissao.isoformat() if colab.data_admissao else None,
        'dataDemissao': colab.data_demissao.isoformat() if colab.data_demissao else None,
    }


def registrar_evento(
    colaborador: Colaborador,
    tipo: str,
    *,
    usuario=None,
    antes: dict | None = None,
    depois: dict | None = None,
    observacao: str = '',
) -> EventoColaborador:
    return EventoColaborador.objects.create(
        colaborador=colaborador,
        tipo=tipo,
        usuario=usuario,
        payload_antes=antes or {},
        payload_depois=depois or snapshot_colaborador(colaborador),
        observacao=observacao or '',
        data_evento=timezone.now(),
    )


@transaction.atomic
def criar_colaborador(dados: dict, *, usuario=None) -> Colaborador:
    colab = Colaborador.objects.create(**dados)
    registrar_evento(
        colab,
        EventoColaborador.TIPO_ADMISSAO,
        usuario=usuario,
        depois=snapshot_colaborador(colab),
    )
    return colab


@transaction.atomic
def atualizar_colaborador(colab: Colaborador, dados: dict, *, usuario=None) -> Colaborador:
    antes = snapshot_colaborador(colab)
    for campo, valor in dados.items():
        setattr(colab, campo, valor)
    colab.save()
    depois = snapshot_colaborador(colab)
    if antes != depois:
        tipo = EventoColaborador.TIPO_ALTERACAO
        if antes.get('ativo') and not depois.get('ativo'):
            tipo = EventoColaborador.TIPO_INATIVACAO
        elif (not antes.get('ativo')) and depois.get('ativo'):
            tipo = EventoColaborador.TIPO_REATIVACAO
        registrar_evento(colab, tipo, usuario=usuario, antes=antes, depois=depois)
    return colab


@transaction.atomic
def inativar_colaborador(
    colab: Colaborador,
    *,
    usuario=None,
    data_demissao: date | None = None,
    preencher_demissao_se_vazia: bool = False,
) -> Colaborador:
    antes = snapshot_colaborador(colab)
    colab.ativo = False
    if data_demissao is not None:
        colab.data_demissao = data_demissao
    elif preencher_demissao_se_vazia and not colab.data_demissao:
        colab.data_demissao = timezone.localdate()
    colab.save(update_fields=['ativo', 'data_demissao', 'data_atualizacao'])
    registrar_evento(
        colab,
        EventoColaborador.TIPO_INATIVACAO,
        usuario=usuario,
        antes=antes,
        depois=snapshot_colaborador(colab),
    )
    return colab


@transaction.atomic
def reativar_colaborador(
    colab: Colaborador,
    *,
    usuario=None,
    limpar_demissao: bool = False,
) -> Colaborador:
    antes = snapshot_colaborador(colab)
    colab.ativo = True
    if limpar_demissao:
        colab.data_demissao = None
    colab.save(update_fields=['ativo', 'data_demissao', 'data_atualizacao'])
    registrar_evento(
        colab,
        EventoColaborador.TIPO_REATIVACAO,
        usuario=usuario,
        antes=antes,
        depois=snapshot_colaborador(colab),
    )
    return colab


def upsert_colaborador_from_import(
    *,
    cpf: str,
    defaults: dict,
    salario: Decimal | None = None,
) -> Colaborador:
    """Upsert usado pelo import Excel: marca ativo e espelha salário."""
    payload = dict(defaults)
    if 'filial' in payload:
        payload['filial'] = normalizar_filial_rh(payload.get('filial')) or (payload.get('filial') or '')
    payload['ativo'] = True
    if salario is not None:
        payload['salario_atual'] = salario
    colab, created = Colaborador.objects.update_or_create(cpf=cpf, defaults=payload)
    if created:
        registrar_evento(colab, EventoColaborador.TIPO_ADMISSAO, depois=snapshot_colaborador(colab))
    return colab


def marcar_ausentes_do_lote_como_inativos(
    *,
    cpfs_presentes: set[str],
    data_ref: date,
    cpfs_anteriores: set[str] | None = None,
) -> int:
    """Inativa na base viva quem está ativo e não está no lote importado.

    `cpfs_anteriores` é ignorado (compatibilidade de assinatura): a regra é
    ativo = somente quem está no lote atual, não só quem sumiu vs o mês anterior.
    """
    del cpfs_anteriores  # legado: comparação só com lote anterior era insuficiente
    qs = Colaborador.objects.filter(ativo=True).exclude(cpf__in=cpfs_presentes)
    count = 0
    for colab in qs:
        inativar_colaborador(
            colab,
            data_demissao=colab.data_demissao or data_ref,
            preencher_demissao_se_vazia=True,
        )
        count += 1
    return count


@transaction.atomic
def migrar_quadro_para_colaborador() -> dict:
    """Merge FuncionarioQuadro → Colaborador por CPF (idempotente).

    Não copia `ativo` do quadro antigo: a flag viva vem só do último lote
    (`backfill_ativo_do_ultimo_lote`).
    """
    criados = 0
    atualizados = 0
    for fq in FuncionarioQuadro.objects.all().iterator():
        cpf = ''.join(ch for ch in (fq.cpf or '') if ch.isdigit())
        if len(cpf) != 11:
            continue
        existentes = Colaborador.objects.filter(cpf=cpf)
        if existentes.exists():
            colab = existentes.get()
            changed = False
            if fq.nome and (not colab.nome_completo or colab.nome_completo == colab.cpf):
                colab.nome_completo = fq.nome
                changed = True
            if fq.filial and not colab.filial:
                colab.filial = fq.filial
                changed = True
            if fq.cargo and not colab.cargo:
                colab.cargo = fq.cargo
                changed = True
            if fq.departamento and not colab.departamento:
                colab.departamento = fq.departamento
                changed = True
            if fq.data_admissao and not colab.data_admissao:
                colab.data_admissao = fq.data_admissao
                changed = True
            if fq.data_demissao and not colab.data_demissao:
                colab.data_demissao = fq.data_demissao
                changed = True
            if not colab.matricula:
                colab.matricula = cpf[:8]
                changed = True
            if changed:
                colab.save()
                atualizados += 1
        else:
            Colaborador.objects.create(
                cpf=cpf,
                matricula=cpf[:8],
                nome_completo=fq.nome or cpf,
                filial=fq.filial or '',
                cargo=fq.cargo or '',
                departamento=fq.departamento or '',
                data_admissao=fq.data_admissao,
                data_demissao=fq.data_demissao,
                ativo=False,
                situacao='Inativo',
            )
            criados += 1
    # Quadro legado deixa de carregar ativos em produção; a UI lê Colaborador.
    FuncionarioQuadro.objects.filter(ativo=True).update(ativo=False)
    return {'criados': criados, 'atualizados': atualizados}


def normalizar_filiais_colaboradores() -> int:
    """Regrava filiais brutas do Excel para os nomes canônicos do quadro."""
    atualizados = 0
    for colab in Colaborador.objects.exclude(filial='').iterator():
        nova = normalizar_filial_rh(colab.filial)
        if nova and nova != colab.filial:
            Colaborador.objects.filter(pk=colab.pk).update(filial=nova)
            atualizados += 1
    return atualizados


@transaction.atomic
def backfill_ativo_do_ultimo_lote() -> dict:
    """Zera todos os ativos e reativa somente CPFs do lote mais recente."""
    filiais_norm = normalizar_filiais_colaboradores()
    limpos = Colaborador.objects.filter(ativo=True).update(ativo=False)
    FuncionarioQuadro.objects.filter(ativo=True).update(ativo=False)

    atual = LoteMovimentacaoRH.objects.order_by('-ano', '-mes').first()
    if not atual:
        return {'limpos': limpos, 'ativos': 0}

    ativos = 0
    for mov in MovimentacaoColaborador.objects.filter(lote=atual).iterator():
        filial = normalizar_filial_rh(mov.filial) or (mov.filial or '')
        colab, _ = Colaborador.objects.get_or_create(
            cpf=mov.cpf,
            defaults={
                'matricula': (mov.cpf or '')[:8],
                'nome_completo': mov.nome,
                'filial': filial,
                'cargo': mov.funcao or '',
                'situacao': mov.situacao or '',
                'data_admissao': mov.data_admissao,
                'data_nascimento': mov.data_nascimento,
                'categoria': mov.categoria,
                'ativo': True,
                'salario_atual': mov.salario,
            },
        )
        updates = {
            'ativo': True,
            'nome_completo': mov.nome or colab.nome_completo,
            'filial': filial or colab.filial,
            'cargo': mov.funcao or colab.cargo,
            'situacao': mov.situacao or colab.situacao,
            'categoria': mov.categoria or colab.categoria,
            'salario_atual': mov.salario if mov.salario is not None else colab.salario_atual,
            'data_demissao': None,
        }
        if mov.data_admissao and not colab.data_admissao:
            updates['data_admissao'] = mov.data_admissao
        Colaborador.objects.filter(pk=colab.pk).update(**updates)
        ativos += 1

    return {'limpos': limpos, 'ativos': ativos, 'filiaisNormalizadas': filiais_norm}
