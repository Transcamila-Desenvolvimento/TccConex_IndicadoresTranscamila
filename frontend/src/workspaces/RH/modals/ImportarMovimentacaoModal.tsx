import React, { useMemo, useRef, useState } from 'react';
import {
  useImportarArquivoRH,
  usePreviewArquivoRH,
  useLotesRH,
  getRHErrorMessage,
} from '../../../hooks/useRH';
import type { RHPreviewMovimentacaoResponse } from '../../../types/domain';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

type PreviewTab = 'novos' | 'desligados' | 'alteracoes';

interface ImportarMovimentacaoModalProps {
  defaultMes: number;
  defaultAno: number;
  onClose: () => void;
}

function formatCpf(value?: string) {
  const digits = (value || '').replace(/\D/g, '');
  if (digits.length !== 11) return value || '—';
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

const ImportarMovimentacaoModal: React.FC<ImportarMovimentacaoModalProps> = ({ defaultMes, defaultAno, onClose }) => {
  const importarArquivo = useImportarArquivoRH();
  const previewArquivo = usePreviewArquivoRH();
  const lotesQuery = useLotesRH();
  const [mes, setMes] = useState(defaultMes);
  const [ano, setAno] = useState(defaultAno);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(-1);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<RHPreviewMovimentacaoResponse | null>(null);
  const [previewTab, setPreviewTab] = useState<PreviewTab>('novos');
  const previewRequestRef = useRef(0);
  const busy = previewArquivo.isPending || importarArquivo.isPending || (progress >= 0 && !success);

  const loteExistente = useMemo(() => {
    const lotes = lotesQuery.data ?? [];
    return lotes.find((lote) => Number(lote.mes) === Number(mes) && Number(lote.ano) === Number(ano)) ?? null;
  }, [lotesQuery.data, mes, ano]);

  const periodoLabel = `${MONTH_NAMES[mes - 1] ?? mes}/${ano}`;
  const showingPreview = !!preview && progress === -1 && !success;

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(null);
    }
  };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(null);
    }
  };

  const handlePreview = () => {
    if (!selectedFile || previewArquivo.isPending) return;
    const requestId = previewRequestRef.current + 1;
    previewRequestRef.current = requestId;
    const mesPreview = mes;
    const anoPreview = ano;
    const filePreview = selectedFile;
    setErrorMsg(null);
    previewArquivo.mutateAsync({ mes: mesPreview, ano: anoPreview, file: filePreview })
      .then((res) => {
        if (previewRequestRef.current !== requestId) return;
        setPreview(res);
        setPreviewTab(res.totais.novos > 0 ? 'novos' : res.totais.desligados > 0 ? 'desligados' : 'alteracoes');
      })
      .catch((err: unknown) => {
        if (previewRequestRef.current !== requestId) return;
        setPreview(null);
        setErrorMsg(getRHErrorMessage(err, 'Não foi possível montar a prévia. Verifique o formato da planilha.'));
      });
  };

  const handleStartImport = () => {
    if (!selectedFile || !preview) return;

    if (loteExistente || preview.substituiLoteExistente) {
      const ok = window.confirm(
        `O mês ${periodoLabel} já possui dados importados`
        + (loteExistente?.dataImportacao ? ` (última importação: ${loteExistente.dataImportacao})` : '')
        + '.\n\nAo continuar, os dados atuais desse período serão substituídos pela nova planilha.\n\nDeseja continuar?',
      );
      if (!ok) return;
    }

    setErrorMsg(null);
    setProgress(0);
    setSuccess(false);

    const fakeInterval = setInterval(() => {
      setProgress((p) => (p < 85 ? p + 8 : p));
    }, 120);

    importarArquivo.mutateAsync({ mes, ano, file: selectedFile })
      .then((res) => {
        clearInterval(fakeInterval);
        setProgress(100);
        setSuccess(true);
        setResultMsg(
          `${res.imported} colaborador(es) importado(s)${res.pjs_injected ? ` + ${res.pjs_injected} PJ(s) injetado(s)` : ''} a partir da aba "${res.aba}".`,
        );
      })
      .catch((err: unknown) => {
        clearInterval(fakeInterval);
        setProgress(-1);
        setErrorMsg(getRHErrorMessage(err, 'Não foi possível importar o arquivo. Verifique o formato da planilha.'));
      });
  };

  return (
    <div
      className="search-backdrop"
      style={{ display: 'flex', zIndex: 3000 }}
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}
    >
      <div className={`search-modal-card rh-import-modal${showingPreview ? ' rh-import-modal--preview' : ''}`}>
        <div className="search-input-wrapper" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#1e293b' }}>
            {showingPreview ? 'Prévia das movimentações' : 'Importar Relação de Ativos'}
          </h3>
          <span
            className="search-close-key"
            style={{ cursor: busy ? 'not-allowed' : 'pointer', fontSize: '12px', opacity: busy ? 0.5 : 1 }}
            onClick={() => { if (!busy) onClose(); }}
          >
            Fechar (X)
          </span>
        </div>

        {progress === -1 && !showingPreview && (
          <>
            <div style={{ display: 'flex', gap: '15px', marginBottom: '16px' }}>
              <div className="login-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Mês Referência</label>
                <select
                  value={mes}
                  disabled={previewArquivo.isPending}
                  onChange={(e) => {
                    previewRequestRef.current += 1;
                    setMes(Number(e.target.value));
                    setPreview(null);
                    setErrorMsg(null);
                  }}
                >
                  {MONTH_NAMES.map((name, idx) => (
                    <option key={name} value={idx + 1}>{name}</option>
                  ))}
                </select>
              </div>
              <div className="login-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Ano Referência</label>
                <input
                  type="number"
                  value={ano}
                  disabled={previewArquivo.isPending}
                  onChange={(e) => {
                    previewRequestRef.current += 1;
                    setAno(Number(e.target.value));
                    setPreview(null);
                    setErrorMsg(null);
                  }}
                />
              </div>
            </div>

            {loteExistente && (
              <div
                role="alert"
                style={{
                  marginBottom: '16px',
                  padding: '12px 14px',
                  backgroundColor: '#eff6ff',
                  borderRadius: '8px',
                  border: '1px solid #bfdbfe',
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'flex-start',
                }}
              >
                <i className="bi bi-info-circle-fill" style={{ color: '#0076ce', fontSize: '16px', marginTop: '1px' }} aria-hidden />
                <div>
                  <p style={{ margin: 0, fontSize: '12.5px', fontWeight: 700, color: '#1e3a5f' }}>
                    Este mês já possui dados importados
                  </p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#475569', lineHeight: 1.45 }}>
                    Já existe movimentação para <strong>{periodoLabel}</strong>
                    {loteExistente.dataImportacao ? `, importada em ${loteExistente.dataImportacao}` : ''}.
                    A prévia mostra o que mudaria. Se confirmar, os dados atuais desse período serão substituídos.
                  </p>
                </div>
              </div>
            )}

            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              style={{
                border: '2px dashed #cbd5e1',
                borderRadius: '8px',
                padding: '30px 20px',
                textAlign: 'center',
                backgroundColor: '#f8fafc',
                cursor: 'pointer',
              }}
              onClick={() => document.getElementById('rh-import-file-picker')?.click()}
            >
              <svg width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" style={{ color: '#94a3b8', marginBottom: '12px' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
              </svg>
              <p style={{ margin: 0, fontSize: '13.5px', fontWeight: 500, color: '#475569' }}>
                Arraste a planilha de ativos (.xlsx) aqui
              </p>
              <p style={{ margin: '4px 0 0 0', fontSize: '11.5px', color: '#94a3b8' }}>
                ou clique para navegar pelos arquivos do seu computador
              </p>
              <input
                type="file"
                id="rh-import-file-picker"
                accept=".xlsx,.xls"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </div>

            {selectedFile && (
              <div style={{ marginTop: '16px', padding: '10px 14px', backgroundColor: '#f1f5f9', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ color: '#64748b' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>{selectedFile.name}</span>
                </div>
                <button type="button" onClick={() => { setSelectedFile(null); setPreview(null); }} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>
                  Remover
                </button>
              </div>
            )}

            {previewArquivo.isPending && (
              <p style={{ margin: '14px 0 0', fontSize: '12.5px', color: '#475569' }}>
                Montando prévia das movimentações…
              </p>
            )}

            {errorMsg && (
              <div style={{ marginTop: '14px', padding: '10px 14px', backgroundColor: '#fef2f2', borderRadius: '6px', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '12.5px' }}>
                {errorMsg}
              </div>
            )}
          </>
        )}

        {showingPreview && preview && (
          <div className="rh-import-preview">
            <p className="rh-import-preview-lead">
              Conferência de <strong>{periodoLabel}</strong> com a aba <strong>{preview.aba}</strong>
              {preview.loteAnterior
                ? ` em relação a ${String(preview.loteAnterior.mes).padStart(2, '0')}/${preview.loteAnterior.ano}`
                : '. Não há lote do mês anterior para comparar'}.
              Nada foi gravado ainda.
            </p>

            {preview.substituiLoteExistente && (
              <div className="rh-import-preview-alert" role="alert">
                Este período já tem lote importado. Confirmar substitui os dados atuais.
              </div>
            )}

            <div className="rh-import-preview-kpis">
              <div><span>Ativos na prévia</span><strong>{preview.totais.ativos}</strong></div>
              <div><span>Novos</span><strong>{preview.totais.novos}</strong></div>
              <div><span>Desligados</span><strong>{preview.totais.desligados}</strong></div>
              <div><span>Alterações</span><strong>{preview.totais.alteracoes}</strong></div>
              {preview.totais.pjs > 0 && (
                <div><span>PJs a incluir</span><strong>{preview.totais.pjs}</strong></div>
              )}
            </div>

            <div className="reports-tabs-bar" style={{ marginBottom: 10 }}>
              {([
                ['novos', 'Novos', preview.totais.novos],
                ['desligados', 'Desligados', preview.totais.desligados],
                ['alteracoes', 'Alterações', preview.totais.alteracoes],
              ] as const).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  className={`reports-tab-btn${previewTab === id ? ' active' : ''}`}
                  onClick={() => setPreviewTab(id)}
                >
                  {label} <span className="rh-tab-count">{count}</span>
                </button>
              ))}
            </div>

            <div className="rh-import-preview-table-wrap">
              {previewTab !== 'alteracoes' ? (
                <table className="erp-table reports-table rh-mov-table">
                  <thead>
                    <tr>
                      <th>Funcionário</th>
                      <th>CPF</th>
                      <th>Cargo</th>
                      <th>Filial</th>
                      <th>Admissão</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(previewTab === 'novos' ? preview.novos : preview.desligados).length === 0 ? (
                      <tr><td colSpan={5} className="comercial-browse-empty">Nenhum registro nesta lista.</td></tr>
                    ) : (
                      (previewTab === 'novos' ? preview.novos : preview.desligados).map((row) => (
                        <tr key={`${previewTab}-${row.cpf}`}>
                          <td>
                            <div className="rh-mov-func-cell">
                              <strong>{row.nome}</strong>
                              {row.origem === 'pj' && <span>PJ</span>}
                            </div>
                          </td>
                          <td>{formatCpf(row.cpf)}</td>
                          <td>{row.funcao || '—'}</td>
                          <td>{row.filial || '—'}</td>
                          <td>{row.dataAdmissao || '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="erp-table reports-table rh-mov-table">
                  <thead>
                    <tr>
                      <th>Funcionário</th>
                      <th>Alteração</th>
                      <th>Anterior</th>
                      <th>Atual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.alteracoes.length === 0 ? (
                      <tr><td colSpan={4} className="comercial-browse-empty">Nenhuma alteração detectada.</td></tr>
                    ) : (
                      preview.alteracoes.map((row, idx) => (
                        <tr key={`${row.cpf}-${row.tipo}-${idx}`}>
                          <td>
                            <div className="rh-mov-func-cell">
                              <strong>{row.nome}</strong>
                              <span>{formatCpf(row.cpf)}</span>
                            </div>
                          </td>
                          <td>{row.tipoDisplay}</td>
                          <td>{row.valorAnterior || '—'}</td>
                          <td>{row.valorAtual || '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {errorMsg && (
              <div style={{ marginTop: '14px', padding: '10px 14px', backgroundColor: '#fef2f2', borderRadius: '6px', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '12.5px' }}>
                {errorMsg}
              </div>
            )}
          </div>
        )}

        {progress >= 0 && (
          <div style={{ marginTop: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#475569', fontWeight: 500, marginBottom: '6px' }}>
              <span>{success ? 'Processamento Concluído!' : 'Processando movimentações...'}</span>
              <span>{progress}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', backgroundColor: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', backgroundColor: success ? '#10b981' : '#118CC4', borderRadius: '4px', transition: 'width 0.15s linear' }} />
            </div>

            {success && (
              <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f0fdf4', borderRadius: '6px', border: '1px solid #bbf7d0', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ color: '#10b981', flexShrink: 0, marginTop: '1px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p style={{ margin: 0, fontSize: '12.5px', fontWeight: 600, color: '#166534' }}>Sucesso!</p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '11.5px', color: '#15803d' }}>{resultMsg}</p>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
          {showingPreview && (
            <button
              type="button"
              className="reports-action-btn secondary"
              onClick={() => { setPreview(null); setErrorMsg(null); }}
              style={{ fontSize: '12.5px', height: '36px', borderColor: '#cbd5e1', marginRight: 'auto' }}
            >
              Voltar
            </button>
          )}
          <button
            type="button"
            className="reports-action-btn secondary"
            onClick={onClose}
            disabled={busy}
            style={{ fontSize: '12.5px', height: '36px', borderColor: '#cbd5e1', opacity: busy ? 0.5 : 1 }}
          >
            {success ? 'Concluir' : 'Cancelar'}
          </button>
          {!success && progress === -1 && !showingPreview && (
            <button
              type="button"
              className="reports-action-btn primary"
              disabled={!selectedFile || previewArquivo.isPending}
              onClick={handlePreview}
              style={{
                fontSize: '12.5px',
                height: '36px',
                opacity: selectedFile && !previewArquivo.isPending ? 1 : 0.5,
                cursor: selectedFile && !previewArquivo.isPending ? 'pointer' : 'not-allowed',
              }}
            >
              {previewArquivo.isPending ? 'Gerando prévia…' : 'Ver prévia'}
            </button>
          )}
          {!success && progress === -1 && showingPreview && (
            <button
              type="button"
              className="reports-action-btn primary"
              onClick={handleStartImport}
              style={{ fontSize: '12.5px', height: '36px' }}
            >
              {preview?.substituiLoteExistente ? 'Confirmar substituição' : 'Confirmar importação'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImportarMovimentacaoModal;
