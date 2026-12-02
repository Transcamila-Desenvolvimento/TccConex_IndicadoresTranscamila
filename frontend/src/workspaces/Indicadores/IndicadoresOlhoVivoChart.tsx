import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  type TooltipItem,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { OlhoVivoIndicadorFilial } from '../../types/domain';
import { metaFatLegend, metaFatScales, metaFatTooltip } from './metaFaturamentoChartStyle';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MESES_LONGOS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

const COR_FILIAL: Record<string, string> = {
  'Ibiporã (Matriz)': '#3b82c4',
  Rondonópolis: '#e0a15a',
};
const COR_PADRAO = '#009974';

const legendaFilial = (filial: string) => filial.replace(' (Matriz)', '');
const corFilial = (filial: string) => COR_FILIAL[filial] ?? COR_PADRAO;

interface IndicadoresOlhoVivoChartProps {
  comportamentos: { key: string; label: string }[];
  filiais: OlhoVivoIndicadorFilial[];
}

const IndicadoresOlhoVivoChart: React.FC<IndicadoresOlhoVivoChartProps> = ({
  comportamentos,
  filiais,
}) => {
  const linhas = useMemo(() => comportamentos.map((item) => {
    const porFilial = filiais.map((filial) => ({
      filial: filial.filial,
      valor: filial.itens.find((linha) => linha.comportamento === item.key)?.recorrencia ?? 0,
    }));
    return {
      ...item,
      porFilial,
      total: porFilial.reduce((soma, parte) => soma + parte.valor, 0),
    };
  }).sort((a, b) => b.total - a.total || a.label.localeCompare(b.label, 'pt')), [comportamentos, filiais]);

  const total = linhas.reduce((soma, linha) => soma + linha.total, 0);
  const maior = linhas[0]?.total ?? 0;
  const meses = MESES.map((sigla, index) => ({
    sigla,
    nome: MESES_LONGOS[index],
    total: filiais.reduce((soma, filial) => {
      const mes = filial.meses[index];
      return soma + (mes?.respondido ? mes.total ?? 0 : 0);
    }, 0),
    respondido: filiais.some((filial) => filial.meses[index]?.respondido),
  }));
  const pico = meses.filter((mes) => mes.respondido).sort((a, b) => b.total - a.total)[0];

  if (total === 0) {
    return (
      <div className="erp-card cashflow-chart-card olho-vivo-ind-chart-card">
        <p className="cashflow-chart-empty">Nenhuma resposta lançada neste recorte.</p>
      </div>
    );
  }

  return (
    <div className="olho-vivo-ind-analise">
      <div className="erp-card cashflow-chart-card olho-vivo-ind-chart-card">
        <div className="olho-vivo-ind-cabecalho">
          <h2 className="cashflow-section-title">O que mais se repete</h2>
          <p>Ordenado do maior para o menor. A barra usa o líder como referência.</p>
        </div>
        {filiais.length > 1 && (
          <div className="olho-vivo-rank-legenda">
            {filiais.map((filial) => (
              <span key={filial.filial}>
                <i style={{ background: corFilial(filial.filial) }} />
                {legendaFilial(filial.filial)}
              </span>
            ))}
          </div>
        )}
        <ol className="olho-vivo-rank">
          {linhas.map((linha, index) => {
            const percentual = total ? Math.round((linha.total / total) * 100) : 0;
            return (
              <li key={linha.key}>
                <span className="olho-vivo-rank-pos">{index + 1}</span>
                <div className="olho-vivo-rank-corpo">
                  <div className="olho-vivo-rank-topo">
                    <span>{linha.label}</span>
                    <strong>{linha.total.toLocaleString('pt-BR')}</strong>
                    <em>{percentual}%</em>
                  </div>
                  <div className="olho-vivo-rank-trilho">
                    {linha.porFilial.map((parte) => (
                      <span
                        key={parte.filial}
                        style={{
                          width: maior ? `${(parte.valor / maior) * 100}%` : '0%',
                          background: corFilial(parte.filial),
                        }}
                        title={`${legendaFilial(parte.filial)}: ${parte.valor.toLocaleString('pt-BR')}`}
                      />
                    ))}
                  </div>
                  {filiais.length > 1 && (
                    <div className="olho-vivo-rank-partes">
                      {linha.porFilial.map((parte) => (
                        <span key={parte.filial}>
                          {legendaFilial(parte.filial)} {parte.valor.toLocaleString('pt-BR')}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="erp-card cashflow-chart-card olho-vivo-ind-chart-card">
        <div className="olho-vivo-ind-cabecalho">
          <h2 className="cashflow-section-title">Quando acontece</h2>
          <p>
            {pico
              ? `Pico em ${pico.nome}, com ${pico.total.toLocaleString('pt-BR')} recorrências.`
              : 'Sem meses respondidos neste recorte.'}
            {' '}Mês sem resposta não entra na coluna.
          </p>
        </div>
        <div className="olho-vivo-ind-grafico olho-vivo-ind-grafico--meses">
          <GraficoMeses filiais={filiais} />
        </div>
      </div>
    </div>
  );
};

const GraficoMeses: React.FC<{ filiais: OlhoVivoIndicadorFilial[] }> = ({ filiais }) => {
  const data = useMemo(() => ({
    labels: MESES,
    datasets: filiais.map((filial) => ({
      label: legendaFilial(filial.filial),
      data: MESES.map((_, index) => {
        const mes = filial.meses[index];
        if (!mes?.respondido) return null;
        return mes.total ?? 0;
      }),
      backgroundColor: corFilial(filial.filial),
      borderWidth: 0,
      borderRadius: 4,
      maxBarThickness: 22,
      stack: 'mes',
    })),
  }), [filiais]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: {
        ...metaFatLegend,
        display: filiais.length > 1,
      },
      tooltip: {
        ...metaFatTooltip,
        footerColor: '#5c6770',
        callbacks: {
          label: (ctx: TooltipItem<'bar'>) => {
            const valor = typeof ctx.raw === 'number' ? ctx.raw : ctx.parsed.y;
            if (valor == null) return '';
            return `${ctx.dataset.label}: ${valor.toLocaleString('pt-BR')}`;
          },
          footer: (items: TooltipItem<'bar'>[]) => {
            const soma = items.reduce((acc, item) => acc + (typeof item.raw === 'number' ? item.raw : 0), 0);
            return soma ? `Total ${soma.toLocaleString('pt-BR')}` : '';
          },
        },
      },
    },
    scales: {
      x: { ...metaFatScales.x, stacked: true },
      y: {
        ...metaFatScales.y,
        stacked: true,
        beginAtZero: true,
        ticks: {
          ...metaFatScales.y.ticks,
          precision: 0,
          callback: (val: string | number) => String(val),
        },
      },
    },
  }), [filiais.length]);

  return <Bar data={data} options={options} />;
};

export default IndicadoresOlhoVivoChart;
