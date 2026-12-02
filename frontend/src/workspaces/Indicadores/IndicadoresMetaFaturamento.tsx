import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import QueryDataPanel from '../../components/QueryDataPanel';
import {
  INDICADORES_META_FATURAMENTO_KEY,
  useCashflowActivityVersion,
  useIndicadorMetaFaturamento,
} from '../../hooks/useIndicadores';
import MetaFaturamentoChart from './MetaFaturamentoChart';
import MetaFaturamentoAcumuladoChart from './MetaFaturamentoAcumuladoChart';
import MetaFaturamentoComparativoChart from './MetaFaturamentoComparativoChart';
import MetaFaturamentoDiarioTable from './MetaFaturamentoDiarioTable';
import { CardIcon, DeltaBadge, InfoTip } from './indicadorRefCard';
import IndicadorCardCarousel from './CardCarousel';

type MetaFatTab = 'visao-geral' | 'detalhe-diario';

const TABS: { id: MetaFatTab; label: string }[] = [
  { id: 'visao-geral', label: 'Visão Geral' },
  { id: 'detalhe-diario', label: 'Detalhe Diário' },
];

const MESES = [
  { value: '1', label: 'Janeiro' },
  { value: '2', label: 'Fevereiro' },
  { value: '3', label: 'Março' },
  { value: '4', label: 'Abril' },
  { value: '5', label: 'Maio' },
  { value: '6', label: 'Junho' },
  { value: '7', label: 'Julho' },
  { value: '8', label: 'Agosto' },
  { value: '9', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' },
];

function currentYearStr(): string {
  return String(new Date().getFullYear());
}

function currentMonthStr(): string {
  return String(new Date().getMonth() + 1);
}

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const width = 220;
  const height = 64;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const coords = values.map((value, index) => ({
    x: (index / (values.length - 1)) * width,
    y: height - 8 - ((value - min) / span) * (height - 16),
  }));
  const points = coords.map((point) => `${point.x},${point.y}`).join(' ');
  const first = coords[0];
  const last = coords[coords.length - 1];
  return (
    <svg className="meta-fat-ref-spark" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={first.x} cy={first.y} r="3.2" fill="currentColor" />
      <circle cx={last.x} cy={last.y} r="3.2" fill="currentColor" />
    </svg>
  );
}

const IndicadoresMetaFaturamento: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MetaFatTab>('visao-geral');
  const [ano, setAno] = useState(currentYearStr());
  const [mes, setMes] = useState(currentMonthStr());

  const anoNum = Number(ano) || new Date().getFullYear();
  const mesNum = Number(mes) || new Date().getMonth() + 1;

  const queryParams = useMemo(() => ({
    ano: anoNum,
    mes: mesNum,
  }), [anoNum, mesNum]);

  const query = useIndicadorMetaFaturamento(queryParams);
  const { data } = query;

  // BillingRecord vive no Financeiro — reutiliza o marcador de atividade do fluxo
  // de caixa para atualizar o indicador quando alguém lança faturamento.
  const queryClient = useQueryClient();
  const { data: activityVersion } = useCashflowActivityVersion();
  const lastActivityVersionRef = useRef<number | null>(null);
  useEffect(() => {
    if (activityVersion === undefined) return;
    if (lastActivityVersionRef.current === null) {
      lastActivityVersionRef.current = activityVersion;
      return;
    }
    if (activityVersion !== lastActivityVersionRef.current) {
      lastActivityVersionRef.current = activityVersion;
      queryClient.invalidateQueries({ queryKey: INDICADORES_META_FATURAMENTO_KEY });
    }
  }, [activityVersion, queryClient]);

  const summary = data?.summary;
  const seriesMensal = data?.seriesMensal ?? [];
  const serieDiaria = data?.serieDiaria;

  const anosDisponiveis = useMemo(() => {
    const yearNum = Number(currentYearStr());
    const anos = new Set(data?.meta.anosDisponiveis ?? []);
    anos.add(yearNum);
    anos.add(anoNum);
    return Array.from(anos).sort((a, b) => b - a);
  }, [data?.meta.anosDisponiveis, anoNum]);

  const handleResetFilters = () => {
    setAno(currentYearStr());
    setMes(currentMonthStr());
  };

  const nomeMes = data?.meta.nomeMesReferencia
    ?? MESES.find((m) => m.value === mes)?.label
    ?? '';
  const periodoLabel = `${nomeMes} / ${ano}`;

  return (
    <div className="cashflow-page">
      <header className="view-header cashflow-header">
        <div>
          <h1>Meta de Faturamento</h1>
          <p>Realizado do Financeiro × metas mensais · {periodoLabel}</p>
        </div>
      </header>

      <div className="reports-tabs-bar">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`reports-tab-btn${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="reports-filters-bar">
        <div className="reports-filter-left">
          <div className="reports-filter-icon-label">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
            </svg>
            <span>Filtrar</span>
          </div>

          <select className="rh-period-select" value={ano} onChange={(e) => setAno(e.target.value)}>
            {anosDisponiveis.map((y) => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>

          <select className="rh-period-select" value={mes} onChange={(e) => setMes(e.target.value)}>
            {MESES.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <button type="button" className="reports-action-btn secondary cashflow-filter-reset" onClick={handleResetFilters}>
            Limpar
          </button>
        </div>
      </div>

      <QueryDataPanel
        query={query}
        variant="compact"
        fullPageLoader
        refreshVariant="overlay"
        loadingMessage="Carregando meta de faturamento..."
        refreshingMessage="Atualizando indicador..."
        errorMessage="Não foi possível carregar o indicador de meta de faturamento. Tente novamente."
      >
        {data && summary && (
          <>
            {activeTab === 'visao-geral' && (
              <>
                <IndicadorCardCarousel resetKey={`${anoNum}-${mesNum}-${seriesMensal.length}-${summary.porFilial.length}`}>
                  <article className="meta-fat-ref-card">
                    <div className="meta-fat-ref-head">
                      <CardIcon>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <rect x="3" y="6" width="18" height="13" rx="2" />
                          <path d="M3 10h18M7 15h4" />
                        </svg>
                      </CardIcon>
                      <span>Realizado do mês</span>
                      <InfoTip text="Faturamento lançado no Financeiro neste mês, comparado com a meta mensal." />
                    </div>
                    <div className="meta-fat-ref-main">
                      <strong>{formatCurrency(summary.realizadoMes)}</strong>
                      <DeltaBadge value={summary.percentualVsMetaMes} />
                    </div>
                    <div className="meta-fat-ref-foot">
                      <span>Meta do mês</span>
                      <strong>{formatCurrency(summary.metaMes)}</strong>
                    </div>
                  </article>

                  <article className="meta-fat-ref-card">
                    <div className="meta-fat-ref-head">
                      <CardIcon>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M4 16l5-5 3.5 3.5L20 7" />
                          <path d="M14 7h6v6" />
                        </svg>
                      </CardIcon>
                      <span>{summary.metaSuperadaMes ? 'Meta do mês superada em' : 'Falta para a meta do mês'}</span>
                      <InfoTip text="Diferença entre o realizado do mês e a meta. Considera os dias úteis já decorridos e a meta por dia." />
                    </div>
                    <div className="meta-fat-ref-main">
                      <strong className={summary.metaSuperadaMes ? 'is-positive' : undefined}>
                        {formatCurrency(Math.abs(summary.gapMetaMes))}
                      </strong>
                    </div>
                    <div className="meta-fat-ref-split">
                      <div>
                        <span>Dias úteis</span>
                        <strong>{summary.diasUteisDecorridos}/{summary.diasUteis}</strong>
                      </div>
                      <div>
                        <span>Meta por dia</span>
                        <strong>{formatCurrency(summary.metaDia)}</strong>
                      </div>
                    </div>
                  </article>

                  <article className="meta-fat-ref-card">
                    <div className="meta-fat-ref-head">
                      <CardIcon>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M4 19V5M4 19h16" />
                          <path d="M8 15v-3M12 15V8M16 15v-5" />
                        </svg>
                      </CardIcon>
                      <span>Realizado acumulado</span>
                      <InfoTip text="Soma do realizado de janeiro até o mês selecionado, comparada com a meta acumulada." />
                    </div>
                    <div className="meta-fat-ref-main">
                      <strong>{formatCurrency(summary.realizadoAcumulado)}</strong>
                      <DeltaBadge value={summary.percentualVsMetaAcumulada} />
                    </div>
                    <div className="meta-fat-ref-foot">
                      <span>Meta acumulada</span>
                      <strong>{formatCurrency(summary.metaAcumulada)}</strong>
                    </div>
                  </article>

                  <article className="meta-fat-ref-card">
                    <div className="meta-fat-ref-head">
                      <CardIcon>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <circle cx="12" cy="12" r="8" />
                          <path d="M12 8v4l2.5 2" />
                        </svg>
                      </CardIcon>
                      <span>{summary.gapMetaAcumulada >= 0 ? 'Acima da meta acumulada' : 'Abaixo da meta acumulada'}</span>
                      <InfoTip text="Diferença entre o realizado acumulado e a meta acumulada, e quanto isso representa da meta do ano." />
                    </div>
                    <div className="meta-fat-ref-main">
                      <strong className={summary.gapMetaAcumulada >= 0 ? 'is-positive' : undefined}>
                        {formatCurrency(Math.abs(summary.gapMetaAcumulada))}
                      </strong>
                    </div>
                    <div className="meta-fat-ref-split">
                      <div>
                        <span>Da meta anual</span>
                        <strong>{summary.percentualMetaAno.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</strong>
                      </div>
                      <div>
                        <span>Meta anual</span>
                        <strong>{formatCurrency(summary.metaAno)}</strong>
                      </div>
                    </div>
                  </article>

                  <article className="meta-fat-ref-card meta-fat-ref-card--chart">
                    <div className="meta-fat-ref-head">
                      <CardIcon>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                          <path d="M4 16c2-4 4-6 6-6s3 3 5 3 3-5 5-7" />
                        </svg>
                      </CardIcon>
                      <span>Vs ano anterior</span>
                      <InfoTip text="Variação do realizado acumulado contra o mesmo período do ano anterior. A linha mostra o realizado de cada mês." />
                    </div>
                    <Sparkline values={seriesMensal.map((item) => item.realizado)} />
                    <div className="meta-fat-ref-split">
                      <div>
                        <span>Acumulado anterior</span>
                        <strong>{formatCurrency(summary.realizadoAnoAnteriorAcumulado)}</strong>
                      </div>
                      <div>
                        <span>Variação</span>
                        <DeltaBadge value={summary.variacaoAnoAnteriorAcumulada} />
                      </div>
                    </div>
                  </article>
                  {summary.porFilial.map((bucket) => (
                    <article key={bucket.filial} className="meta-fat-ref-card">
                      <div className="meta-fat-ref-head">
                        <CardIcon>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M4 20V8l8-4 8 4v12" />
                            <path d="M9 20v-6h6v6" />
                          </svg>
                        </CardIcon>
                        <span>{bucket.filial}</span>
                        <InfoTip text={`Participação de ${bucket.filial} no realizado do mês.`} />
                      </div>
                      <div className="meta-fat-ref-main">
                        <strong>{formatCurrency(bucket.valor)}</strong>
                      </div>
                      <div className="meta-fat-ref-foot">
                        <span>Participação no mês</span>
                        <strong>{bucket.percentual.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</strong>
                      </div>
                    </article>
                  ))}
                </IndicadorCardCarousel>

                <div className="meta-fat-chart-group">
                <div className="rh-ind-charts-grid">
                  <div className="erp-card cashflow-chart-card rh-ind-chart-card--wide">
                    <h2 className="cashflow-section-title">
                      Comparativo mensal · {anoNum} × {anoNum - 1}
                    </h2>
                    <MetaFaturamentoComparativoChart series={seriesMensal} ano={anoNum} />
                  </div>
                  <div className="erp-card cashflow-chart-card">
                    <h2 className="cashflow-section-title">Realizado × Meta mensal</h2>
                    <MetaFaturamentoChart series={seriesMensal} />
                  </div>
                  <div className="erp-card cashflow-chart-card">
                    <h2 className="cashflow-section-title">Acumulado no ano</h2>
                    <MetaFaturamentoAcumuladoChart series={seriesMensal} ano={anoNum} />
                  </div>
                </div>
                </div>
              </>
            )}

            {activeTab === 'detalhe-diario' && serieDiaria && (
              <MetaFaturamentoDiarioTable
                payload={serieDiaria}
                ano={anoNum}
                titulo={`Faturamento diário — ${periodoLabel}`}
              />
            )}
          </>
        )}
      </QueryDataPanel>
    </div>
  );
};

export default IndicadoresMetaFaturamento;
