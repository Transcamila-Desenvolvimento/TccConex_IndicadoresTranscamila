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

const StatusEstoqueIcone: React.FC<{ status: 'Normal' | 'Baixo' | 'Esgotado' }> = ({ status }) => {
  const tom = status === 'Esgotado' ? 'esgotado' : status === 'Baixo' ? 'baixo' : 'normal';
  return (
    <span className={`epi-erp-status-icon is-${tom}`} aria-hidden="true">
      {status === 'Normal' && (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
          <path d="m10.97 4.97-.02.022-3.473 4.425-2.093-2.094a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05" />
        </svg>
      )}
      {status === 'Baixo' && (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
          <path d="M7.002 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0z" />
        </svg>
      )}
      {status === 'Esgotado' && (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
          <path d="M11.354 4.646a.5.5 0 0 0-.708 0l-6 6a.5.5 0 0 0 .708.708l6-6a.5.5 0 0 0 0-.708" />
        </svg>
      )}
    </span>
  );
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

  const inicioEstoque = filteredItems.length === 0 ? 0 : (paginacaoEstoque.page - 1) * paginacaoEstoque.pageSize + 1;
  const fimEstoque = Math.min(paginacaoEstoque.page * paginacaoEstoque.pageSize, filteredItems.length);
  const inicioEntradas = entradas.length === 0 ? 0 : (paginacaoEntradas.page - 1) * paginacaoEntradas.pageSize + 1;
  const fimEntradas = Math.min(paginacaoEntradas.page * paginacaoEntradas.pageSize, entradas.length);
  const inicioSaidas = saidas.length === 0 ? 0 : (paginacaoSaidas.page - 1) * paginacaoSaidas.pageSize + 1;
  const fimSaidas = Math.min(paginacaoSaidas.page * paginacaoSaidas.pageSize, saidas.length);

  return (
    <div className="epi-erp epi-erp--lista">
      <h1 className="epi-erp-titulo">
        <span className="epi-erp-titulo-marca" aria-hidden="true" />
        Controle papelaria
      </h1>

      <div className="reports-tabs-bar">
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

      {activeView === 'estoque' ? (
        <div className="reports-filters-bar">
          <div className="reports-filter-left">
            <div className="reports-filter-icon-label">
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
              </svg>
              <span>Filtrar</span>
            </div>
            <div className="reports-search-wrapper">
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
            <div className="reports-select-wrapper">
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
              Limpar Filtros
            </button>
          </div>
          <div className="reports-filter-right" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="reports-records-count"><strong>{filteredItems.length}</strong> Registros</span>
            <button type="button" onClick={abrirSaidaSelecionados} className="reports-action-btn secondary">
              Protocolo de Saída
            </button>
            <button type="button" onClick={abrirCompraSelecionados} className="reports-action-btn primary">
              Registrar Compra
            </button>
            <div className="reports-dropdown-wrapper" ref={actionsMenuRef}>
              <button
                type="button"
                className="reports-action-btn secondary"
                onClick={() => setIsActionsOpen((v) => !v)}
              >
                <span>Ações{selecionados.length > 0 ? ` (${selecionados.length})` : ''}</span>
                <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className={`reports-dropdown-menu reports-dropdown-menu--wide ${isActionsOpen ? 'show' : ''}`}>
                <span className="reports-dropdown-item" onClick={() => openAction(setIsItemsManagerOpen)}>Gerenciar itens</span>
                <span className="reports-dropdown-item" onClick={handleExportLowStockPdf}>Estoque baixo/esgotado</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="reports-filters-bar">
          <div className="reports-filter-left">
            <div className="reports-filter-icon-label">
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
              </svg>
              <span>Filtrar</span>
            </div>
          </div>
          <div className="reports-filter-right" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="reports-records-count">
              <strong>{activeView === 'entradas' ? entradas.length : saidas.length}</strong> Registros
            </span>
            {activeView === 'entradas' ? (
              <button type="button" onClick={() => openEntradaModal([])} className="reports-action-btn primary">
                Registrar Compra
              </button>
            ) : (
              <button type="button" onClick={() => openSaidaModal([])} className="reports-action-btn primary">
                Protocolo de Saída
              </button>
            )}
          </div>
        </div>
      )}

      {activeView === 'estoque' && (
        <QueryDataPanel
          query={itensQuery}
          variant="page"
          loadingMessage="Carregando itens do estoque..."
          refreshingMessage="Atualizando estoque..."
          errorMessage="Não foi possível carregar o estoque. Tente novamente."
        >
          <div className="epi-erp-resultados">
            Resultados: {filteredItems.length === 0 ? '0' : `${inicioEstoque} a ${fimEstoque}`} de {filteredItems.length}.
          </div>
          <div className="epi-erp-grade-wrap">
            <table className="epi-erp-grade">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                    <input
                      className="epi-erp-check"
                      type="checkbox"
                      aria-label="Selecionar todos os itens visíveis"
                      checked={todosMarcados}
                      ref={(elemento) => { if (elemento) elemento.indeterminate = algumMarcado && !todosMarcados; }}
                      onChange={alternarTodos}
                    />
                  </th>
                  <th>Item</th>
                  <th>Qtd Atual</th>
                  <th>Qtd Mínima</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {canShowEmptyItens && filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="epi-erp-vazio">Nenhum item localizado no estoque.</td>
                  </tr>
                ) : (
                  paginacaoEstoque.paged.map((item) => {
                    const statusLabel = estoqueStatus(item.qtdAtual, item.qtdMinima);
                    return (
                      <tr key={item.id}>
                        <td>
                          <input
                            className="epi-erp-check"
                            type="checkbox"
                            aria-label={`Selecionar ${item.nome}`}
                            checked={selecionados.includes(item.id)}
                            onChange={() => alternarSelecao(item.id)}
                          />
                        </td>
                        <td className="epi-item-nome">{item.nome}</td>
                        <td className="epi-num">{item.qtdAtual} {item.unidade}</td>
                        <td className="epi-num">{item.qtdMinima} {item.unidade}</td>
                        <td>
                          <span className="epi-erp-tag">
                            <StatusEstoqueIcone status={statusLabel} />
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
          <BarraPaginacao id="estoque-saldo-page-size" paginacao={paginacaoEstoque} />
        </QueryDataPanel>
      )}

      {activeView === 'entradas' && (
        <QueryDataPanel
          query={entradasQuery}
          variant="page"
          loadingMessage="Carregando compras..."
          refreshingMessage="Atualizando compras..."
          errorMessage="Não foi possível carregar as compras. Tente novamente."
        >
          <div className="epi-erp-resultados">
            Resultados: {entradas.length === 0 ? '0' : `${inicioEntradas} a ${fimEntradas}`} de {entradas.length}.
          </div>
          <div className="epi-erp-grade-wrap">
            <table className="epi-erp-grade">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Data da Compra</th>
                  <th>Quantidade</th>
                  <th>Valor Unitário</th>
                  <th>Fornecedor</th>
                </tr>
              </thead>
              <tbody>
                {canShowEmptyEntradas && entradas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="epi-erp-vazio">Nenhuma compra registrada.</td>
                  </tr>
                ) : (
                  paginacaoEntradas.paged.map((ent) => (
                    <tr key={ent.id}>
                      <td className="epi-item-nome">{ent.itemNome}</td>
                      <td>{new Date(`${ent.data}T00:00:00`).toLocaleDateString('pt-BR')}</td>
                      <td className="epi-num">{ent.quantidade}</td>
                      <td className="epi-num">
                        {ent.valorUnitario.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td>{ent.fornecedorNome}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <BarraPaginacao id="estoque-entradas-page-size" paginacao={paginacaoEntradas} />
        </QueryDataPanel>
      )}

      {activeView === 'saidas' && (
        <QueryDataPanel
          query={saidasQuery}
          variant="page"
          loadingMessage="Carregando protocolo de saída..."
          refreshingMessage="Atualizando protocolo de saída..."
          errorMessage="Não foi possível carregar o protocolo de saída. Tente novamente."
        >
          <div className="epi-erp-resultados">
            Resultados: {saidas.length === 0 ? '0' : `${inicioSaidas} a ${fimSaidas}`} de {saidas.length}.
          </div>
          <div className="epi-erp-grade-wrap">
            <table className="epi-erp-grade">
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
                    <td colSpan={5} className="epi-erp-vazio">Nenhuma saída registrada no protocolo.</td>
                  </tr>
                ) : (
                  paginacaoSaidas.paged.map((sai) => (
                    <tr key={sai.id}>
                      <td className="epi-item-nome">{sai.itemNome}</td>
                      <td>{new Date(`${sai.data}T00:00:00`).toLocaleDateString('pt-BR')}</td>
                      <td className="epi-num">{sai.quantidade}</td>
                      <td>{sai.setorNome}</td>
                      <td>{sai.colaboradorNome}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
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
