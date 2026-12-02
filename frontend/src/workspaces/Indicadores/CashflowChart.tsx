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
  metaFatBar,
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

interface CashflowChartProps {
  daily: CashflowDailyPoint[];
}

const CashflowChart: React.FC<CashflowChartProps> = ({ daily }) => {
  const chartData = useMemo(() => ({
    labels: daily.map(d => d.date),
    datasets: [
      {
        type: 'bar' as const,
        label: 'Entradas',
        data: daily.map(d => d.entradas),
        backgroundColor: META_FAT_GREEN,
        borderWidth: 0,
        borderRadius: metaFatBar.borderRadius,
        maxBarThickness: 16,
        yAxisID: 'yFlow',
        order: 2,
      },
      {
        type: 'bar' as const,
        label: 'Saídas',
        data: daily.map(d => d.saidas),
        backgroundColor: '#dc2626',
        borderWidth: 0,
        borderRadius: metaFatBar.borderRadius,
        maxBarThickness: 16,
        yAxisID: 'yFlow',
        order: 2,
      },
      {
        type: 'line' as const,
        label: 'Saldo Projetado',
        data: daily.map(d => d.saldoProjetado),
        borderColor: '#3a4149',
        backgroundColor: 'rgba(58, 65, 73, 0.08)',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: '#3a4149',
        tension: 0.3,
        fill: true,
        yAxisID: 'yBalance',
        order: 1,
      },
    ],
  }), [daily]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: metaFatLegend,
      tooltip: metaFatTooltip,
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
      yBalance: {
        ...metaFatScales.y,
        position: 'left' as const,
      },
      yFlow: {
        ...metaFatScales.y,
        position: 'right' as const,
        beginAtZero: true,
        grid: { drawOnChartArea: false },
        ticks: {
          ...metaFatScales.y.ticks,
          callback: formatMetaFatAxis,
        },
      },
    },
  }), []);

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
