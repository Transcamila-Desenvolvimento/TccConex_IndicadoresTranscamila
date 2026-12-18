"""Fecha competência mensal gerando snapshot a partir da base viva (Colaborador)."""

from __future__ import annotations

from django.db import transaction
from django.utils import timezone

from .models import (
    Colaborador,
    InconsistenciaColaborador,
    LoteMovimentacaoRH,
    MovimentacaoColaborador,
)
from .utils import chave_cpf, definir_categoria_colaborador


@transaction.atomic
def fechar_mes(mes: int, ano: int, *, usuario=None, sobrescrever: bool = True) -> dict:
    """Gera/atualiza o lote da competência com colaboradores ativos (+ inativos do mês via demissão)."""
    if mes < 1 or mes > 12:
        raise ValueError('Mês inválido.')
    if ano < 2000 or ano > 2100:
        raise ValueError('Ano inválido.')

    lote, created = LoteMovimentacaoRH.objects.get_or_create(
        mes=mes,
        ano=ano,
        defaults={'usuario': usuario, 'data_importacao': timezone.now()},
    )
    if not created:
        if not sobrescrever and lote.colaboradores.exists():
            raise ValueError(f'Já existe lote fechado para {mes:02d}/{ano}.')
        lote.usuario = usuario or lote.usuario
        lote.data_importacao = timezone.now()
        lote.save(update_fields=['usuario', 'data_importacao'])
        MovimentacaoColaborador.objects.filter(lote=lote).delete()
        InconsistenciaColaborador.objects.filter(lote=lote).delete()

    # Base do snapshot: ativos agora + quem foi desligado nesta competência
    vivos = Colaborador.objects.filter(ativo=True, desconsiderado=False)
    desligados_mes = Colaborador.objects.filter(
        ativo=False,
        desconsiderado=False,
        data_demissao__year=ano,
        data_demissao__month=mes,
    )
    # Snapshot mensal deve refletir quem estava ativo no fechamento —
    # desligados do mês entram só no diff vs lote anterior (ausentes).
    # Incluímos apenas ativos (como o Excel mensal).
    qs = vivos.order_by('nome_completo')

    lote_ant = (
        LoteMovimentacaoRH.objects.filter(ano=ano, mes__lt=mes).order_by('-mes').first()
        if mes > 1
        else LoteMovimentacaoRH.objects.filter(ano=ano - 1).order_by('-mes').first()
    )
    if lote_ant is None:
        lote_ant = (
            LoteMovimentacaoRH.objects.exclude(pk=lote.pk)
            .filter(ano__lt=ano)
            .order_by('-ano', '-mes')
            .first()
        )
    ant_por_cpf = {}
    if lote_ant:
        ant_por_cpf = {chave_cpf(c.cpf): c for c in lote_ant.colaboradores.all()}

    rows = []
    inconsistencias = []
    for colab in qs.iterator():
        salario = colab.salario_atual
        cargo = colab.cargo or ''
        categoria = colab.categoria or definir_categoria_colaborador(cargo)
        rows.append(
            MovimentacaoColaborador(
                lote=lote,
                filial=colab.filial or '',
                nome=colab.nome_completo,
                situacao=colab.situacao or 'SITUACAO NORMAL',
                funcao=cargo,
                data_admissao=colab.data_admissao,
                data_nascimento=colab.data_nascimento,
                cpf=colab.cpf,
                salario=salario,
                categoria=categoria,
            )
        )
        ant = ant_por_cpf.get(chave_cpf(colab.cpf))
        if ant and salario is not None and ant.salario is not None and float(salario) != float(ant.salario):
            inconsistencias.append(
                InconsistenciaColaborador(
                    lote=lote,
                    cpf=colab.cpf,
                    nome=colab.nome_completo,
                    tipo='salario',
                    valor_anterior=str(ant.salario),
                    valor_atual=str(salario),
                    justificativa='Fechamento mensal — alteração salarial',
                )
            )
        if ant:
            cargo_ant = str(ant.funcao or '').strip().upper()
            cargo_novo = cargo.strip().upper()
            if cargo_ant and cargo_novo and cargo_ant != cargo_novo:
                inconsistencias.append(
                    InconsistenciaColaborador(
                        lote=lote,
                        cpf=colab.cpf,
                        nome=colab.nome_completo,
                        tipo='cargo',
                        valor_anterior=ant.funcao,
                        valor_atual=cargo,
                        justificativa='Fechamento mensal — alteração de cargo',
                    )
                )

    if rows:
        MovimentacaoColaborador.objects.bulk_create(rows, batch_size=500)
    if inconsistencias:
        InconsistenciaColaborador.objects.bulk_create(inconsistencias, batch_size=500)

    return {
        'success': True,
        'created': created,
        'mes': mes,
        'ano': ano,
        'loteId': str(lote.pk),
        'total': len(rows),
        'alteracoes': len(inconsistencias),
        'desligadosNoMesIgnoradosNoSnapshot': desligados_mes.count(),
    }
