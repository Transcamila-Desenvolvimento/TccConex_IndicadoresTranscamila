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
import type { SgqSatisfacaoPorFilial } from '../../types/domain';
import { metaFatBar, metaFatLegend, metaFatScales, metaFatTooltip } from './metaFaturamentoChartStyle';

const CORES = {
  otimo: '#009974',
  bom: '#3b82c4',
  regular: '#e0a15a',
  ruim: '#dc2626',
};

ChartJS.register(CategoryScale, LinearScale, BarElement, BarController, Title, Tooltip, Legend);

interface Props {
  porFilial: SgqSatisfacaoPorFilial[];
}

const SgqFiliaisChart: React.FC<Props> = ({ porFilial }) => {
  const chartData = useMemo(() => ({
    labels: porFilial.map((f) => f.filial.replace(' (Matriz)', '')),
    datasets: [
      {
        type: 'bar' as const,
        label: 'Ótimo',
        data: porFilial.map((f) => f.contagem.otimo),
        backgroundColor: CORES.otimo,
        borderWidth: 0,
        borderRadius: metaFatBar.borderRadius,
        maxBarThickness: 28,
        categoryPercentage: 0.7,
        barPercentage: 0.85,
      },
      {
        type: 'bar' as const,
        label: 'Bom',
        data: porFilial.map((f) => f.contagem.bom),
        backgroundColor: CORES.bom,
        borderWidth: 0,
        borderRadius: metaFatBar.borderRadius,
        maxBarThickness: 28,
        categoryPercentage: 0.7,
        barPercentage: 0.85,
      },
      {
        type: 'bar' as const,
        label: 'Regular',
        data: porFilial.map((f) => f.contagem.regular),
        backgroundColor: CORES.regular,
        borderWidth: 0,
        borderRadius: metaFatBar.borderRadius,
        maxBarThickness: 28,
        categoryPercentage: 0.7,
        barPercentage: 0.85,
      },
      {
        type: 'bar' as const,
        label: 'Ruim',
        data: porFilial.map((f) => f.contagem.ruim),
        backgroundColor: CORES.ruim,
        borderWidth: 0,
        borderRadius: metaFatBar.borderRadius,
        maxBarThickness: 28,
        categoryPercentage: 0.7,
        barPercentage: 0.85,
      },
    ],
  }), [porFilial]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: metaFatLegend,
      tooltip: {
        ...metaFatTooltip,
        callbacks: {
          label: (ctx: { dataset: { label?: string }; parsed: { y: number | null } }) =>
            `${ctx.dataset.label}: ${ctx.parsed.y ?? 0}`,
        },
      },
    },
    scales: {
      x: metaFatScales.x,
      y: {
        ...metaFatScales.y,
        beginAtZero: true,
        ticks: {
          ...metaFatScales.y.ticks,
          precision: 0,
          callback: (val: string | number) => String(val),
        },
      },
    },
  }), []);

  if (porFilial.every((f) => f.totalAvaliacoes === 0)) {
    return <div className="cashflow-chart-empty">Sem avaliações por filial no período.</div>;
  }

  return (
    <div className="cashflow-chart-wrap">
      <Chart type="bar" data={chartData} options={options} />
    </div>
  );
};

export default SgqFiliaisChart;
