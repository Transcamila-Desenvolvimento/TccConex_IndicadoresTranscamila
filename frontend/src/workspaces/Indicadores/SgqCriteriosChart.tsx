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
import type { SgqCriterioStats } from '../../types/domain';
import { metaFatLegend, metaFatScales, metaFatTooltip } from './metaFaturamentoChartStyle';

const CORES = {
  otimo: '#009974',
  bom: '#3b82c4',
  regular: '#e0a15a',
  ruim: '#dc2626',
};

ChartJS.register(CategoryScale, LinearScale, BarElement, BarController, Title, Tooltip, Legend);

interface Props {
  criterios: SgqCriterioStats[];
}

const SgqCriteriosChart: React.FC<Props> = ({ criterios }) => {
  const chartData = useMemo(() => ({
    labels: criterios.map((c) => c.label),
    datasets: [
      {
        type: 'bar' as const,
        label: 'Ótimo',
        data: criterios.map((c) => c.otimo),
        backgroundColor: CORES.otimo,
        borderWidth: 0,
        maxBarThickness: 22,
        stack: 'aval',
      },
      {
        type: 'bar' as const,
        label: 'Bom',
        data: criterios.map((c) => c.bom),
        backgroundColor: CORES.bom,
        borderWidth: 0,
        maxBarThickness: 22,
        stack: 'aval',
      },
      {
        type: 'bar' as const,
        label: 'Regular',
        data: criterios.map((c) => c.regular),
        backgroundColor: CORES.regular,
        borderWidth: 0,
        maxBarThickness: 22,
        stack: 'aval',
      },
      {
        type: 'bar' as const,
        label: 'Ruim',
        data: criterios.map((c) => c.ruim),
        backgroundColor: CORES.ruim,
        borderWidth: 0,
        borderRadius: 4,
        maxBarThickness: 22,
        stack: 'aval',
      },
    ],
  }), [criterios]);

  const options = useMemo(() => ({
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    // Em barras horizontais o eixo de categoria é Y — sem `axis: 'y'` o
    // tooltip/index usa a posição X e acaba mostrando o critério vizinho.
    interaction: { mode: 'index' as const, axis: 'y' as const, intersect: false },
    plugins: {
      legend: metaFatLegend,
      tooltip: {
        ...metaFatTooltip,
        mode: 'index' as const,
        axis: 'y' as const,
        intersect: false,
        callbacks: {
          label: (ctx: { dataset: { label?: string }; parsed: { x: number | null } }) =>
            `${ctx.dataset.label}: ${ctx.parsed.x ?? 0}`,
        },
      },
    },
    scales: {
      x: {
        ...metaFatScales.y,
        stacked: true,
        beginAtZero: true,
        ticks: {
          ...metaFatScales.y.ticks,
          precision: 0,
          callback: (val: string | number) => String(val),
        },
      },
      y: {
        ...metaFatScales.x,
        stacked: true,
        ticks: {
          ...metaFatScales.x.ticks,
          color: '#3a4149',
        },
      },
    },
  }), []);

  if (criterios.every((c) => c.otimo + c.bom + c.regular + c.ruim === 0)) {
    return <div className="cashflow-chart-empty">Sem avaliações por critério no período.</div>;
  }

  return (
    <div className="cashflow-chart-wrap">
      <Chart type="bar" data={chartData} options={options} />
    </div>
  );
};

export default SgqCriteriosChart;
