import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { MetaFaturamentoSerieMensal } from '../../types/domain';
import {
  META_FAT_GREEN,
  META_FAT_GREEN_FILL,
  META_FAT_META,
  META_FAT_MUTED,
  metaFatLegend,
  metaFatScales,
  metaFatTooltip,
} from './metaFaturamentoChartStyle';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface MetaFaturamentoAcumuladoChartProps {
  series: MetaFaturamentoSerieMensal[];
  ano?: number;
}

const MetaFaturamentoAcumuladoChart: React.FC<MetaFaturamentoAcumuladoChartProps> = ({
  series,
  ano,
}) => {
  const anoRef = ano ?? series[0]?.ano ?? new Date().getFullYear();
  const anoAnterior = anoRef - 1;

  const chartData = useMemo(() => ({
    labels: series.map((p) => p.label),
    datasets: [
      {
        label: `Realizado ${anoRef}`,
        data: series.map((p) => p.realizadoAcumulado),
        borderColor: META_FAT_GREEN,
        backgroundColor: META_FAT_GREEN_FILL,
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: META_FAT_GREEN,
        pointBorderWidth: 0,
        tension: 0.35,
        fill: true,
      },
      {
        label: `Realizado ${anoAnterior}`,
        data: series.map((p) => p.realizadoAnoAnteriorAcumulado),
        borderColor: META_FAT_MUTED,
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointBackgroundColor: META_FAT_MUTED,
        tension: 0.35,
        fill: false,
      },
      {
        label: 'Meta acumulada',
        data: series.map((p) => p.metaAcumulada),
        borderColor: META_FAT_META,
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 0,
        tension: 0.2,
        fill: false,
      },
    ],
  }), [series, anoRef, anoAnterior]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: metaFatLegend,
      tooltip: metaFatTooltip,
    },
    scales: metaFatScales,
  }), []);

  if (!series.length) {
    return <div className="cashflow-chart-empty">Sem dados acumulados no período.</div>;
  }

  return (
    <div className="cashflow-chart-wrap">
      <Line data={chartData} options={options} />
    </div>
  );
};

export default MetaFaturamentoAcumuladoChart;
