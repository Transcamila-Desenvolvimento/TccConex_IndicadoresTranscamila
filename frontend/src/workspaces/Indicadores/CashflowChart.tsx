import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { CashflowDailyPoint } from '../../types/domain';
import {
  META_FAT_GREEN,
  formatMetaFatAxis,
  metaFatLegend,
  metaFatScales,
  metaFatTooltip,
} from './metaFaturamentoChartStyle';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const SAIDA_BAR = '#dc2626';

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const axisTitle = (text: string) => ({
  display: true,
  text,
  color: '#8b97a3',
  font: { size: 11, weight: 500 as const, family: 'inherit' },
});

const SALDO_FLAT = '#c5d0da';

function formatVarPct(pct: number) {
  const abs = Math.abs(pct);
  const digits = abs >= 100 ? 0 : 1;
  return `${abs.toFixed(digits).replace('.', ',')}%`;
}

function saldoVariacoes(series: CashflowDailyPoint[]) {
  return series.map((ponto, index) => {
    if (index === 0) return { pct: null as number | null, up: null as boolean | null };
    const prev = series[index - 1].saldoProjetado;
    const curr = ponto.saldoProjetado;
    if (prev === 0) return { pct: null, up: curr === 0 ? null : curr > 0 };
    const pct = ((curr - prev) / Math.abs(prev)) * 100;
    if (Math.abs(curr - prev) < 0.5 || Math.abs(pct) < 0.05) return { pct: 0, up: null };
    return { pct, up: curr > prev };
  });
}

function saldoVarColor(up: boolean | null) {
  if (up === true) return META_FAT_GREEN;
  if (up === false) return SAIDA_BAR;
  return SALDO_FLAT;
}

function saldoAxis(saldos: number[]) {
  const minSaldo = saldos.length ? Math.min(...saldos) : 0;
  const maxSaldo = saldos.length ? Math.max(...saldos) : 0;
  const span = maxSaldo - minSaldo;
  if (minSaldo < 0) {
    const pad = Math.max(span * 0.12, Math.abs(minSaldo) * 0.08, 1);
    return {
      bottom: Math.min(minSaldo - pad, -1),
      top: Math.max(maxSaldo + pad, 1),
      base: 0,
      span,
    };
  }
  if (span < Math.max(Math.abs(maxSaldo) * 0.2, 1)) {
    const pad = Math.max(span * 0.45, Math.abs(maxSaldo) * 0.004, 1);
    const bottom = minSaldo - pad;
    return { bottom, top: maxSaldo + pad, base: bottom, span };
  }
  return { bottom: 0, top: Math.max(maxSaldo * 1.12, 1), base: 0, span };
}

function formatSaldoAxis(val: string | number, span: number) {
  const n = Number(val);
  if (span < 1_000_000 && Math.abs(n) >= 1_000_000) {
    return `R$ ${(n / 1_000_000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}M`;
  }
  return formatMetaFatAxis(val);
}

const dateTicks = {
  ...metaFatScales.x.ticks,
  maxRotation: 0,
  autoSkip: true,
  maxTicksLimit: 16,
};

interface CashflowChartProps {
  daily: CashflowDailyPoint[];
}

const CashflowChart: React.FC<CashflowChartProps> = ({ daily }) => {
  const labels = useMemo(() => daily.map((ponto) => ponto.date), [daily]);

  const movementData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Entradas',
        data: daily.map((ponto) => ponto.entradas),
        backgroundColor: META_FAT_GREEN,
        borderWidth: 0,
        borderRadius: 3,
        maxBarThickness: 22,
        stack: 'fluxo',
      },
      {
        label: 'Saídas',
        data: daily.map((ponto) => -Math.abs(ponto.saidas)),
        backgroundColor: SAIDA_BAR,
        borderWidth: 0,
        borderRadius: 3,
        maxBarThickness: 22,
        stack: 'fluxo',
      },
    ],
  }), [daily, labels]);

  const movementOptions = useMemo(() => {
    const peak = daily.reduce(
      (max, ponto) => Math.max(max, ponto.entradas, Math.abs(ponto.saidas)),
      0,
    );
    const bound = Math.max(peak * 1.25, 1);
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index' as const, intersect: false },
      plugins: {
        legend: metaFatLegend,
        tooltip: {
          ...metaFatTooltip,
          footerColor: '#5c6770',
          callbacks: {
            label: (ctx: { dataset: { label?: string }; parsed: { y: number | null } }) =>
              `${ctx.dataset.label}: ${formatCurrency(Math.abs(ctx.parsed.y ?? 0))}`,
            footer: (items: { dataIndex: number }[]) => {
              const ponto = daily[items[0]?.dataIndex ?? -1];
              if (!ponto) return '';
              const resultado = ponto.entradas - ponto.saidas;
              if (resultado > 0) return `No dia entrou ${formatCurrency(resultado)}`;
              if (resultado < 0) return `No dia saiu ${formatCurrency(Math.abs(resultado))}`;
              return 'No dia empatou';
            },
          },
        },
      },
      scales: {
        x: {
          ...metaFatScales.x,
          stacked: true,
          ticks: dateTicks,
        },
        y: {
          ...metaFatScales.y,
          stacked: true,
          min: -bound,
          max: bound,
          title: axisTitle('No dia'),
          grid: {
            color: (ctx: { tick: { value: number } }) => (ctx.tick.value === 0 ? '#c5ced6' : '#eef1f4'),
            lineWidth: (ctx: { tick: { value: number } }) => (ctx.tick.value === 0 ? 1.5 : 1),
          },
          ticks: {
            ...metaFatScales.y.ticks,
            callback: (val: string | number) => formatMetaFatAxis(val),
          },
        },
      },
    };
  }, [daily]);

  const saldoEscala = useMemo(
    () => saldoAxis(daily.map((ponto) => ponto.saldoProjetado)),
    [daily],
  );

  const variacoes = useMemo(() => saldoVariacoes(daily), [daily]);

  const saldoData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Saldo projetado',
        data: daily.map((ponto) => ponto.saldoProjetado),
        base: saldoEscala.base,
        backgroundColor: variacoes.map((item) => saldoVarColor(item.up)),
        borderWidth: 0,
        borderRadius: 3,
        maxBarThickness: 22,
      },
    ],
  }), [daily, labels, saldoEscala.base, variacoes]);

  const saldoLabels = useMemo(() => ({
    id: 'saldoVarLabels',
    afterDatasetsDraw(chart: {
      ctx: CanvasRenderingContext2D;
      chartArea: { top: number; left: number; right: number };
      getDatasetMeta: (index: number) => { data: Array<{ x: number; y: number }> };
    }) {
      const { ctx, chartArea } = chart;
      const bars = chart.getDatasetMeta(0).data;
      ctx.save();
      ctx.font = '500 11px sans-serif';
      const candidates = bars.flatMap((bar, index) => {
        const item = variacoes[index];
        if (!item || item.pct === null || item.up === null || Math.abs(item.pct) < 1) return [];
        const text = `${item.up ? '▲' : '▼'} ${formatVarPct(item.pct)}`;
        const half = ctx.measureText(text).width / 2 + 6;
        return [{ x: bar.x, text, up: item.up, abs: Math.abs(item.pct), left: bar.x - half, right: bar.x + half }];
      }).sort((a, b) => b.abs - a.abs);
      const placed: Array<{ left: number; right: number }> = [];
      candidates.forEach((item) => {
        if (item.left < chartArea.left || item.right > chartArea.right) return;
        if (placed.some((slot) => item.left < slot.right && item.right > slot.left)) return;
        placed.push({ left: item.left, right: item.right });
        ctx.fillStyle = saldoVarColor(item.up);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(item.text, item.x, chartArea.top - 2);
      });
      ctx.restore();
    },
  }), [variacoes]);

  const saldoOptions = useMemo(() => {
    const { bottom, top, span } = saldoEscala;
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index' as const, intersect: false },
      layout: { padding: { top: 22 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          ...metaFatTooltip,
          callbacks: {
            label: (ctx: { dataIndex: number; parsed: { y: number | null } }) => {
              const item = variacoes[ctx.dataIndex];
              const saldo = `Saldo projetado: ${formatCurrency(ctx.parsed.y ?? 0)}`;
              if (!item || item.pct === null || item.up === null || Math.abs(item.pct) < 0.05) return saldo;
              return [saldo, `${item.up ? '▲' : '▼'} ${formatVarPct(item.pct)} em relação ao dia anterior`];
            },
          },
        },
      },
      scales: {
        x: {
          ...metaFatScales.x,
          ticks: dateTicks,
        },
        y: {
          ...metaFatScales.y,
          min: bottom,
          max: top,
          title: axisTitle('Saldo'),
          grid: bottom < 0
            ? {
              color: (ctx: { tick: { value: number } }) => (ctx.tick.value === 0 ? '#c5ced6' : '#eef1f4'),
              lineWidth: (ctx: { tick: { value: number } }) => (ctx.tick.value === 0 ? 1.5 : 1),
            }
            : metaFatScales.y.grid,
          ticks: {
            ...metaFatScales.y.ticks,
            callback: (val: string | number) => formatSaldoAxis(val, span),
          },
        },
      },
    };
  }, [saldoEscala, variacoes]);

  if (daily.length === 0) {
    return (
      <div className="cashflow-chart-empty">
        Sem movimentações no período selecionado.
      </div>
    );
  }

  return (
    <div className="cashflow-chart-stack">
      <section>
        <div className="cashflow-chart-pane">
          <Bar data={movementData} options={movementOptions} />
        </div>
      </section>
      <section>
        <p className="cashflow-chart-pane-title">Saldo projetado</p>
        <div className="cashflow-chart-pane">
          <Bar data={saldoData} options={saldoOptions} plugins={[saldoLabels]} />
        </div>
      </section>
    </div>
  );
};

export default CashflowChart;
