import React, { useEffect, useMemo, useState } from 'react';
import QueryDataPanel from '../../components/QueryDataPanel';
import { branchesForModule } from '../../constants/filiais';
import { useIndicadorOlhoVivo } from '../../hooks/useIndicadores';
import type { OlhoVivoIndicadorFilial, OlhoVivoIndicadorMes } from '../../types/domain';
import IndicadorCardCarousel from './CardCarousel';
import IndicadoresOlhoVivoChart from './IndicadoresOlhoVivoChart';
import { CardIcon, InfoTip } from './indicadorRefCard';

const ANO_INICIAL = 2019;
const MESES_CURTOS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const formatRecorrencia = (value: number | null | undefined) =>
  value == null ? '—' : value.toLocaleString('pt-BR');

const celula = (mes: OlhoVivoIndicadorMes | undefined, comportamento: string) => {
  if (!mes?.respondido) return null;
  return mes.itens.find((item) => item.comportamento === comportamento)?.recorrencia ?? 0;
};

const IndicadoresOlhoVivo: React.FC = () => {
  const anoAtual = new Date().getFullYear();
  const anos = useMemo(
    () => Array.from({ length: anoAtual - ANO_INICIAL + 1 }, (_, index) => anoAtual - index),
    [anoAtual],
  );
  const [ano, setAno] = useState(anoAtual);
  const [filial, setFilial] = useState('');
  const filiaisFrota = branchesForModule('Frota');

  const query = useIndicadorOlhoVivo({
    ano,
    ...(filial ? { filial } : {}),
  });
  const data = query.data;
  const resumo = data?.resumo;
  const filiais = data?.filiais ?? [];
  const comportamentos = data?.comportamentos ?? [];
  const [filialGrade, setFilialGrade] = useState('');

  useEffect(() => {
    if (!filiais.some((item) => item.filial === filialGrade)) {
      setFilialGrade(filiais[0]?.filial ?? '');
    }
  }, [filiais, filialGrade]);

  return (
    <div className="cashflow-page">
      <header className="view-header cashflow-header">
        <div>
          <h1>Olho vivo na estrada</h1>
          <p>Quais comportamentos se repetem, em qual filial e em que mês.</p>
        </div>
      </header>

      <div className="reports-filters-bar">
        <div className="reports-filter-left" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            className="rh-period-select"
            value={ano}
            onChange={(event) => setAno(Number(event.target.value))}
            aria-label="Ano"
          >
            {anos.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            className="rh-period-select"
            value={filial}
            onChange={(event) => setFilial(event.target.value)}
            aria-label="Filial"
          >
            <option value="">Todas as filiais</option>
            {filiaisFrota.map((nome) => (
              <option key={nome} value={nome}>{nome}</option>
            ))}
          </select>

          <button
            type="button"
            className="reports-action-btn secondary cashflow-filter-reset"
            onClick={() => {
              setAno(anoAtual);
              setFilial('');
            }}
          >
            Limpar
          </button>
        </div>
      </div>

      <QueryDataPanel
        query={query}
        variant="compact"
        fullPageLoader
        refreshVariant="overlay"
        loadingMessage="Carregando Olho vivo na estrada..."
        refreshingMessage="Atualizando indicador..."
        errorMessage="Não foi possível carregar o indicador. Tente novamente."
      >
        {resumo && (
          <>
            <IndicadorCardCarousel resetKey={`${ano}-${filial}-${resumo.total}-${filiais.length}`}>
              <article className="meta-fat-ref-card">
                <div className="meta-fat-ref-head">
                  <CardIcon>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="8" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </CardIcon>
                  <span>Recorrências no ano</span>
                  <InfoTip text="Soma das recorrências registradas no ano, no recorte de filial selecionado." />
                </div>
                <div className="meta-fat-ref-main">
                  <strong>{resumo.total.toLocaleString('pt-BR')}</strong>
                </div>
                <p className="meta-fat-ref-note">{ano}</p>
              </article>
              {filiais.map((item) => (
                <article className="meta-fat-ref-card" key={item.filial}>
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M4 20V8l8-4 8 4v12" />
                        <path d="M9 20v-6h6v6" />
                      </svg>
                    </CardIcon>
                    <span>{item.filial}</span>
                    <InfoTip text={`Recorrências de ${item.filial} e quantos meses do ano já têm resposta.`} />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong>{item.total.toLocaleString('pt-BR')}</strong>
                  </div>
                  <p className="meta-fat-ref-note">{item.mesesRespondidos} de 12 meses</p>
                </article>
              ))}
              {resumo.comportamentoDestaque && (
                <article className="meta-fat-ref-card">
                  <div className="meta-fat-ref-head">
                    <CardIcon>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M12 3.5 14.2 9H20l-4.6 3.6 1.8 5.4L12 14.8 6.8 18l1.8-5.4L4 9h5.8z" />
                      </svg>
                    </CardIcon>
                    <span>Mais recorrente</span>
                    <InfoTip text={`Comportamento com mais recorrências no recorte: ${resumo.comportamentoDestaque.label}.`} />
                  </div>
                  <div className="meta-fat-ref-main">
                    <strong>{resumo.comportamentoDestaque.recorrencia.toLocaleString('pt-BR')}</strong>
                  </div>
                  <p className="meta-fat-ref-note olho-vivo-ref-note">{resumo.comportamentoDestaque.label}</p>
                </article>
              )}
            </IndicadorCardCarousel>

            <div className="meta-fat-chart-group">
              <IndicadoresOlhoVivoChart comportamentos={comportamentos} filiais={filiais} />

              {filiais.length > 0 && (
                <div className="erp-card cashflow-chart-card olho-vivo-ind-chart-card">
                  <div className="olho-vivo-ind-cabecalho">
                    <h2 className="cashflow-section-title">Mês a mês</h2>
                    <p>O detalhe de uma filial por vez, na mesma ordem do ranking.</p>
                  </div>
                  {filiais.length > 1 && (
                    <div className="olho-vivo-ind-abas" role="tablist" aria-label="Filial do detalhe">
                      {filiais.map((item) => (
                        <button
                          key={item.filial}
                          type="button"
                          role="tab"
                          aria-selected={item.filial === filialGrade}
                          className={item.filial === filialGrade ? 'is-active' : undefined}
                          onClick={() => setFilialGrade(item.filial)}
                        >
                          {item.filial.replace(' (Matriz)', '')}
                        </button>
                      ))}
                    </div>
                  )}
                  {filiais.filter((item) => item.filial === filialGrade).map((item) => (
                    <GradeFilial
                      key={item.filial}
                      filial={item}
                      comportamentos={comportamentos}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </QueryDataPanel>
    </div>
  );
};

const GradeFilial: React.FC<{
  filial: OlhoVivoIndicadorFilial;
  comportamentos: { key: string; label: string }[];
}> = ({ filial, comportamentos }) => {
  const meses = filial.meses;
  const linhas = [...comportamentos].sort((a, b) => {
    const totalA = filial.itens.find((item) => item.comportamento === a.key)?.recorrencia ?? 0;
    const totalB = filial.itens.find((item) => item.comportamento === b.key)?.recorrencia ?? 0;
    return totalB - totalA || a.label.localeCompare(b.label, 'pt');
  });

  return (
    <div className="olho-vivo-ind-scroll">
        <table className="olho-vivo-ind-tabela">
          <thead>
            <tr>
              <th>Comportamento</th>
              {MESES_CURTOS.map((nome) => (
                <th key={nome}>{nome}</th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((comportamento) => {
              const anual = filial.itens.find((item) => item.comportamento === comportamento.key)?.recorrencia ?? 0;
              return (
                <tr key={comportamento.key}>
                  <td>{comportamento.label}</td>
                  {meses.map((mes) => {
                    const valor = celula(mes, comportamento.key);
                    return (
                      <td key={mes.mes} className={valor == null ? 'olho-vivo-ind-vazio' : undefined}>
                        {formatRecorrencia(valor)}
                      </td>
                    );
                  })}
                  <td>{formatRecorrencia(anual)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              {meses.map((mes) => (
                <td key={mes.mes} className={mes.respondido ? undefined : 'olho-vivo-ind-vazio'}>
                  {formatRecorrencia(mes.respondido ? mes.total : null)}
                </td>
              ))}
              <td>{formatRecorrencia(filial.total)}</td>
            </tr>
          </tfoot>
        </table>
    </div>
  );
};

export default IndicadoresOlhoVivo;
