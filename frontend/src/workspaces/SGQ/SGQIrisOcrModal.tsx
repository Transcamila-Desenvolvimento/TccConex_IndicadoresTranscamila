import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { apiService } from '../../services/apiService';
import type { SgqAvaliacao, SgqIrisLote, SgqIrisLoteItem } from '../../types/domain';
import iconeIrisOcr from '../../assets/Icone-Iris-Ocr.png';

const AVALIACAO_META: Record<SgqAvaliacao, { label: string; icon: string; badgeClass: string }> = {
  ruim: { label: 'Ruim', icon: 'bi bi-x-lg', badgeClass: 'is-ruim' },
  regular: { label: 'Regular', icon: 'bi bi-exclamation-lg', badgeClass: 'is-regular' },
  bom: { label: 'Bom', icon: 'bi bi-check-lg', badgeClass: 'is-bom' },
  otimo: { label: 'Ótimo', icon: 'bi bi-check-lg', badgeClass: 'is-otimo' },
};

function dataBr(iso: string, fallback?: string): string {
  if (fallback) return fallback;
  const [year, month, day] = (iso || '').split('-');
  if (!year || !month || !day) return iso || '—';
  return `${day}/${month}/${year}`;
}

function quando(iso: string): string {
  if (!iso) return '—';
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return iso;
  return data.toLocaleDateString('pt-BR');
}

function AvaliacaoBadge({ value }: { value: string }) {
  const meta = AVALIACAO_META[value as SgqAvaliacao];
  if (!meta) return <span>—</span>;
  return (
    <span className={`sgq-avaliacao-badge ${meta.badgeClass}`}>
      <i className={meta.icon} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function Texto({ value, wrap = false }: { value: string; wrap?: boolean }) {
  const texto = value || '—';
  return <span className={wrap ? 'sgq-iris-wrap' : 'sgq-iris-ellipsis'} title={texto}>{texto}</span>;
}

const PAGE_SIZE_OPTIONS = [10, 20, 50];

const COLUNAS: { key: keyof SgqIrisLoteItem | 'lancado'; label: string; className?: string }[] = [
  { key: 'dataEntrega', label: 'Data Entrega' },
  { key: 'cliente', label: 'Cliente', className: 'is-cliente' },
  { key: 'motorista', label: 'Motorista', className: 'is-motorista' },
  { key: 'cte', label: 'CT-e' },
  { key: 'notaFiscal', label: 'NF' },
  { key: 'prazoEntrega', label: 'Prazo' },
  { key: 'condicoesMercadoria', label: 'Mercadoria' },
  { key: 'condicoesVeiculo', label: 'Veículo' },
  { key: 'apresentacaoMotorista', label: 'Apresentação' },
  { key: 'atendimentoDispensado', label: 'Atendimento' },
  { key: 'lancado', label: 'Lançado por', className: 'is-lancado' },
];

const SGQIrisOcrModal: React.FC<{ revisao: number; onClose: () => void; onChanged: () => void }> = ({ revisao, onClose, onChanged }) => {
  const [lotes, setLotes] = useState<SgqIrisLote[]>([]);
  const [loteId, setLoteId] = useState('');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [selecionadas, setSelecionadas] = useState<string[]>([]);
  const [pagina, setPagina] = useState(1);
  const [tamanhoPagina, setTamanhoPagina] = useState(10);
  const tabelaRef = useRef<HTMLDivElement>(null);

  const carregar = async () => {
    const data = await apiService.getSgqIrisLotes();
    setLotes(data.lotes);
    setLoteId((atual) => (data.lotes.some((lote) => lote.id === atual) ? atual : (data.lotes[0]?.id || '')));
    return data;
  };

  useEffect(() => {
    carregar().catch(() => setErro('Não foi possível carregar os lotes pendentes.'));
  }, [revisao]);

  const lote = useMemo(() => lotes.find((item) => item.id === loteId) || null, [lotes, loteId]);
  const quantidade = lote?.itens.length || 0;
  const idsDoLote = lote?.itens.map((item) => item.id) || [];
  const todasMarcadas = idsDoLote.length > 0 && idsDoLote.every((id) => selecionadas.includes(id));
  const totalPaginas = Math.max(1, Math.ceil(quantidade / tamanhoPagina));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const itensDaPagina = (lote?.itens || []).slice((paginaAtual - 1) * tamanhoPagina, paginaAtual * tamanhoPagina);

  useEffect(() => {
    setSelecionadas([]);
    setPagina(1);
  }, [loteId]);

  useEffect(() => {
    if (pagina > totalPaginas) setPagina(totalPaginas);
  }, [pagina, totalPaginas]);

  const irParaPagina = (proxima: number) => {
    setPagina(Math.min(totalPaginas, Math.max(1, proxima)));
    tabelaRef.current?.scrollTo({ top: 0 });
  };

  const alternar = (id: string) => {
    setSelecionadas((atual) => (atual.includes(id) ? atual.filter((item) => item !== id) : [...atual, id]));
  };

  const decidir = async (acao: 'aprovar' | 'descartar', ids?: string[]) => {
    if (!lote || !lote.podeAprovar || ocupado) return;
    const alvo = ids ?? (selecionadas.length ? selecionadas : undefined);
    setOcupado(true);
    setErro('');
    try {
      if (acao === 'aprovar') await apiService.aprovarSgqIrisLote(lote.id, alvo);
      else await apiService.descartarSgqIrisLote(lote.id, alvo);
      const data = await carregar();
      setSelecionadas([]);
      setPagina(1);
      onChanged();
      if (!data.lotes.length) onClose();
    } catch (error: unknown) {
      const detalhe = (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setErro(detalhe || 'Não foi possível concluir esta ação.');
    } finally {
      setOcupado(false);
    }
  };

  const rotuloAprovar = selecionadas.length
    ? (selecionadas.length === 1 ? 'Aprovar selecionada' : `Aprovar ${selecionadas.length}`)
    : 'Aprovar lote';
  const rotuloDescartar = selecionadas.length
    ? (selecionadas.length === 1 ? 'Descartar selecionada' : `Descartar ${selecionadas.length}`)
    : 'Descartar lote';

  return (
    <div
      className="search-backdrop"
      style={{ display: 'flex', alignItems: 'center', padding: '24px 16px' }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="modal-card sgq-iris-modal">
        <div className="sgq-iris-titlebar">
          <img src={iconeIrisOcr} alt="IRIS OCR" />
          <div className="sgq-iris-modal-title">
            <h3>IRIS OCR - Liberação de Lotes</h3>
            <p className="sgq-iris-modal-sub">
              {quantidade === 1 ? '1 pesquisa neste lote' : `${quantidade} pesquisas neste lote`}
            </p>
          </div>
          <button type="button" className="sgq-iris-fechar" onClick={onClose}>Fechar</button>
        </div>

        <div className="sgq-iris-toolbar">
          <label>
            Lote
            <select value={loteId} onChange={(event) => setLoteId(event.target.value)}>
              {lotes.map((item) => (
                <option key={item.id} value={item.id}>{item.protocolo}</option>
              ))}
            </select>
          </label>
          <label>
            Usuário
            <input readOnly value={lote?.usuario || ''} />
          </label>
          <label>
            Inclusão
            <input readOnly value={lote ? quando(lote.inclusao) : ''} />
          </label>
          <div className="sgq-iris-toolbar-acoes">
            <button
              type="button"
              className="sgq-iris-btn sgq-iris-btn-primary"
              disabled={!lote?.podeAprovar || ocupado}
              onClick={() => decidir('aprovar')}
            >
              {rotuloAprovar}
            </button>
            <button
              type="button"
              className="sgq-iris-btn sgq-iris-btn-secondary"
              disabled={!lote?.podeAprovar || ocupado}
              onClick={() => decidir('descartar')}
            >
              {rotuloDescartar}
            </button>
          </div>
        </div>

        {lote && !lote.podeAprovar && (
          <p className="sgq-iris-aviso">
            Este lote fica visível para consulta. Somente {lote.usuario} pode aprovar ou descartar.
          </p>
        )}
        {erro && <p className="sgq-iris-erro">{erro}</p>}

        <div className="sgq-iris-table-wrap" ref={tabelaRef}>
          <table className="sgq-iris-table">
            <colgroup>
              <col style={{ width: '42px' }} />
              <col style={{ width: '104px' }} />
              <col style={{ width: '240px' }} />
              <col style={{ width: '136px' }} />
              <col style={{ width: '68px' }} />
              <col style={{ width: '68px' }} />
              <col style={{ width: '98px' }} />
              <col style={{ width: '110px' }} />
              <col style={{ width: '94px' }} />
              <col style={{ width: '118px' }} />
              <col style={{ width: '110px' }} />
              <col style={{ width: '168px' }} />
            </colgroup>
            <thead>
              <tr>
                <th className="is-check">
                  <input
                    type="checkbox"
                    checked={todasMarcadas}
                    disabled={!lote?.podeAprovar || !idsDoLote.length}
                    onChange={(event) => setSelecionadas(event.target.checked ? idsDoLote : [])}
                    aria-label="Selecionar todas as pesquisas"
                  />
                </th>
                {COLUNAS.map((coluna) => (
                  <th key={coluna.key} className={coluna.className}>{coluna.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {itensDaPagina.map((item) => (
                <Fragment key={`${lote?.id}-${item.id}`}>
                  <tr className={selecionadas.includes(item.id) ? 'is-selected' : ''}>
                    <td className="is-check">
                      <input
                        type="checkbox"
                        checked={selecionadas.includes(item.id)}
                        disabled={!lote?.podeAprovar}
                        onChange={() => alternar(item.id)}
                        aria-label={`Selecionar CT-e ${item.cte}`}
                      />
                    </td>
                    <td>{dataBr(item.dataEntrega, item.dataEntregaBr)}</td>
                    <td className="is-cliente"><Texto value={item.clienteLabel || item.cliente} wrap /></td>
                    <td className="is-motorista"><Texto value={item.motorista} /></td>
                    <td>{item.cte}</td>
                    <td>{item.notaFiscal}</td>
                    <td>{item.clienteRecusouAssinar ? <span>Não avaliou</span> : <AvaliacaoBadge value={item.prazoEntrega} />}</td>
                    <td>{item.clienteRecusouAssinar ? <span>Não avaliou</span> : <AvaliacaoBadge value={item.condicoesMercadoria} />}</td>
                    <td>{item.clienteRecusouAssinar ? <span>Não avaliou</span> : <AvaliacaoBadge value={item.condicoesVeiculo} />}</td>
                    <td>{item.clienteRecusouAssinar ? <span>Não avaliou</span> : <AvaliacaoBadge value={item.apresentacaoMotorista} />}</td>
                    <td>{item.clienteRecusouAssinar ? <span>Não avaliou</span> : <AvaliacaoBadge value={item.atendimentoDispensado} />}</td>
                    <td className="is-lancado"><Texto value={lote?.usuario || ''} wrap /></td>
                  </tr>
                  {(item.clienteRecusouAssinar || item.analise) && (
                    <tr className="sgq-iris-analise">
                      <td colSpan={12}>
                        {item.clienteRecusouAssinar ? 'Cliente se recusou a avaliar. ' : ''}
                        {item.analise ? `Análise: ${item.analise}` : ''}
                        {item.escopoTexto ? ` · ${item.escopoTexto}` : ''}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sgq-iris-pagination">
          <label>
            Itens por página
            <select
              value={tamanhoPagina}
              onChange={(event) => {
                setTamanhoPagina(Number(event.target.value));
                setPagina(1);
                tabelaRef.current?.scrollTo({ top: 0 });
              }}
            >
              {PAGE_SIZE_OPTIONS.map((opcao) => (
                <option key={opcao} value={opcao}>{opcao}</option>
              ))}
            </select>
          </label>
          <span>
            Página <strong>{paginaAtual}</strong> de <strong>{totalPaginas}</strong>
            <em>{quantidade} {quantidade === 1 ? 'pesquisa' : 'pesquisas'}</em>
          </span>
          <button type="button" className="sgq-iris-btn sgq-iris-btn-secondary" disabled={paginaAtual <= 1} onClick={() => irParaPagina(1)} aria-label="Primeira página">«</button>
          <button type="button" className="sgq-iris-btn sgq-iris-btn-secondary" disabled={paginaAtual <= 1} onClick={() => irParaPagina(paginaAtual - 1)}>Anterior</button>
          <button type="button" className="sgq-iris-btn sgq-iris-btn-secondary" disabled={paginaAtual >= totalPaginas} onClick={() => irParaPagina(paginaAtual + 1)}>Próximo</button>
          <button type="button" className="sgq-iris-btn sgq-iris-btn-secondary" disabled={paginaAtual >= totalPaginas} onClick={() => irParaPagina(totalPaginas)} aria-label="Última página">»</button>
        </div>

        <div className="sgq-iris-statusbar">
          <span>{lote?.protocolo || 'Nenhum lote pendente'}</span>
          <span>{lote?.usuario || ''}</span>
        </div>
      </div>
    </div>
  );
};

export default SGQIrisOcrModal;
