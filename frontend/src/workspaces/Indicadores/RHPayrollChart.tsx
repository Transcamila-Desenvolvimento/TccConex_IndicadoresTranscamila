import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  type Plugin,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { RHIndicadorSeriePonto } from '../../types/domain';
import {
  createDatasetValueLabelsPlugin,
  formatPayrollAxisLabel,
  isBarDataset,
} from './rhChartLabelPlugin';
import {
  META_FAT_GREEN,
  formatMetaFatAxis,
  metaFatBar,
  metaFatScales,
  metaFatTooltip,
} from './metaFaturamentoChartStyle';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const payrollValueLabels = createDatasetValueLabelsPlugin({
  id: 'rh-payroll-value-labels',
  fontSize: 10,
  color: META_FAT_GREEN,
  barLabelPosition: 'outside',
  minBarHeight: 8,
  datasetFilter: (datasetIndex, chart) => isBarDataset(chart, datasetIndex),
  formatLabel: (value) => formatPayrollAxisLabel(value),
});

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

interface RHPayrollChartProps {
  series: RHIndicadorSeriePonto[];
}

const RHPayrollChart: React.FC<RHPayrollChartProps> = ({ series }) => {
  const chartData = useMemo(() => ({
    labels: series.map((ponto) => ponto.label),
    datasets: [
      {
        label: 'Folha Salarial',
        data: series.map((ponto) => ponto.payroll),
        backgroundColor: META_FAT_GREEN,
        borderRadius: metaFatBar.borderRadius,
        maxBarThickness: 36,
        categoryPercentage: 0.62,
        barPercentage: 0.9,
      },
    ],
  }), [series]);

  const options = useMemo(() => {
    const values = series.map((ponto) => Number(ponto.payroll) || 0);
    const maxValue = values.length ? Math.max(...values) : 0;

    return {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { left: 4, right: 8, top: 18, bottom: 2 } },
      interaction: { mode: 'index' as const, intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          ...metaFatTooltip,
          callbacks: {
            label: (ctx: { parsed: { y: number | null } }) => formatCurrency(ctx.parsed.y ?? 0),
          },
        },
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
          // Sem beginAtZero o Chart.js “corta” perto do mínimo (ex.: 310k–335k)
          // e exagera variações pequenas da folha.
          beginAtZero: true,
          suggestedMax: maxValue > 0 ? maxValue * 1.18 : undefined,
          ticks: {
            ...metaFatScales.y.ticks,
            maxTicksLimit: 6,
            callback: formatMetaFatAxis,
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
      <Bar data={chartData} options={options} plugins={[payrollValueLabels as Plugin<'bar'>]} />
    </div>
  );
};

export default RHPayrollChart;
