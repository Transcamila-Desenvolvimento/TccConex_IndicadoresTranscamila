import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  BarController,
  LineController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import type { CashflowDailyPoint } from '../../types/domain';
import {
  META_FAT_GREEN,
  formatMetaFatAxis,
  metaFatLegend,
  metaFatScales,
  metaFatTooltip,
} from './metaFaturamentoChartStyle';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  BarController,
  LineController,
  Title,
  Tooltip,
  Legend,
);

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const cashflowLegend = {
  ...metaFatLegend,
  labels: {
    usePointStyle: metaFatLegend.labels.usePointStyle,
    boxWidth: metaFatLegend.labels.boxWidth,
    boxHeight: metaFatLegend.labels.boxHeight,
    padding: metaFatLegend.labels.padding,
    color: metaFatLegend.labels.color,
    font: metaFatLegend.labels.font,
  },
};

const axisTitle = (text: string) => ({
  display: true,
  text,
  color: '#8b97a3',
  font: { size: 11, weight: 500 as const, family: 'inherit' },
});

interface CashflowChartProps {
  daily: CashflowDailyPoint[];
}

const CashflowChart: React.FC<CashflowChartProps> = ({ daily }) => {
  const chartData = useMemo(() => ({
    labels: daily.map((ponto) => ponto.date),
    datasets: [
      {
        type: 'line' as const,
        label: 'Saldo projetado',
        data: daily.map((ponto) => ponto.saldoProjetado),
        borderColor: '#3a4149',
        backgroundColor: '#3a4149',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: '#3a4149',
        pointStyle: 'line' as const,
        tension: 0.25,
        yAxisID: 'ySaldo',
        order: 0,
      },
      {
        type: 'bar' as const,
        label: 'Entradas',
        data: daily.map((ponto) => ponto.entradas),
        backgroundColor: META_FAT_GREEN,
        borderWidth: 0,
        borderRadius: 3,
        maxBarThickness: 22,
        stack: 'fluxo',
        pointStyle: 'rectRounded' as const,
        yAxisID: 'y',
        order: 1,
      },
      {
        type: 'bar' as const,
        label: 'Saídas',
        data: daily.map((ponto) => -Math.abs(ponto.saidas)),
        backgroundColor: '#dc2626',
        borderWidth: 0,
        borderRadius: 3,
        maxBarThickness: 22,
        stack: 'fluxo',
        pointStyle: 'rectRounded' as const,
        yAxisID: 'y',
        order: 1,
      },
    ],
  }), [daily]);

  const options = useMemo(() => {
    const saldos = daily.map((ponto) => ponto.saldoProjetado);
    const minSaldo = saldos.length ? Math.min(...saldos) : 0;
    const maxSaldo = saldos.length ? Math.max(...saldos) : 0;
    const span = Math.max(maxSaldo - minSaldo, Math.abs(maxSaldo) * 0.08, 1);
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
        legend: cashflowLegend,
        tooltip: {
          ...metaFatTooltip,
          footerColor: '#5c6770',
          callbacks: {
            label: (ctx: { dataset: { label?: string; yAxisID?: string }; parsed: { y: number | null } }) => {
              const value = ctx.parsed.y ?? 0;
              const shown = ctx.dataset.yAxisID === 'ySaldo' ? value : Math.abs(value);
              return `${ctx.dataset.label}: ${formatCurrency(shown)}`;
            },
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
          ticks: {
            ...metaFatScales.x.ticks,
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 16,
          },
        },
        ySaldo: {
          ...metaFatScales.y,
          position: 'left' as const,
          suggestedMin: minSaldo - span * 0.35,
          suggestedMax: maxSaldo + span * 0.25,
          title: axisTitle('Saldo'),
          grid: { color: '#eef1f4', drawTicks: false },
          ticks: {
            ...metaFatScales.y.ticks,
            callback: (val: string | number) => formatMetaFatAxis(val),
          },
        },
        y: {
          ...metaFatScales.y,
          position: 'right' as const,
          stacked: true,
          min: -bound,
          max: bound,
          title: axisTitle('No dia'),
          grid: {
            color: (ctx: { tick: { value: number } }) => (ctx.tick.value === 0 ? '#c5ced6' : 'transparent'),
            lineWidth: (ctx: { tick: { value: number } }) => (ctx.tick.value === 0 ? 1.5 : 0),
          },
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
    <div className="cashflow-chart-wrap">
      <Chart type="bar" data={chartData} options={options} />
    </div>
  );
};

export default CashflowChart;
