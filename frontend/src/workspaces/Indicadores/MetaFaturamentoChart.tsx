import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { MetaFaturamentoSerieMensal } from '../../types/domain';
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
  Title,
  Tooltip,
  Legend,
  Filler,
);

interface MetaFaturamentoChartProps {
  series: MetaFaturamentoSerieMensal[];
}

const MetaFaturamentoChart: React.FC<MetaFaturamentoChartProps> = ({ series }) => {
  const chartData = useMemo(() => ({
    labels: series.map((p) => p.label),
    datasets: [
      {
        label: 'Realizado',
        data: series.map((p) => p.realizado),
        backgroundColor: META_FAT_GREEN,
        ...metaFatBar,
      },
      {
        label: 'Meta',
        data: series.map((p) => p.meta),
        backgroundColor: META_FAT_COMPARE,
        ...metaFatBar,
      },
    ],
  }), [series]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: metaFatLegend,
      tooltip: {
        ...metaFatTooltip,
        footerMarginTop: 8,
        footerFont: { size: 12, weight: 600 as const, family: 'inherit' },
        footerColor: (ctx: { tooltipItems?: { dataIndex: number }[] }) => {
          const pct = series[ctx.tooltipItems?.[0]?.dataIndex ?? -1]?.percentualVsMeta;
          if (pct == null || pct >= 0) return '#009974';
          return '#dc2626';
        },
        callbacks: {
          ...metaFatTooltip.callbacks,
          footer: (items: { dataIndex: number }[]) => {
            const pct = series[items[0]?.dataIndex]?.percentualVsMeta;
            if (pct == null) return '';
            const acima = pct >= 0;
            const valor = Math.abs(pct).toLocaleString('pt-BR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            });
            return `${acima ? '▲' : '▼'} ${valor}% ${acima ? 'acima' : 'abaixo'} da meta`;
          },
        },
      },
    },
    scales: metaFatScales,
  }), [series]);

  if (!series.length) {
    return <div className="cashflow-chart-empty">Sem dados de faturamento no período.</div>;
  }

  return (
    <div className="cashflow-chart-wrap">
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default MetaFaturamentoChart;
