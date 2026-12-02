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
import type { SgqSatisfacaoSerieMensal } from '../../types/domain';
import {
  META_FAT_COMPARE,
  META_FAT_GREEN,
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

interface Props {
  serie: SgqSatisfacaoSerieMensal[];
}

const SgqEvolucaoChart: React.FC<Props> = ({ serie }) => {
  const chartData = useMemo(() => ({
    labels: serie.map((p) => p.label),
    datasets: [
      {
        type: 'bar' as const,
        label: 'Pesquisas',
        data: serie.map((p) => p.totalPesquisas),
        backgroundColor: META_FAT_COMPARE,
        borderWidth: 0,
        borderRadius: metaFatBar.borderRadius,
        maxBarThickness: 28,
        yAxisID: 'y',
        order: 2,
      },
      {
        type: 'line' as const,
        label: '% Ótimo',
        data: serie.map((p) => p.percentualOtimo),
        borderColor: META_FAT_GREEN,
        backgroundColor: 'rgba(0, 153, 116, 0.12)',
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: META_FAT_GREEN,
        tension: 0.3,
        fill: true,
        yAxisID: 'y1',
        order: 1,
      },
      {
        type: 'line' as const,
        label: 'Score médio',
        data: serie.map((p) => p.scoreMedio),
        borderColor: '#5c6770',
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: '#5c6770',
        tension: 0.3,
        yAxisID: 'y2',
        order: 0,
      },
    ],
  }), [serie]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: metaFatLegend,
      tooltip: {
        ...metaFatTooltip,
        callbacks: {
          label: (ctx: { dataset: { label?: string; yAxisID?: string }; parsed: { y: number | null } }) => {
            const v = ctx.parsed.y ?? 0;
            if (ctx.dataset.yAxisID === 'y1') return ` ${ctx.dataset.label}: ${v.toFixed(1)}%`;
            if (ctx.dataset.yAxisID === 'y2') return ` ${ctx.dataset.label}: ${v.toFixed(2)}`;
            return ` ${ctx.dataset.label}: ${v}`;
          },
        },
      },
    },
    scales: {
      x: metaFatScales.x,
      y: {
        ...metaFatScales.y,
        beginAtZero: true,
        position: 'left' as const,
        ticks: {
          ...metaFatScales.y.ticks,
          precision: 0,
          callback: (val: string | number) => String(val),
        },
        title: { display: true, text: 'Pesquisas', color: '#8b97a3', font: { size: 11, weight: 500 } },
      },
      y1: {
        beginAtZero: true,
        max: 100,
        position: 'right' as const,
        border: { display: false },
        grid: { drawOnChartArea: false },
        ticks: {
          color: META_FAT_GREEN,
          padding: 8,
          font: { size: 11, family: 'inherit' },
          callback: (value: string | number) => `${value}%`,
        },
        title: { display: true, text: '% Ótimo', color: META_FAT_GREEN, font: { size: 11, weight: 500 } },
      },
      y2: {
        display: false,
        min: 1,
        max: 4,
      },
    },
  }), []);

  if (serie.length === 0) {
    return <div className="cashflow-chart-empty">Sem dados mensais no período selecionado.</div>;
  }

  return (
    <div className="cashflow-chart-wrap">
      <Chart type="bar" data={chartData} options={options} />
    </div>
  );
};

export default SgqEvolucaoChart;
