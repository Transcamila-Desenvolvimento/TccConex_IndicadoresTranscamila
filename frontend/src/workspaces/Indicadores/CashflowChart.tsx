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
  Filler,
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
  Filler,
);

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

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
        borderRadius: 4,
        maxBarThickness: 14,
        categoryPercentage: 0.72,
        barPercentage: 0.85,
        yAxisID: 'yMovimento',
        order: 1,
      },
      {
        type: 'bar' as const,
        label: 'Saídas',
        data: daily.map((ponto) => ponto.saidas),
        backgroundColor: '#dc2626',
        borderWidth: 0,
        borderRadius: 4,
        maxBarThickness: 14,
        categoryPercentage: 0.72,
        barPercentage: 0.85,
        yAxisID: 'yMovimento',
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
      (max, ponto) => Math.max(max, ponto.entradas, ponto.saidas),
      0,
    );

    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index' as const, intersect: false },
      plugins: {
        legend: metaFatLegend,
        tooltip: {
          ...metaFatTooltip,
          callbacks: {
            label: (ctx: { dataset: { label?: string }; parsed: { y: number | null } }) =>
              `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y ?? 0)}`,
            footer: (items: { dataIndex: number }[]) => {
              const ponto = daily[items[0]?.dataIndex ?? -1];
              if (!ponto) return '';
              const resultado = ponto.entradas - ponto.saidas;
              const sinal = resultado > 0 ? 'entrou' : resultado < 0 ? 'saiu' : 'empatou';
              return `No dia ${sinal} ${formatCurrency(Math.abs(resultado))}`;
            },
          },
          footerColor: '#5c6770',
        },
      },
      scales: {
        x: {
          ...metaFatScales.x,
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
        },
        yMovimento: {
          ...metaFatScales.y,
          position: 'right' as const,
          beginAtZero: true,
          suggestedMax: Math.max(peak * 1.25, 1),
          grid: { drawOnChartArea: false },
          title: axisTitle('No dia'),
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
