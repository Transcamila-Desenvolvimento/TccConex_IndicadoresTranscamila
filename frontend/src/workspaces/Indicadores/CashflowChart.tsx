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
import { DeltaBadge } from './indicadorRefCard';
import {
  META_FAT_GREEN,
  formatMetaFatAxis,
  metaFatLegend,
  metaFatScales,
  metaFatTooltip,
} from './metaFaturamentoChartStyle';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const SALDO_BAR = '#3b82c4';
const SAIDA_BAR = '#dc2626';

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const axisTitle = (text: string) => ({
  display: true,
  text,
  color: '#8b97a3',
  font: { size: 11, weight: 500 as const, family: 'inherit' },
});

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

  const saldoData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Saldo projetado',
        data: daily.map((ponto) => ponto.saldoProjetado),
        backgroundColor: daily.map((ponto) => (ponto.saldoProjetado < 0 ? SAIDA_BAR : SALDO_BAR)),
        borderWidth: 0,
        borderRadius: 3,
        maxBarThickness: 22,
      },
    ],
  }), [daily, labels]);

  const saldoVariacao = useMemo(() => {
    if (daily.length < 2) return null;
    const inicio = daily[0].saldoProjetado;
    const fim = daily[daily.length - 1].saldoProjetado;
    if (inicio === 0) return null;
    return ((fim - inicio) / Math.abs(inicio)) * 100;
  }, [daily]);

  const saldoOptions = useMemo(() => {
    const saldos = daily.map((ponto) => ponto.saldoProjetado);
    const minSaldo = saldos.length ? Math.min(...saldos) : 0;
    const maxSaldo = saldos.length ? Math.max(...saldos) : 0;
    const top = Math.max(maxSaldo * 1.12, 1);
    const bottom = minSaldo < 0 ? Math.min(minSaldo * 1.12, -1) : 0;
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
            callback: (val: string | number) => formatMetaFatAxis(val),
          },
        },
      },
    };
  }, [daily]);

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
        <h3 className="cashflow-chart-pane-title">Entradas e saídas</h3>
        <div className="cashflow-chart-pane">
          <Bar data={movementData} options={movementOptions} />
        </div>
      </section>
      <section>
        <h3 className="cashflow-chart-pane-title">Saldo projetado</h3>
        <div className="cashflow-chart-pane">
          {saldoVariacao !== null && (
            <div className="cashflow-saldo-trend" title="Variação do primeiro ao último dia do período">
              <DeltaBadge value={saldoVariacao} />
            </div>
          )}
          <Bar data={saldoData} options={saldoOptions} />
        </div>
      </section>
    </div>
  );
};

export default CashflowChart;
