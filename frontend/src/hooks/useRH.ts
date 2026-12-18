import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { apiService } from '../services/apiService';
import type { ColaboradorPJ, CargoMapping, RHMovimentacaoOrdering } from '../types/domain';

export function getRHErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (typeof data?.error === 'string') return data.error;
    if (data && typeof data === 'object') {
      const parts: string[] = [];
      for (const value of Object.values(data as Record<string, unknown>)) {
        if (typeof value === 'string') parts.push(value);
        else if (Array.isArray(value) && typeof value[0] === 'string') parts.push(value[0]);
      }
      if (parts.length) return parts.join(' ');
    }
  }
  return fallback;
}

export const RH_KEYS = {
  lotes: ['rh', 'lotes'] as const,
  dashboard: ['rh', 'dashboard'] as const,
  movimentacoes: ['rh', 'movimentacoes'] as const,
  buscarComparar: ['rh', 'buscar-comparar'] as const,
  comparacao: ['rh', 'comparacao'] as const,
  pjs: ['rh', 'pjs'] as const,
  pjHistorico: ['rh', 'pj-historico'] as const,
  cargos: ['rh', 'cargos'] as const,
  colaboradores: ['rh', 'colaboradores'] as const,
  quadro: ['rh', 'quadro'] as const,
  historicoSalarial: ['rh', 'historico-salarial'] as const,
  documentos: ['rh', 'documentos'] as const,
  pastas: ['rh', 'matriz-pastas'] as const,
};

function invalidateRHData(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: RH_KEYS.dashboard });
  queryClient.invalidateQueries({ queryKey: RH_KEYS.movimentacoes });
  queryClient.invalidateQueries({ queryKey: RH_KEYS.lotes });
  queryClient.invalidateQueries({ queryKey: RH_KEYS.colaboradores });
  queryClient.invalidateQueries({ queryKey: RH_KEYS.quadro });
}

export function useFecharMesRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { mes: number; ano: number; sobrescrever?: boolean }) =>
      apiService.fecharMesRH(payload),
    onSuccess: () => invalidateRHData(queryClient),
  });
}

// ─── Lotes / Dashboard ──────────────────────────────────────────────────────

export function useLotesRH() {
  return useQuery({
    queryKey: RH_KEYS.lotes,
    queryFn: () => apiService.getLotesRH(),
  });
}

export function useRHDashboardSummary(params: {
  mes?: number;
  ano?: number;
  loteId?: string;
  pageSize?: number;
  novosPage?: number;
  desligadosPage?: number;
  alteracoesPage?: number;
  novosSearch?: string;
  desligadosSearch?: string;
  alteracoesSearch?: string;
}) {
  return useQuery({
    queryKey: [...RH_KEYS.dashboard, params],
    queryFn: () => apiService.getRHDashboardSummary(params),
    placeholderData: (prev) => prev,
  });
}

export function useMovimentacoesRH(
  params: { loteId?: string; filial?: string; categoria?: string; situacao?: string; search?: string; page?: number; pageSize?: number; ordering?: RHMovimentacaoOrdering },
  enabled = true,
) {
  return useQuery({
    queryKey: [...RH_KEYS.movimentacoes, params],
    queryFn: () => apiService.getMovimentacoesRH(params),
    enabled: enabled && !!params.loteId,
    placeholderData: (prev) => prev,
  });
}

export function usePrepareLoteRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ mes, ano }: { mes: number; ano: number }) => apiService.prepareLoteRH(mes, ano),
    onSuccess: () => invalidateRHData(queryClient),
  });
}

export function usePreviewArquivoRH() {
  return useMutation({
    mutationFn: ({ mes, ano, file }: { mes: number; ano: number; file: File }) =>
      apiService.previewArquivoRH(mes, ano, file),
  });
}

export function useImportarArquivoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ mes, ano, file }: { mes: number; ano: number; file: File }) =>
      apiService.importarArquivoRH(mes, ano, file),
    onSuccess: () => invalidateRHData(queryClient),
  });
}

export function useImportarLoteRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => apiService.importarLoteRH(file),
    onSuccess: () => invalidateRHData(queryClient),
  });
}

export function useEnviarEmailRH() {
  return useMutation({
    mutationFn: ({ loteId, to, cc }: { loteId: string; to: string[]; cc?: string[] }) =>
      apiService.enviarEmailRH(loteId, to, cc),
  });
}

export function useExportarModeloRH() {
  return useMutation({
    mutationFn: () => apiService.exportarModeloRH(),
  });
}

export function useExportarRelatorioMovimentacoesRH() {
  return useMutation({
    mutationFn: (loteId: string) => apiService.exportarRelatorioMovimentacoesRH(loteId),
  });
}

// ─── Comparação salarial ────────────────────────────────────────────────────

export function useBuscarCompararRH(term: string, enabled: boolean) {
  return useQuery({
    queryKey: [...RH_KEYS.buscarComparar, term],
    queryFn: () => apiService.buscarCompararRH(term),
    enabled: enabled && term.trim().length >= 2,
  });
}

export function useComparacaoDadosRH(cpfs: string[], enabled: boolean) {
  return useQuery({
    queryKey: [...RH_KEYS.comparacao, cpfs],
    queryFn: () => apiService.getComparacaoDadosRH(cpfs),
    enabled: enabled && cpfs.length === 2,
  });
}

// ─── PJs ────────────────────────────────────────────────────────────────────

export function usePjsRH(params: { search?: string } = {}) {
  return useQuery({
    queryKey: [...RH_KEYS.pjs, params],
    queryFn: () => apiService.getPjsRH(params),
  });
}

function invalidatePjRelated(queryClient: ReturnType<typeof useQueryClient>, pjId?: string) {
  queryClient.invalidateQueries({ queryKey: RH_KEYS.pjs });
  queryClient.invalidateQueries({ queryKey: RH_KEYS.pjHistorico });
  queryClient.invalidateQueries({ queryKey: RH_KEYS.cargos });
  if (pjId) {
    queryClient.invalidateQueries({ queryKey: [...RH_KEYS.pjHistorico, pjId] });
  }
  invalidateRHData(queryClient);
}

export function useCreatePjRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (pj: Omit<ColaboradorPJ, 'id' | 'dataCriacao'>) => apiService.createPjRH(pj),
    onSuccess: () => invalidatePjRelated(queryClient),
  });
}

export function useUpdatePjRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, pj }: { id: string; pj: Partial<ColaboradorPJ> }) => apiService.updatePjRH(id, pj),
    onSuccess: (_data, vars) => invalidatePjRelated(queryClient, vars.id),
  });
}

export function useDeletePjRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiService.deletePjRH(id),
    onSuccess: () => invalidatePjRelated(queryClient),
  });
}

export function usePjHistoricoRH(pjId: string | null) {
  return useQuery({
    queryKey: [...RH_KEYS.pjHistorico, pjId],
    queryFn: () => apiService.getPjHistoricoRH(pjId!),
    enabled: !!pjId,
  });
}

export function useCreatePjHistoricoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pjId,
      payload,
    }: {
      pjId: string;
      payload: { ano: number; mes: number; salario: number; cargo?: string; filial?: string; motivo?: string };
    }) => apiService.createPjHistoricoRH(pjId, payload),
    onSuccess: (_data, vars) => invalidatePjRelated(queryClient, vars.pjId),
  });
}

export function useUpdatePjHistoricoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pjId,
      historicoId,
      payload,
    }: {
      pjId: string;
      historicoId: string;
      payload: Partial<{ ano: number; mes: number; salario: number; cargo?: string; filial?: string; motivo?: string }>;
    }) => apiService.updatePjHistoricoRH(pjId, historicoId, payload),
    onSuccess: (_data, vars) => invalidatePjRelated(queryClient, vars.pjId),
  });
}

export function useDeletePjHistoricoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pjId, historicoId }: { pjId: string; historicoId: string }) =>
      apiService.deletePjHistoricoRH(pjId, historicoId),
    onSuccess: (_data, vars) => invalidatePjRelated(queryClient, vars.pjId),
  });
}

// ─── Mapeamento de cargos ───────────────────────────────────────────────────

export function useCargosRH(params: { status?: 'pendente' | 'definido'; search?: string } = {}) {
  return useQuery({
    queryKey: [...RH_KEYS.cargos, params],
    queryFn: () => apiService.getCargosRH(params),
  });
}

export function useUpdateCargoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, categoria }: { id: string; categoria?: CargoMapping['categoria'] }) =>
      apiService.updateCargoRH(id, categoria),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.cargos });
      queryClient.invalidateQueries({ queryKey: RH_KEYS.colaboradores });
      invalidateRHData(queryClient);
    },
  });
}

export function useDeleteCargoMappingRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiService.deleteCargoMappingRH(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.cargos });
    },
  });
}

// ─── Colaboradores / desconsiderados ────────────────────────────────────────

export function useColaboradoresRH(params: { search?: string; desconsiderados?: boolean } = {}) {
  return useQuery({
    queryKey: [...RH_KEYS.colaboradores, params],
    queryFn: () => apiService.getColaboradoresRH(params),
  });
}

export function useQuadroFuncionariosRH(params: {
  search?: string;
  filial?: string;
  ativo?: boolean;
  statusQuadro?: string;
  departamento?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: [...RH_KEYS.quadro, params],
    queryFn: () => apiService.getQuadroFuncionariosRH(params),
    placeholderData: (prev) => prev,
  });
}

export function useFiliaisQuadroRH() {
  return useQuery({
    queryKey: [...RH_KEYS.quadro, 'filiais'],
    queryFn: () => apiService.getFiliaisQuadroRH(),
  });
}

function invalidateQuadro(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: RH_KEYS.quadro });
  queryClient.invalidateQueries({ queryKey: RH_KEYS.colaboradores });
}

export function useCadastrarQuadroFuncionarioRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      nomeCompleto: string;
      cpf: string;
      filial: string;
      cargo: string;
      departamento?: string;
      statusQuadro?: 'ativo' | 'afastado' | 'desligado';
      dataAdmissao: string | null;
      dataDemissao: string | null;
      ativo: boolean;
    }) => apiService.cadastrarQuadroFuncionarioRH(payload),
    onSuccess: () => invalidateQuadro(queryClient),
  });
}

export function useAtualizarQuadroFuncionarioRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: {
      id: string;
      payload: {
        nomeCompleto?: string;
        cpf?: string;
        filial?: string;
        cargo?: string;
        departamento?: string;
        statusQuadro?: 'ativo' | 'afastado' | 'desligado';
        dataAdmissao?: string | null;
        dataDemissao?: string | null;
        ativo?: boolean;
      };
    }) => apiService.atualizarQuadroFuncionarioRH(id, payload),
    onSuccess: () => invalidateQuadro(queryClient),
  });
}

export function useAtivarQuadroFuncionarioRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiService.ativarQuadroFuncionarioRH(id),
    onSuccess: () => invalidateQuadro(queryClient),
  });
}

export function useInativarQuadroFuncionarioRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiService.inativarQuadroFuncionarioRH(id),
    onSuccess: () => invalidateQuadro(queryClient),
  });
}

export function useToggleDesconsiderarRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiService.toggleDesconsiderarRH(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.colaboradores });
      invalidateRHData(queryClient);
    },
  });
}

// ─── Histórico salarial ─────────────────────────────────────────────────────

export function useHistoricoSalarialRH(params: { search?: string } = {}) {
  return useQuery({
    queryKey: [...RH_KEYS.historicoSalarial, params],
    queryFn: () => apiService.getHistoricoSalarialRH(params),
  });
}

export function useImportarHistoricoSalarialRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => apiService.importarHistoricoSalarialRH(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.historicoSalarial });
      invalidateRHData(queryClient);
    },
  });
}

export function useSalvarJustificativaAlteracao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, justificativa }: { id: string; justificativa: string }) =>
      apiService.salvarJustificativaAlteracao(id, justificativa),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.dashboard });
    },
  });
}

export function useRHDriveStatus(enabled = true) {
  return useQuery({
    queryKey: ['rh', 'drive', 'status'],
    queryFn: () => apiService.getRHDriveStatus(),
    staleTime: 60_000,
    enabled,
  });
}

export function useRHDriveBrowse(folderId: string, enabled = true, driveId?: string | null) {
  return useInfiniteQuery({
    queryKey: ['rh', 'drive', 'browse', folderId, driveId ?? null],
    queryFn: ({ pageParam }) =>
      apiService.browseRHDrive({
        folderId,
        pageToken: pageParam,
        driveId: driveId ?? undefined,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextPageToken ?? undefined,
    enabled: enabled && Boolean(folderId),
  });
}

export function useDocumentosRH(params: { page?: number; search?: string; todos?: boolean } = {}) {
  return useQuery({
    queryKey: [...RH_KEYS.documentos, params],
    queryFn: () => apiService.getDocumentosRH(params),
  });
}

export function usePastasMatrizRH() {
  return useQuery({
    queryKey: RH_KEYS.pastas,
    queryFn: () => apiService.getPastasMatrizRH(),
  });
}

export function useCreatePastaMatrizRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ nome, parentId }: { nome: string; parentId?: string | null }) =>
      apiService.createPastaMatrizRH(nome, parentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.pastas });
    },
  });
}

export function useRenomearPastaMatrizRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, nome }: { id: string; nome: string }) => apiService.renomearPastaMatrizRH(id, nome),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.pastas });
    },
  });
}

export function useDeletePastaMatrizRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiService.deletePastaMatrizRH(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.pastas });
    },
  });
}

export function useMoverDocumentoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, pastaId }: { id: string; pastaId: string | null }) => apiService.moverDocumentoRH(id, pastaId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.documentos });
    },
  });
}

export function useCreateDocumentoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ titulo, driveFileId, pastaId }: { titulo: string; driveFileId: string; pastaId?: string | null }) =>
      apiService.createDocumentoRH(titulo, driveFileId, pastaId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.documentos });
    },
  });
}

export function useRenomearDocumentoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, titulo }: { id: string; titulo: string }) =>
      apiService.renomearDocumentoRH(id, titulo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.documentos });
    },
  });
}

export function useSubstituirDocumentoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, titulo, driveFileId }: { id: string; titulo: string; driveFileId: string }) =>
      apiService.substituirDocumentoRH(id, titulo, driveFileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.documentos });
    },
  });
}

export function useDeleteDocumentoRH() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiService.deleteDocumentoRH(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RH_KEYS.documentos });
    },
  });
}

export function useDownloadDocumentoRH() {
  return useMutation({
    mutationFn: (id: string) => apiService.downloadDocumentoRH(id),
  });
}
