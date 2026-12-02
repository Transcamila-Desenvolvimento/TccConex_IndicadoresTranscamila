import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import type { RHIndicadorSeriePonto } from '../../types/domain';
import { createDatasetValueLabelsPlugin } from './rhChartLabelPlugin';
import { META_FAT_GREEN, metaFatLegend, metaFatScales, metaFatTooltip } from './metaFaturamentoChartStyle';

ChartJS.register(CategoryScale, LinearScale, BarElement, BarController, Title, Tooltip, Legend);

const admissoesValueLabels = createDatasetValueLabelsPlugin({
  id: 'rh-admissoes-value-labels',
  fontSize: 10,
  minBarHeight: 8,
  barLabelPosition: 'outside',
  color: (datasetIndex) => (datasetIndex === 0 ? '#15803d' : '#b91c1c'),
  formatLabel: (value) => {
    const count = Math.round(value);
    if (count === 0) return null;
    return String(count);
  },
});

interface RHAdmissoesChartProps {
  series: RHIndicadorSeriePonto[];
}

const RHAdmissoesChart: React.FC<RHAdmissoesChartProps> = ({ series }) => {
  const chartData = useMemo(() => ({
    labels: series.map((ponto) => ponto.label),
    datasets: [
      {
        type: 'bar' as const,
        label: 'Admissões',
        data: series.map((ponto) => ponto.admitidos),
        backgroundColor: META_FAT_GREEN,
        borderWidth: 0,
        borderRadius: 4,
        maxBarThickness: 32,
        categoryPercentage: 0.7,
        barPercentage: 0.85,
      },
      {
        type: 'bar' as const,
        label: 'Desligamentos',
        data: series.map((ponto) => ponto.desligados),
        backgroundColor: '#dc2626',
        borderWidth: 0,
        borderRadius: 4,
        maxBarThickness: 32,
        categoryPercentage: 0.7,
        barPercentage: 0.85,
      },
    ],
  }), [series]);

  const options = useMemo(() => {
    const peak = series.reduce((max, ponto) => Math.max(max, ponto.admitidos, ponto.desligados), 0);
    return {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 8 } },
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
            maxTicksLimit: 12,
          },
        },
        y: {
          ...metaFatScales.y,
          beginAtZero: true,
          suggestedMax: Math.max(4, Math.ceil(peak * 1.25)),
          ticks: {
            ...metaFatScales.y.ticks,
            precision: 0,
            stepSize: peak <= 10 ? 1 : undefined,
          },
        },
      },
    };
  }, [series]);

  if (series.length === 0) {
    return <div className="cashflow-chart-empty">Sem dados no período selecionado.</div>;
  }

  return (
    <div className="cashflow-chart-wrap">
      <Chart type="bar" data={chartData} options={options} plugins={[admissoesValueLabels]} />
    </div>
  );
};

export default RHAdmissoesChart;
