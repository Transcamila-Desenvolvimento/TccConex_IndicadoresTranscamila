import React, { useState, useMemo, useRef, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QueryDataPanel from '../../components/QueryDataPanel';
import { useAsyncQueryState } from '../../hooks/useAsyncQueryState';
import {
  useItensEstoque,
  useEntradasEstoque,
  useSaidasEstoque,
} from '../../hooks/useCompras';
import ItemsManagerModal from './modals/ItemsManagerModal';
import EntradaModal from './modals/EntradaModal';
import SaidaModal from './modals/SaidaModal';
import '../Suprimentos/controleEpis.css';

const DEFAULT_PAGE_SIZE = 20;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

const estoqueStatus = (qtdAtual: number, qtdMinima: number) => {
  if (qtdAtual === 0) return 'Esgotado';
  if (qtdAtual < qtdMinima) return 'Baixo';
  return 'Normal';
};

const STATUS_BADGE: Record<'Normal' | 'Baixo' | 'Esgotado', string> = {
  Normal: 'is-aprovada',
  Baixo: 'is-revisao-pendente',
  Esgotado: 'is-recusada',
};

function usePaginacao<T>(items: T[]) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const clampedPage = Math.min(page, totalPages);
  const paged = items.slice((clampedPage - 1) * pageSize, clampedPage * pageSize);
  return { page: clampedPage, setPage, pageSize, setPageSize, totalPages, paged, total: items.length };
}

type Paginacao = ReturnType<typeof usePaginacao>;

const BarraPaginacao: React.FC<{ id: string; paginacao: Paginacao }> = ({ id, paginacao }) => {
  const { page, setPage, pageSize, setPageSize, totalPages, total } = paginacao;
  const navBtn = (disabled: boolean): React.CSSProperties => ({
    height: '32px', fontSize: '12px', opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer',
  });
  return (
    <div className="erp-pagination-bar">
      <div className="erp-pagination-page-size">
        <label htmlFor={id}>Itens por página</label>
        <select id={id} value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}>
          {PAGE_SIZE_OPTIONS.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>
      <span style={{ fontWeight: 500, marginRight: '4px' }}>
        Página <span className="erp-pagination-current">{page}</span> de{' '}
        <span className="erp-pagination-current">{totalPages}</span>
        <span className="erp-pagination-meta">({total} registros)</span>
      </span>
      <button type="button" className="reports-action-btn secondary" title="Primeira página" aria-label="Primeira página" disabled={page <= 1} onClick={() => setPage(1)} style={{ ...navBtn(page <= 1), width: '32px', padding: 0 }}>
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M18.75 4.5l-7.5 7.5 7.5 7.5M11.25 4.5l-7.5 7.5 7.5 7.5" /></svg>
      </button>
      <button type="button" className="reports-action-btn secondary" disabled={page <= 1} onClick={() => setPage(page - 1)} style={{ ...navBtn(page <= 1), padding: '0 12px', gap: '6px' }}>
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>
        Anterior
      </button>
      <button type="button" className="reports-action-btn secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)} style={{ ...navBtn(page >= totalPages), padding: '0 12px', gap: '6px' }}>
        Próximo
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
      </button>
      <button type="button" className="reports-action-btn secondary" title="Última página" aria-label="Última página" disabled={page >= totalPages} onClick={() => setPage(totalPages)} style={{ ...navBtn(page >= totalPages), width: '32px', padding: 0 }}>
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5.25 4.5l7.5 7.5-7.5 7.5M12.75 4.5l7.5 7.5-7.5 7.5" /></svg>
      </button>
    </div>
  );
};

const ComprasControleEstoque: React.FC = () => {
  const [activeView, setActiveView] = useState<'estoque' | 'entradas' | 'saidas'>('estoque');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Normal' | 'Baixo' | 'Esgotado'>('Todos');

  const [modalType, setModalType] = useState<'saida' | 'entrada' | null>(null);
  const [modalInitialItemIds, setModalInitialItemIds] = useState<string[]>([]);

  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [isItemsManagerOpen, setIsItemsManagerOpen] = useState(false);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const actionsMenuRef = useRef<HTMLDivElement>(null);

  const itensQuery = useItensEstoque();
  const entradasQuery = useEntradasEstoque();
  const saidasQuery = useSaidasEstoque();

  const { canShowEmpty: canShowEmptyItens } = useAsyncQueryState(itensQuery);
  const { canShowEmpty: canShowEmptyEntradas } = useAsyncQueryState(entradasQuery);
  const { canShowEmpty: canShowEmptySaidas } = useAsyncQueryState(saidasQuery);

  const stockItems = itensQuery.data ?? [];
  const entradas = entradasQuery.data ?? [];
  const saidas = saidasQuery.data ?? [];

  // Fechar o menu "Outras Ações" ao clicar fora dele
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (actionsMenuRef.current && !actionsMenuRef.current.contains(e.target as Node)) {
        setIsActionsOpen(false);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const openAction = (setter: (open: boolean) => void) => {
    setIsActionsOpen(false);
    setter(true);
  };

  const handleExportLowStockPdf = () => {
    setIsActionsOpen(false);

    const lowStockItems = stockItems
      .filter((item) => item.qtdAtual === 0 || item.qtdAtual < item.qtdMinima)
      .sort((a, b) => {
        if (a.qtdAtual === 0 && b.qtdAtual !== 0) return -1;
        if (b.qtdAtual === 0 && a.qtdAtual !== 0) return 1;
        return a.nome.localeCompare(b.nome);
      });

    if (lowStockItems.length === 0) {
      alert('Nenhum item com estoque baixo ou esgotado no momento.');
      return;
    }

    const doc = new jsPDF();
    const generatedAt = new Date().toLocaleString('pt-BR');

    doc.setFontSize(14);
    doc.text('Relatório de Estoque Baixo / Esgotado', 14, 16);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Gerado em ${generatedAt}`, 14, 22);

    autoTable(doc, {
      startY: 28,
      head: [['Item', 'Unidade', 'Qtd Atual', 'Qtd Mínima', 'Status']],
      body: lowStockItems.map((item) => [
        item.nome,
        item.unidade,
        String(item.qtdAtual),
        String(item.qtdMinima),
        item.qtdAtual === 0 ? 'Esgotado' : 'Baixo',
      ]),
      headStyles: { fillColor: [17, 140, 196] },
      styles: { fontSize: 9, cellPadding: 3 },
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
      },
    });

    doc.save(`Relatorio_Estoque_Baixo_Esgotado_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const filteredItems = useMemo(() => {
    return stockItems.filter((item) => {
      const matchesName = item.nome.toLowerCase().includes(searchTerm.toLowerCase());
      const status = estoqueStatus(item.qtdAtual, item.qtdMinima);
      const matchesStatus = statusFilter === 'Todos' || status === statusFilter;
      return matchesName && matchesStatus;
    });
  }, [stockItems, searchTerm, statusFilter]);

  const paginacaoEstoque = usePaginacao(filteredItems);
  const paginacaoEntradas = usePaginacao(entradas);
  const paginacaoSaidas = usePaginacao(saidas);

  const idsVisiveis = paginacaoEstoque.paged.map((item) => item.id);
  const todosMarcados = idsVisiveis.length > 0 && idsVisiveis.every((id) => selecionados.includes(id));
  const algumMarcado = idsVisiveis.some((id) => selecionados.includes(id));

  const alternarSelecao = (id: string) => {
    setSelecionados((atual) => (atual.includes(id) ? atual.filter((item) => item !== id) : [...atual, id]));
  };

  const alternarTodos = () => {
    setSelecionados((atual) => (
      todosMarcados
        ? atual.filter((id) => !idsVisiveis.includes(id))
        : [...new Set([...atual, ...idsVisiveis])]
    ));
  };

  const openEntradaModal = (itemIds: string[] = []) => {
    setIsActionsOpen(false);
    setModalInitialItemIds(itemIds);
    setModalType('entrada');
  };

  const openSaidaModal = (itemIds: string[] = []) => {
    setIsActionsOpen(false);
    setModalInitialItemIds(itemIds);
    setModalType('saida');
  };

  const abrirSaidaSelecionados = () => openSaidaModal(selecionados);
  const abrirCompraSelecionados = () => openEntradaModal(selecionados);

  const registrosAtivos = activeView === 'estoque'
    ? filteredItems.length
    : activeView === 'entradas'
      ? entradas.length
      : saidas.length;

  return (
    <div className="fat-list-compact" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', padding: '0 4px 4px' }}>
      <header className="view-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexShrink: 0 }}>
        <h1 className="epi-erp-titulo" style={{ margin: 0 }}>
          <span className="epi-erp-titulo-marca" aria-hidden="true" />
          Controle papelaria
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="reports-dropdown-wrapper" ref={actionsMenuRef}>
            <button
              type="button"
              className="reports-action-btn secondary"
              onClick={() => setIsActionsOpen((v) => !v)}
            >
              <span>Outras ações{selecionados.length > 0 ? ` (${selecionados.length})` : ''}</span>
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div className={`reports-dropdown-menu reports-dropdown-menu--wide ${isActionsOpen ? 'show' : ''}`}>
              <span className="reports-dropdown-item" onClick={() => openAction(setIsItemsManagerOpen)}>
                <span className="reports-dropdown-item-left">
                  <i className="bi bi-sliders" />
                  Gerenciar itens
                </span>
              </span>
              <span className="reports-dropdown-item" onClick={handleExportLowStockPdf}>
                <span className="reports-dropdown-item-left">
                  <i className="bi bi-file-earmark-pdf" />
                  Estoque baixo/esgotado
                </span>
              </span>
            </div>
          </div>
          <button type="button" onClick={abrirSaidaSelecionados} className="reports-action-btn secondary">
            Protocolo de saída
          </button>
          <button
            type="button"
            onClick={abrirCompraSelecionados}
            className="reports-action-btn primary"
            style={{ backgroundColor: '#118CC4', borderColor: '#118CC4', display: 'flex', alignItems: 'center', gap: 8, height: 38 }}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>Registrar compra</span>
          </button>
        </div>
      </header>

      <div className="reports-tabs-bar" style={{ flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => setActiveView('estoque')}
          className={`reports-tab-btn ${activeView === 'estoque' ? 'active' : ''}`}
        >
          Saldo de estoque
        </button>
        <button
          type="button"
          onClick={() => setActiveView('entradas')}
          className={`reports-tab-btn ${activeView === 'entradas' ? 'active' : ''}`}
        >
          Últimas compras
        </button>
        <button
          type="button"
          onClick={() => setActiveView('saidas')}
          className={`reports-tab-btn ${activeView === 'saidas' ? 'active' : ''}`}
        >
          Protocolo de saída
        </button>
      </div>

      <div className="reports-filters-bar" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16, flexShrink: 0 }}>
        <div className="reports-filter-left" style={{ display: 'flex', gap: 10, flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          {activeView === 'estoque' && (
            <>
              <div className="reports-search-wrapper" style={{ minWidth: 240 }}>
                <svg className="search-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z" />
                </svg>
                <input
                  type="text"
                  placeholder="Buscar item..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); paginacaoEstoque.setPage(1); }}
                />
              </div>
              <div className="reports-select-wrapper" style={{ minWidth: 160 }}>
                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as 'Todos' | 'Normal' | 'Baixo' | 'Esgotado'); paginacaoEstoque.setPage(1); }}>
                  <option value="Todos">Status: Todos</option>
                  <option value="Normal">Normal</option>
                  <option value="Baixo">Baixo</option>
                  <option value="Esgotado">Esgotado</option>
                </select>
              </div>
              <button
                type="button"
                className="reports-action-btn secondary"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('Todos');
                  paginacaoEstoque.setPage(1);
                }}
              >
                Limpar filtros
              </button>
            </>
          )}
        </div>
        <div className="reports-filter-right">
          <span className="reports-records-count">
            <strong>{registrosAtivos}</strong> Registros
          </span>
        </div>
      </div>

      {activeView === 'estoque' && (
        <QueryDataPanel
          query={itensQuery}
          refreshVariant="overlay"
          loadingMessage="Carregando itens do estoque..."
          refreshingMessage="Atualizando estoque..."
          errorMessage="Não foi possível carregar o estoque. Tente novamente."
        >
          <div className="erp-card reports-table-card comercial-propostas-card" style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="table-container" style={{ flex: 1, overflowY: 'auto' }}>
              <table className="erp-table reports-table comercial-browse-table">
                <thead>
                  <tr>
                    <th className="checkbox-cell" style={{ width: 44 }}>
                      <input
                        type="checkbox"
                        aria-label="Selecionar todos os itens visíveis"
                        checked={todosMarcados}
                        ref={(elemento) => { if (elemento) elemento.indeterminate = algumMarcado && !todosMarcados; }}
                        onChange={alternarTodos}
                        style={{ borderRadius: 4 }}
                      />
                    </th>
                    <th>Item</th>
                    <th>Qtd atual</th>
                    <th>Qtd mínima</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {canShowEmptyItens && filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="comercial-browse-empty">Não há registros a serem exibidos.</td>
                    </tr>
                  ) : (
                    paginacaoEstoque.paged.map((item) => {
                      const statusLabel = estoqueStatus(item.qtdAtual, item.qtdMinima);
                      return (
                        <tr key={item.id}>
                          <td className="checkbox-cell">
                            <input
                              type="checkbox"
                              aria-label={`Selecionar ${item.nome}`}
                              checked={selecionados.includes(item.id)}
                              onChange={() => alternarSelecao(item.id)}
                              style={{ borderRadius: 4 }}
                            />
                          </td>
                          <td><strong>{item.nome}</strong></td>
                          <td>{item.qtdAtual} {item.unidade}</td>
                          <td>{item.qtdMinima} {item.unidade}</td>
                          <td>
                            <span className={`proposta-status-badge ${STATUS_BADGE[statusLabel]}`}>
                              {statusLabel}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <BarraPaginacao id="estoque-saldo-page-size" paginacao={paginacaoEstoque} />
        </QueryDataPanel>
      )}

      {activeView === 'entradas' && (
        <QueryDataPanel
          query={entradasQuery}
          refreshVariant="overlay"
          loadingMessage="Carregando compras..."
          refreshingMessage="Atualizando compras..."
          errorMessage="Não foi possível carregar as compras. Tente novamente."
        >
          <div className="erp-card reports-table-card comercial-propostas-card" style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="table-container" style={{ flex: 1, overflowY: 'auto' }}>
              <table className="erp-table reports-table comercial-browse-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Data da compra</th>
                    <th>Quantidade</th>
                    <th>Valor unitário</th>
                    <th>Fornecedor</th>
                  </tr>
                </thead>
                <tbody>
                  {canShowEmptyEntradas && entradas.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="comercial-browse-empty">Não há registros a serem exibidos.</td>
                    </tr>
                  ) : (
                    paginacaoEntradas.paged.map((ent) => (
                      <tr key={ent.id}>
                        <td><strong>{ent.itemNome}</strong></td>
                        <td>{new Date(`${ent.data}T00:00:00`).toLocaleDateString('pt-BR')}</td>
                        <td>{ent.quantidade}</td>
                        <td>
                          {ent.valorUnitario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </td>
                        <td>{ent.fornecedorNome}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <BarraPaginacao id="estoque-entradas-page-size" paginacao={paginacaoEntradas} />
        </QueryDataPanel>
      )}

      {activeView === 'saidas' && (
        <QueryDataPanel
          query={saidasQuery}
          refreshVariant="overlay"
          loadingMessage="Carregando protocolo de saída..."
          refreshingMessage="Atualizando protocolo de saída..."
          errorMessage="Não foi possível carregar o protocolo de saída. Tente novamente."
        >
          <div className="erp-card reports-table-card comercial-propostas-card" style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="table-container" style={{ flex: 1, overflowY: 'auto' }}>
              <table className="erp-table reports-table comercial-browse-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Data</th>
                    <th>Quantidade</th>
                    <th>Setor</th>
                    <th>Colaborador</th>
                  </tr>
                </thead>
                <tbody>
                  {canShowEmptySaidas && saidas.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="comercial-browse-empty">Não há registros a serem exibidos.</td>
                    </tr>
                  ) : (
                    paginacaoSaidas.paged.map((sai) => (
                      <tr key={sai.id}>
                        <td><strong>{sai.itemNome}</strong></td>
                        <td>{new Date(`${sai.data}T00:00:00`).toLocaleDateString('pt-BR')}</td>
                        <td>{sai.quantidade}</td>
                        <td>{sai.setorNome}</td>
                        <td>{sai.colaboradorNome}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <BarraPaginacao id="estoque-saidas-page-size" paginacao={paginacaoSaidas} />
        </QueryDataPanel>
      )}

      {modalType === 'entrada' && (
        <EntradaModal
          initialItemIds={modalInitialItemIds}
          onClose={() => setModalType(null)}
        />
      )}

      {modalType === 'saida' && (
        <SaidaModal
          initialItemIds={modalInitialItemIds}
          onClose={() => setModalType(null)}
        />
      )}

      {isItemsManagerOpen && (
        <ItemsManagerModal onClose={() => setIsItemsManagerOpen(false)} />
      )}
    </div>
  );
};

export default ComprasControleEstoque;
