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
const SALDO_BAR = '#3b82c4';

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const axisTitle = (text: string) => ({
  display: true,
  text,
  color: '#8b97a3',
  font: { size: 11, weight: 500 as const, family: 'inherit' },
});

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

  const saldoData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Saldo projetado',
        data: daily.map((ponto) => ponto.saldoProjetado),
        base: saldoEscala.base,
        backgroundColor: SALDO_BAR,
        borderWidth: 0,
        borderRadius: 3,
        maxBarThickness: 22,
      },
    ],
  }), [daily, labels, saldoEscala.base]);

  const saldoOptions = useMemo(() => {
    const { bottom, top, span } = saldoEscala;
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index' as const, intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          ...metaFatTooltip,
          callbacks: {
            label: (ctx: { parsed: { y: number | null } }) =>
              `Saldo projetado: ${formatCurrency(ctx.parsed.y ?? 0)}`,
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
  }, [saldoEscala]);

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
          <Bar data={saldoData} options={saldoOptions} />
        </div>
      </section>
    </div>
  );
};

export default CashflowChart;
