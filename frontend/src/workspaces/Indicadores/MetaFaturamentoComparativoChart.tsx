import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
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

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface MetaFaturamentoComparativoChartProps {
  series: MetaFaturamentoSerieMensal[];
  ano: number;
}

const MetaFaturamentoComparativoChart: React.FC<MetaFaturamentoComparativoChartProps> = ({
  series,
  ano,
}) => {
  const anoAnterior = ano - 1;

  const chartData = useMemo(() => ({
    labels: series.map((p) => p.nomeMes.slice(0, 3)),
    datasets: [
      {
        label: String(ano),
        data: series.map((p) => p.realizado),
        backgroundColor: META_FAT_GREEN,
        ...metaFatBar,
      },
      {
        label: String(anoAnterior),
        data: series.map((p) => p.realizadoAnoAnterior),
        backgroundColor: META_FAT_COMPARE,
        ...metaFatBar,
      },
    ],
  }), [series, ano, anoAnterior]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: metaFatLegend,
      tooltip: {
        ...metaFatTooltip,
        callbacks: {
          ...metaFatTooltip.callbacks,
          afterBody: (items: { dataIndex: number }[]) => {
            const idx = items[0]?.dataIndex;
            if (idx == null) return [];
            const ponto = series[idx];
            if (!ponto || ponto.variacaoAnoAnterior == null) return [];
            const sign = ponto.variacaoAnoAnterior > 0 ? '+' : '';
            return [
              `Variação: ${sign}${ponto.variacaoAnoAnterior.toLocaleString('pt-BR', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}%`,
            ];
          },
        },
      },
    },
    scales: metaFatScales,
  }), [series]);

  if (!series.length) {
    return <div className="cashflow-chart-empty">Sem dados para comparar com o ano anterior.</div>;
  }

  return (
    <div className="cashflow-chart-wrap">
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default MetaFaturamentoComparativoChart;
