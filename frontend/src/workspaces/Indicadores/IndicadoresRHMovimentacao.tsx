import React, { useMemo, useState } from 'react';
import QueryDataPanel from '../../components/QueryDataPanel';
import { useIndicadorRHMovimentacao } from '../../hooks/useIndicadores';
import type { RHIndicadorSituacaoGrupo } from '../../types/domain';
import RHPayrollChart from './RHPayrollChart';
import RHHeadcountChart from './RHHeadcountChart';
import RHAdmissoesChart from './RHAdmissoesChart';
import RHMovimentacaoExportModal from './RHMovimentacaoExportModal';
import RHMesesPicker from './RHMesesPicker';
import RHCargosPicker from './RHCargosPicker';
import RHMovimentacoesTabela from './RHMovimentacoesTabela';
import { CardIcon, DeltaBadge, InfoTip } from './indicadorRefCard';
import IndicadorCardCarousel from './CardCarousel';

const CATEGORIA_OPTIONS = [
  { value: '', label: 'Todas' },
  { value: 'ADMINISTRATIVO', label: 'Administrativo' },
  { value: 'OPERACIONAL', label: 'Operacional' },
  { value: 'MOTORISTA', label: 'Motorista' },
];

const SITUACAO_OPTIONS: { value: RHIndicadorSituacaoGrupo; label: string }[] = [
  { value: '', label: 'Todas as situações' },
  { value: 'SITUACAO_NORMAL', label: 'Situação normal' },
  { value: 'AFASTADOS', label: 'Afastados' },
  { value: 'FERIAS', label: 'Férias' },
];

function currentYearStr(): string {
  return String(new Date().getFullYear());
}

const mesIso = (ano: string, mes: number) => `${ano}-${String(mes).padStart(2, '0')}`;

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const CATEGORIA_KEYS = [
  ['administrativo', 'Administrativo'],
  ['operacional', 'Operacional'],
  ['motorista', 'Motorista'],
] as const;

const IndicadoresRHMovimentacao: React.FC = () => {
  const [ano, setAno] = useState(currentYearStr);
  const [meses, setMeses] = useState<number[]>([]);
  const [filial, setFilial] = useState('');
  const [cargos, setCargos] = useState<string[]>([]);
  const [categoria, setCategoria] = useState('');
  const [situacaoGrupo, setSituacaoGrupo] = useState<RHIndicadorSituacaoGrupo>('');
  const [exportOpen, setExportOpen] = useState(false);

  const startPeriod = mesIso(ano, 1);
  const endPeriod = mesIso(ano, 12);

  const queryParams = useMemo(() => ({
    ...(meses.length ? { meses: meses.map((mes) => mesIso(ano, mes)) } : { start: startPeriod, end: endPeriod }),
    ...(filial ? { filial } : {}),
    ...(cargos.length ? { cargos } : {}),
    ...(categoria ? { categoria } : {}),
    ...(situacaoGrupo ? { situacaoGrupo } : {}),
  }), [ano, meses, startPeriod, endPeriod, filial, cargos, categoria, situacaoGrupo]);

  const rhQuery = useIndicadorRHMovimentacao(queryParams);
  const { data } = rhQuery;

  const series = data?.series ?? [];
  const summary = data?.summary;

  const anosDisponiveis = useMemo(() => {
    const yearNum = Number(currentYearStr());
    const anos = new Set((data?.meta.lotesDisponiveis ?? []).map((lote) => lote.ano));
    anos.add(yearNum);
    return Array.from(anos).sort((a, b) => b - a);
  }, [data?.meta.lotesDisponiveis]);

  const filialUnica = data?.meta.filiaisRestritas && data.meta.filiaisDisponiveis.length === 1
    ? data.meta.filiaisDisponiveis[0]
    : null;

  const mesesComLote = useMemo(
    () => (data?.meta.lotesDisponiveis ?? []).filter((lote) => String(lote.ano) === ano).map((lote) => lote.mes),
    [data?.meta.lotesDisponiveis, ano],
  );

  const periodoLabel = (() => {
    if (meses.length && series.length) return series.map((ponto) => ponto.label).join(', ');
    const inicio = data?.meta.periodoInicio;
    const fim = data?.meta.periodoFim;
    if (!inicio || !fim) return '—';
    return inicio === fim ? inicio : `${inicio} — ${fim}`;
  })();

  const serieNota = series.length > 1
    ? `${series[0].label} — ${series[series.length - 1].label}`
    : (series[0]?.label ?? periodoLabel);
  const ultimoMesNota = series.at(-1)?.label ?? 'Último mês da série';

  const defaultExportReferencia = useMemo(() => {
    const lotes = data?.meta.lotesDisponiveis ?? [];
    if (!lotes.length) return endPeriod || startPeriod;
    const latest = [...lotes].sort((a, b) => (
      a.ano !== b.ano ? b.ano - a.ano : b.mes - a.mes
    ))[0];
    return `${latest.ano}-${String(latest.mes).padStart(2, '0')}`;
  }, [data?.meta.lotesDisponiveis, endPeriod, startPeriod]);

  const handleResetFilters = () => {
    setFilial('');
    setCargos([]);
    setCategoria('');
    setSituacaoGrupo('');
    setAno(currentYearStr());
    setMeses([]);
  };

  return (
    <div className="cashflow-page">
      <header className="view-header cashflow-header">
        <div>
          <h1>Movimentação de RH</h1>
          <p>Evolução de quantitativo e folha salarial · {periodoLabel}</p>
        </div>
      </header>

      {exportOpen && (
        <RHMovimentacaoExportModal
          lotes={data?.meta.lotesDisponiveis ?? []}
          defaultReferencia={defaultExportReferencia}
          onClose={() => setExportOpen(false)}
        />
      )}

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

          <RHMesesPicker value={meses} onChange={setMeses} disponiveis={mesesComLote} />

          {filialUnica ? (
            <select className="rh-period-select" value="" disabled title="Filial liberada para o seu usuário">
              <option value="">{filialUnica}</option>
            </select>
          ) : (
            <select className="rh-period-select" value={filial} onChange={(e) => setFilial(e.target.value)}>
              <option value="">{data?.meta.filiaisRestritas ? 'Todas as minhas filiais' : 'Todas as filiais'}</option>
              {(data?.meta.filiaisDisponiveis ?? []).map((nome) => (
                <option key={nome} value={nome}>{nome}</option>
              ))}
            </select>
          )}

          <RHCargosPicker value={cargos} onChange={setCargos} disponiveis={data?.meta.cargosDisponiveis ?? []} />

          <select className="rh-period-select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            {CATEGORIA_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.value ? opt.label : 'Todas as categorias'}</option>
            ))}
          </select>

          <select
            className="rh-period-select"
            value={situacaoGrupo}
            onChange={(e) => setSituacaoGrupo(e.target.value as RHIndicadorSituacaoGrupo)}
            title="Filtra colaboradores pela situação na folha"
          >
            {SITUACAO_OPTIONS.map((opt) => (
              <option key={opt.value || 'todas'} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <button type="button" className="reports-action-btn secondary cashflow-filter-reset" onClick={handleResetFilters}>
            Limpar
          </button>
        </div>

        <div className="reports-filter-right">
          <button
            type="button"
            className="reports-action-btn-icon rh-export-btn"
            style={{ width: 36, height: 36 }}
            onClick={() => setExportOpen(true)}
            title="Baixar planilha com dados brutos do indicador"
            aria-label="Baixar planilha com dados brutos do indicador"
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
          </button>
        </div>
      </div>

      <QueryDataPanel
        query={rhQuery}
        variant="compact"
        fullPageLoader
        refreshVariant="overlay"
        loadingMessage="Carregando movimentação de RH..."
        refreshingMessage="Atualizando indicador..."
        errorMessage="Não foi possível carregar o indicador de RH. Tente novamente."
      >
        {data && summary && (
          <>
            <IndicadorCardCarousel resetKey={`${periodoLabel}-${summary.totalColaboradores}-${summary.payrollTotal}`}>
                <article className="meta-fat-ref-card">
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="9" cy="8" r="3" />
                        <path d="M3.5 19a5.5 5.5 0 0 1 11 0M17 11v6M14 14h6" />
                      </svg>
                    </CardIcon>
                    <span>Total de colaboradores</span>
                    <InfoTip text="Quantidade de colaboradores no último mês da série e a variação percentual em relação ao início do período." />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong>{summary.totalColaboradores}</strong>
                    <DeltaBadge value={summary.variacaoHeadcountPercentual} />
                  </div>
                  <p className="meta-fat-ref-note">{serieNota}</p>
                </article>
                <article className="meta-fat-ref-card">
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="12" cy="8" r="3" />
                        <path d="M4 19a8 8 0 0 1 16 0" />
                      </svg>
                    </CardIcon>
                    <span>Ativos agora</span>
                    <InfoTip text="Headcount em tempo real da base viva de colaboradores (Colaborador.ativo), independentemente do lote mensal." />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong>{summary.ativosAgora}</strong>
                  </div>
                  <p className="meta-fat-ref-note">Base oficial RH</p>
                </article>
                <article className="meta-fat-ref-card">
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="6" width="18" height="13" rx="2" />
                        <path d="M3 10h18M7 15h4" />
                      </svg>
                    </CardIcon>
                    <span>Folha salarial total</span>
                    <InfoTip text="Soma da folha salarial no último mês da série e a variação percentual contra o início do período." />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong>{formatCurrency(summary.payrollTotal)}</strong>
                    <DeltaBadge value={summary.variacaoPayrollPercentual} />
                  </div>
                  <p className="meta-fat-ref-note">{serieNota}</p>
                </article>
                <article className="meta-fat-ref-card">
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 3v18M7 8h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8" />
                      </svg>
                    </CardIcon>
                    <span>Salário médio</span>
                    <InfoTip text="Folha salarial dividida pelo total de colaboradores no último mês da série." />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong>{formatCurrency(summary.salarioMedio)}</strong>
                  </div>
                  <p className="meta-fat-ref-note">{ultimoMesNota}</p>
                </article>
                <article className="meta-fat-ref-card">
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="12" cy="12" r="8" />
                        <path d="M12 8v4l2.5 2" />
                      </svg>
                    </CardIcon>
                    <span>Em férias</span>
                    <InfoTip text="Colaboradores com situação de férias no último mês da série." />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong>{summary.feriasAtual}</strong>
                  </div>
                  <p className="meta-fat-ref-note">{ultimoMesNota}</p>
                </article>
                <article className="meta-fat-ref-card">
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </CardIcon>
                    <span>Admitidos no período</span>
                    <InfoTip text="Soma das admissões nos meses incluídos no filtro." />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong className="is-positive">{summary.admitidosPeriodo}</strong>
                  </div>
                  <p className="meta-fat-ref-note">{serieNota}</p>
                </article>
                <article className="meta-fat-ref-card">
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M5 12h14" />
                      </svg>
                    </CardIcon>
                    <span>Desligados no período</span>
                    <InfoTip text="Soma dos desligamentos nos meses incluídos no filtro." />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong className="is-negative">{summary.desligadosPeriodo}</strong>
                  </div>
                  <p className="meta-fat-ref-note">{serieNota}</p>
                </article>
                {CATEGORIA_KEYS.map(([key, label]) => {
                  const bucket = summary.porCategoriaAtual[key];
                  return (
                    <article key={key} className="meta-fat-ref-card meta-fat-ref-card--detail">
                      <div className="meta-fat-ref-head">
                        <CardIcon>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path d="M4 20V8l8-4 8 4v12" />
                            <path d="M9 20v-6h6v6" />
                          </svg>
                        </CardIcon>
                        <span>{label}</span>
                        <InfoTip text={`Participação de ${label} no quadro e na folha do último mês da série.`} />
                      </div>
                      <div className="meta-fat-ref-main">
                        <strong>{bucket.count}</strong>
                      </div>
                      <div className="meta-fat-ref-split">
                        <div>
                          <span>Folha</span>
                          <strong>{formatCurrency(bucket.payroll)}</strong>
                        </div>
                        <div>
                          <span>Do total</span>
                          <strong>{bucket.percentual.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</strong>
                        </div>
                      </div>
                      <div className="meta-fat-ref-stats">
                        <div>
                          <span>Ativos</span>
                          <strong>{bucket.ativos.count}</strong>
                        </div>
                        <div>
                          <span>Afastados</span>
                          <strong>{bucket.afastados.count}</strong>
                        </div>
                        <div>
                          <span>Férias</span>
                          <strong>{bucket.ferias.count}</strong>
                        </div>
                      </div>
                    </article>
                  );
                })}
            </IndicadorCardCarousel>

            <div className="meta-fat-chart-group">
            <div className="rh-ind-charts-grid">
              <div className="erp-card cashflow-chart-card">
                <h2 className="cashflow-section-title">Evolução da Folha Salarial</h2>
                <RHPayrollChart key={`payroll-${situacaoGrupo}-${summary.payrollTotal}`} series={series} />
              </div>
              <div className="erp-card cashflow-chart-card">
                <h2 className="cashflow-section-title">Evolução do Quantitativo por Categoria</h2>
                <RHHeadcountChart key={`headcount-${situacaoGrupo}-${summary.totalColaboradores}`} series={series} />
              </div>
              <div className="erp-card cashflow-chart-card rh-ind-chart-card--wide">
                <h2 className="cashflow-section-title">Admissões × Desligamentos</h2>
                <RHAdmissoesChart key={`adm-${situacaoGrupo}-${summary.admitidosPeriodo}-${summary.desligadosPeriodo}`} series={series} />
              </div>
              <RHMovimentacoesTabela movimentacoes={data.movimentacoes} />
            </div>
            </div>
          </>
        )}
      </QueryDataPanel>
    </div>
  );
};

export default IndicadoresRHMovimentacao;
