import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  BarController,
  LineController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import type { RHIndicadorPorCategoria, RHIndicadorSeriePonto } from '../../types/domain';
import {
  createDatasetValueLabelsPlugin,
  isBarDataset,
  isLineDataset,
} from './rhChartLabelPlugin';
import { metaFatBar, metaFatLegend, metaFatScales, metaFatTooltip } from './metaFaturamentoChartStyle';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  BarController,
  LineController,
  Title,
  Tooltip,
  Legend,
);

const CATEGORIA_COLORS: Record<keyof RHIndicadorPorCategoria, string> = {
  administrativo: '#3b82c4',
  operacional: '#e0a15a',
  motorista: '#009974',
  naoMapeado: '#c5d0da',
};

const CATEGORIA_LABELS: Record<keyof RHIndicadorPorCategoria, string> = {
  administrativo: 'Administrativo',
  operacional: 'Operacional',
  motorista: 'Motorista',
  naoMapeado: 'Não mapeado',
};

const CATEGORIA_CHAVES: (keyof RHIndicadorPorCategoria)[] = ['administrativo', 'operacional', 'motorista', 'naoMapeado'];

const headcountValueLabels = createDatasetValueLabelsPlugin({
  id: 'rh-headcount-value-labels',
  fontSize: 10,
  minBarHeight: 14,
  offsetY: -8,
  color: (datasetIndex, chart) => (isLineDataset(chart, datasetIndex) ? '#0f172a' : '#ffffff'),
  formatLabel: (value, datasetIndex, _dataIndex, chart) => {
    if (isLineDataset(chart, datasetIndex) || isBarDataset(chart, datasetIndex)) {
      return String(Math.round(value));
    }
    return null;
  },
});

const legendGap = {
  id: 'rh-headcount-legend-gap',
  afterInit(chart: { legend?: { fit: () => void; height: number } }) {
    const legend = chart.legend;
    if (!legend) return;
    const fit = legend.fit.bind(legend);
    legend.fit = () => {
      fit();
      legend.height += 14;
    };
  },
};

interface RHHeadcountChartProps {
  series: RHIndicadorSeriePonto[];
}

const RHHeadcountChart: React.FC<RHHeadcountChartProps> = ({ series }) => {
  const categoriasComDados = useMemo(
    () => CATEGORIA_CHAVES.filter((chave) => series.some((ponto) => ponto.porCategoria[chave].count > 0)),
    [series],
  );

  const chartData = useMemo(() => ({
    labels: series.map((ponto) => ponto.label),
    datasets: [
      ...categoriasComDados.map((chave) => ({
        type: 'bar' as const,
        label: CATEGORIA_LABELS[chave],
        data: series.map((ponto) => ponto.porCategoria[chave].count),
        backgroundColor: CATEGORIA_COLORS[chave],
        borderRadius: metaFatBar.borderRadius,
        stack: 'headcount',
        order: 2,
      })),
      {
        type: 'line' as const,
        label: 'Total',
        data: series.map((ponto) => ponto.headcount),
        borderColor: '#0f172a',
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: '#0f172a',
        tension: 0.25,
        order: 1,
      },
    ],
  }), [series, categoriasComDados]);

  const options = useMemo(() => {
    const maxHeadcount = series.reduce((max, ponto) => Math.max(max, ponto.headcount), 0);
    return {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 4 } },
      interaction: { mode: 'index' as const, intersect: false },
      plugins: {
        legend: {
          ...metaFatLegend,
          align: 'end' as const,
          labels: { ...metaFatLegend.labels, padding: 18 },
        },
        tooltip: metaFatTooltip,
      },
      scales: {
        x: { ...metaFatScales.x, stacked: true },
        y: {
          ...metaFatScales.y,
          stacked: true,
          beginAtZero: true,
          suggestedMax: maxHeadcount > 0 ? maxHeadcount * 1.22 : undefined,
          ticks: { ...metaFatScales.y.ticks, precision: 0 },
        },
      },
    };
  }, [series]);

  if (series.length === 0) {
    return <div className="cashflow-chart-empty">Sem dados no período selecionado.</div>;
  }

  return (
    <div className="cashflow-chart-wrap">
      <Chart type="bar" data={chartData} options={options} plugins={[headcountValueLabels, legendGap]} />
    </div>
  );
};

export default RHHeadcountChart;
