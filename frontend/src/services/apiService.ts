import axios from 'axios';
import type {
  User, Role, SystemLog, PagarRow, ReceberRow, AgingRow, ReportBatch,
  BillingRecord, CashAdjustment, CaixinhaLancamento, CaixinhaDescricao, CaixinhaResumo, CaixinhaExtrato, BankAccount, BalanceHistoryEntry,
  MetaFaturamentoConfigPayload, MetaFaturamentoConfigResponse,
  CalendarSystemEventsResponse, CalendarPersonalEvent,
  IndicadorKpi, IndicadorFilialRow,
  CashflowQueryParams, CashflowResponse, CashflowDayDetailParams, CashflowDayDetailResponse,
  RHIndicadorQueryParams, RHIndicadorResponse, RHIndicadorCategoriaBucket, RHIndicadorPorCategoria,
  MetaFaturamentoQueryParams, MetaFaturamentoResponse,
  OlhoVivoIndicadorQueryParams, OlhoVivoIndicadorResponse,
  SgqSatisfacaoIndicadorQueryParams, SgqSatisfacaoIndicadorResponse, SgqSatisfacaoDetalhe,
  SendGerencialEmailParams, SendGerencialEmailResponse,
  ReportImportResult, ReportImportType,
  PaginatedResponse, ReportQueryParams, ReportFacets,
  BillingQueryParams, AdjustmentQueryParams, CaixinhaQueryParams, BalanceHistoryQueryParams,
  ReportBatchesResponse,
  PrAnalysisResponse,
  PagarDiffQueryParams,
  PagarDiffResponse,
  GoogleContactsResponse,
  AuditLogQueryParams,
  AuditLogFacets,
  ReciclarLogsPayload,
  CteRecebido,
  CteRecebidoQueryParams,
  CteImportacaoResultado,
  UserQueryParams,
  Colaborador, FuncionarioQuadro, DocumentoRH, PastaMatrizRH, LoteMovimentacaoRH, MovimentacaoColaborador, InconsistenciaColaborador, CargoMapping, ColaboradorPJ, ColaboradorPJHistorico, RHDashboardSummaryResponse, RHPreviewMovimentacaoResponse, RHComparisonResponse, RHMovimentacaoOrdering,
  ConsultaCaepiResultado,
  Uniforme, UniformePayload, UniformeLotePayload, ResumoUniformes, MovimentoEstoqueUniformeTipo, MovimentoEstoqueUniformePayload,
  EntregaUniforme, EntregaUniformeFiltros, RegistrarEntregaUniformePayload, RegistrarDevolucaoUniformePayload,
  UniformeEmPosse, MovimentacaoUniforme, MovimentacaoUniformeFiltros, ColaboradorUniformes, ColaboradorUniformesFiltros,
  DevolucaoTotalUniformePayload, DevolucaoTotalUniformeResultado,
  UnidadeMedida, Setor, ColaboradorCompras, SugestaoRHConsumidor, Fornecedor, ItemEstoque, EntradaEstoque, SaidaEstoque,
  RegistrarCompraPayload, RegistrarSaidaPayload,
  ClienteProtocolo, ProtocoloEnvio, ProtocoloEnvioDraft,
  ProtocoloQueryParams, CreateProtocoloPayload, UpdateProtocoloPayload, ClienteProtocoloPayload,
  NdPagadoresResponse, NdPagadorSelecionado, NdTitulo, NdTitulosParams, NdTitulosResponse, NdResumoSituacao,
  CnpjConsultaResult,
  ProtocoloImportParams, ProtocoloImportResult,
  SgqPesquisa, SgqPesquisaImportPreview, SgqPesquisaImportResult, SgqPesquisaPayload, SgqPesquisaQueryParams, SgqPesquisaStats,
  SgqClienteOption,
  SgqIrisLote,
  SgqEscopoAnaliseCadastro,
  SgqEscopoAnaliseOpcaoCadastro,
  SendSgqResumoEmailParams, SendSgqResumoEmailResponse, SgqResumoAnosResponse,
  CampanhaMarketing, CampanhaPayload, CampanhaQuadro, CampanhaComentario, CampanhaMembro, CampanhaMidia,
  GoogleDriveStatus, GoogleDriveBrowseResponse,
  UserDirectoryEntry,
  SgqLoteDraft, SgqLoteDraftRow, SgqFormDraft,
  SgqAuditoria, SgqAuditoriaFormDraft, SgqAuditoriaPayload, SgqAuditoriaQueryParams, SgqAuditoriaResumo, SgqAuditoriaSugestoes, SgqAuditoriaVisao,
  SendSgqCronogramaEmailParams,
  SgqAuditoriaExecucao, SgqAuditoriaResposta, SgqAuditoriaRespostaPayload, SgqEvidenciaSugestao,
  SgqNorma, SgqNormaPayload, SgqNormaQueryParams, SgqNormaResumo, SgqNormaItem, SgqNormaItemPayload,
  SgqCategoria, SgqCategoriaPayload, SgqCategoriaQueryParams, SgqCategoriaResumo, SgqCategoriaSugestoes,
  SgqNormaItensImportParams, SgqNormaItensImportResumo, SgqNormaTipoResposta,
  SgqTipoResposta, SgqTipoRespostaPayload, SgqTipoRespostaQueryParams, SgqTipoRespostaResumo,
  SgqSipocEsquema, SgqSipocProcedimento, SgqSipocSetor,
  OlhoVivoResposta, OlhoVivoSalvarPayload, OlhoVivoAno,
  MotoristaElegivel, UsuarioMotorista,
  ApuracaoDesempenho, CriterioDesempenho, GrupoCriterioDesempenho, OcorrenciaDesempenho, ParametroBonificacao,
  ClienteComercial, ClienteComercialPayload, ClienteComercialQueryParams,
  ClienteComercialHistorico, ClienteComercialProdutosSugestoes, ClienteComercialValidacaoResumo,
  PropostaComercial, PropostaComercialDashboard, PropostaComercialFormDraft, PropostaComercialPayload, PropostaComercialQueryParams, PropostaComercialStatus, PropostaComercialTipo, PropostaFreteLinha,
  ReprogramarValidadeResult,
  PropostaSituacaoEvento,
  PropostaCondicaoComercial, CatalogoGeneralidadesComercial, TipoGeneralidadeComercial,
  TabelaFrete, TabelaFreteLinha, TabelaFreteLinhaPayload, TabelaFretePayload,
  TabelaFreteQueryParams, TabelaFreteRevisaoHistorico, TabelaFreteSimulacaoResult, TabelaFreteSimulacaoIcms, TabelaFreteConfig, TabelaFreteFaixa,
  IcmsUfConfig, IcmsUfAliquotas,
  ParametrosComercial, ParametrosComercialPayload,
  VeiculoComercial, VeiculoComercialPayload,
  RotaDistanciaPayload, RotaDistanciaResult, EnderecoSugestao, GoogleMapsConfigComercial,
  ProdutoComercial, ProdutoComercialPayload, ProdutoComercialLotePayload, ProdutoComercialQueryParams, HomologacaoProdutoEvento,
  Notificacao, PushNotificacoesConfig, PushInscricaoPayload,
  CamiloAgente, CamiloAgentePayload, CamiloAta, CamiloChatPadrao, CamiloChatPadraoPayload, CamiloConsulta, CamiloMeuTermo, CamiloParteGrupo, CamiloTermoAceite, CamiloTermoAceiteLista, CamiloTermoPublicacao, CamiloTermoSecao, CamiloTermoVersao,
  ArquivoAmbiente, ArquivoAmbienteLista,
} from '../types/domain';
import {
  cloneTabelaArmazenagem,
  parseClienteComercialClasseRisco,
  parseClienteComercialCompatibilidade,
  parseClienteComercialFispq,
  parseClienteComercialGrupoEmbalagem,
  parseClienteComercialSituacao,
  parseProdutoComercialTipo,
} from '../types/domain';
import { filterActiveEnvironments, ACTIVE_ENVIRONMENTS } from '../constants/environments';
import { getSessionEnvironment, getSessionFilial } from './sessionContext';

const activeEnvSet = new Set<string>(ACTIVE_ENVIRONMENTS);

// Vite proxies /api → http://localhost:8001 in dev (see vite.config.ts)
const api = axios.create();

const TOKEN_KEY = 'prothon_token';

/** Disparado quando o JWT/sessão do servidor deixa de valer (logout noutro cliente, etc.). */
export const SESSION_EXPIRED_EVENT = 'tccconex:session-expired';

function isAuthSessionFailure(status: number, detail: unknown): boolean {
  if (status === 401) return true;
  if (status !== 403) return false;
  const text = typeof detail === 'string' ? detail.toLowerCase() : '';
  if (!text) return false;
  return (
    text.includes('sessão encerrada') ||
    text.includes('sessao encerrada') ||
    text.includes('sessão inválida') ||
    text.includes('sessao invalida') ||
    text.includes('sessão expirada') ||
    text.includes('sessao expirada') ||
    text.includes('token expirado') ||
    text.includes('token inválido') ||
    text.includes('token invalido') ||
    text.includes('credenciais de autenticação') ||
    text.includes('authentication credentials') ||
    text.includes('not authenticated') ||
    text.includes('usuário não encontrado') ||
    text.includes('usuario nao encontrado') ||
    text.includes('está inativo') ||
    text.includes('esta inativo')
  );
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;

  const env = getSessionEnvironment();
  const filial = getSessionFilial();
  if (env && !config.headers['X-Prothon-Environment']) {
    config.headers['X-Prothon-Environment'] = encodeURIComponent(env);
  }
  // Percent-encode: proxies (Azure) podem corromper UTF-8 em headers (ex.: Ibiporã, Logística).
  if (filial && !config.headers['X-Prothon-Filial']) {
    config.headers['X-Prothon-Filial'] = encodeURIComponent(filial);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 0;
      const detail = error.response?.data?.detail;
      const url = `${error.config?.url ?? ''}`;
      const skipping =
        url.includes('/api/auth/login/') ||
        url.includes('/api/auth/logout/');
      if (!skipping && localStorage.getItem(TOKEN_KEY) && isAuthSessionFailure(status, detail)) {
        localStorage.removeItem(TOKEN_KEY);
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
    }
    return Promise.reject(error);
  },
);

// Normalize backend user: int id → string, already has lastLogin from serializer
function normalizeUser(raw: any): User {
  return {
    id: String(raw.id),
    username: raw.username,
    name: raw.name,
    cargo: typeof raw.cargo === 'string' ? raw.cargo : '',
    telefone: typeof raw.telefone === 'string' ? raw.telefone : '',
    cpf: typeof raw.cpf === 'string' ? raw.cpf : '',
    roleId: raw.roleId,
    status: raw.status,
    lastLogin: raw.lastLogin ?? null,
    environments: filterActiveEnvironments(raw.environments),
    filiais: Object.fromEntries(
      Object.entries(raw.filiais ?? {}).filter(([module]) => activeEnvSet.has(module)),
    ) as Record<string, string[]>,
    indicadores: Array.isArray(raw.indicadores) ? raw.indicadores : [],
    indicadorFiliais: raw.indicadorFiliais && typeof raw.indicadorFiliais === 'object' ? raw.indicadorFiliais : {},
    funcoes: raw.funcoes && typeof raw.funcoes === 'object' ? raw.funcoes : {},
    funcaoFiliais: raw.funcaoFiliais && typeof raw.funcaoFiliais === 'object' ? raw.funcaoFiliais : {},
    abas: raw.abas && typeof raw.abas === 'object' ? raw.abas : {},
    abaFiliais: raw.abaFiliais && typeof raw.abaFiliais === 'object' ? raw.abaFiliais : {},
    sgqAuditoriasLiberadas: raw.sgqAuditoriasLiberadas === true,
    sgqSipocLiberado: raw.sgqSipocLiberado === true,
    googleEmail: raw.googleEmail ?? null,
    googleLinkedAt: raw.googleLinkedAt ?? null,
    googlePicture: raw.googlePicture ?? null,
    mustChangePassword: Boolean(raw.mustChangePassword),
  };
}

function normalizeClienteComercial(raw: any): ClienteComercial {
  return {
    id: String(raw.id),
    tipoPessoa: 'J',
    cnpj: raw.cnpj ?? '',
    razaoSocial: raw.razaoSocial ?? '',
    nomeFantasia: raw.nomeFantasia ?? '',
    municipio: raw.municipio ?? '',
    uf: raw.uf ?? '',
    logradouro: raw.logradouro ?? '',
    numero: raw.numero ?? '',
    complemento: raw.complemento ?? '',
    bairro: raw.bairro ?? '',
    cep: raw.cep ?? '',
    telefone: raw.telefone ?? '',
    email: raw.email ?? '',
    inscricaoEstadual: raw.inscricaoEstadual ?? '',
    responsavel: raw.responsavel ?? '',
    observacoes: raw.observacoes ?? '',
    situacao: parseClienteComercialSituacao(raw.situacao),
    compatibilidade: parseClienteComercialCompatibilidade(raw.compatibilidade),
    homologadoPor: raw.homologadoPor ?? '',
    homologadoEm: raw.homologadoEm ?? null,
    homologacaoJustificativa: raw.homologacaoJustificativa ?? '',
    homologacaoRevisao: Number(raw.homologacaoRevisao ?? 0),
    homologacaoDesde: raw.homologacaoDesde ?? null,
    produtosCount: Number(raw.produtosCount ?? 0),
    previsaoVolumes: raw.previsaoVolumes ?? '',
    tiposEmbalagens: raw.tiposEmbalagens ?? '',
    quantidadeVolumes: raw.quantidadeVolumes ?? '',
    posicoesPallets: raw.posicoesPallets ?? '',
    produtos: Array.isArray(raw.produtos)
      ? raw.produtos.map((item: { id?: string; produtoId?: string; nome?: string; fispq?: string; numeroOnu?: string; classeRisco?: string; grupoEmbalagem?: string; conformidade?: { status?: string; cargaPerigosa?: boolean; alertas?: string[] } }) => ({
        id: item.id ? String(item.id) : undefined,
        produtoId: item.produtoId ? String(item.produtoId) : undefined,
        nome: item.nome ?? '',
        fispq: parseClienteComercialFispq(item.fispq),
        numeroOnu: item.numeroOnu ?? '',
        classeRisco: parseClienteComercialClasseRisco(item.classeRisco),
        grupoEmbalagem: parseClienteComercialGrupoEmbalagem(item.grupoEmbalagem),
        conformidade: item.conformidade
          ? {
            status: item.conformidade.status === 'bloqueado' || item.conformidade.status === 'carga_perigosa'
              ? item.conformidade.status
              : 'nao_perigoso',
            cargaPerigosa: Boolean(item.conformidade.cargaPerigosa),
            alertas: Array.isArray(item.conformidade.alertas) ? item.conformidade.alertas : [],
          }
          : undefined,
      }))
      : [],
    homologacaoResumo: raw.homologacaoResumo
      ? {
        produtosVinculados: Number(raw.homologacaoResumo.produtosVinculados ?? 0),
        produtosPerigosos: Number(raw.homologacaoResumo.produtosPerigosos ?? 0),
        produtosNaoPerigosos: Number(raw.homologacaoResumo.produtosNaoPerigosos ?? 0),
        fispqPendente: Number(raw.homologacaoResumo.fispqPendente ?? 0),
        onuIncompleta: Number(raw.homologacaoResumo.onuIncompleta ?? 0),
        grupoEmbalagemPendente: Number(raw.homologacaoResumo.grupoEmbalagemPendente ?? 0),
        classesRisco: Array.isArray(raw.homologacaoResumo.classesRisco) ? raw.homologacaoResumo.classesRisco : [],
        bloqueados: Number(raw.homologacaoResumo.bloqueados ?? 0),
        temImpeditivo: Boolean(raw.homologacaoResumo.temImpeditivo),
        aptoHomologar: Boolean(raw.homologacaoResumo.aptoHomologar),
        pendencias: Array.isArray(raw.homologacaoResumo.pendencias) ? raw.homologacaoResumo.pendencias : [],
        resumoPendencia: raw.homologacaoResumo.resumoPendencia ?? '',
        revalidacao: Boolean(raw.homologacaoResumo.revalidacao),
        alteracoes: Array.isArray(raw.homologacaoResumo.alteracoes)
          ? raw.homologacaoResumo.alteracoes.map((item: { tipo?: string; id?: string; nome?: string; detalhe?: string }) => ({
            tipo: item.tipo === 'incluido' || item.tipo === 'removido' || item.tipo === 'alterado' ? item.tipo : 'alterado',
            id: item.id ? String(item.id) : '',
            nome: item.nome ?? '',
            detalhe: item.detalhe ?? '',
          }))
          : [],
      }
      : undefined,
    clienteDesde: raw.clienteDesde ?? null,
    dataCriacao: raw.dataCriacao,
    dataAtualizacao: raw.dataAtualizacao,
  };
}

function normalizeProdutoComercial(raw: any): ProdutoComercial {
  return {
    id: String(raw.id),
    nome: raw.nome ?? '',
    fispq: parseClienteComercialFispq(raw.fispq),
    numeroOnu: raw.numeroOnu ?? '',
    classeRisco: parseClienteComercialClasseRisco(raw.classeRisco),
    grupoEmbalagem: parseClienteComercialGrupoEmbalagem(raw.grupoEmbalagem),
    tipoProduto: parseProdutoComercialTipo(raw.tipoProduto),
    ativo: raw.ativo !== false,
    clientes: Array.isArray(raw.clientes)
      ? raw.clientes.map((item: any) => ({
        id: String(item.id),
        razaoSocial: item.razaoSocial ?? '',
        nomeFantasia: item.nomeFantasia ?? '',
        cnpj: item.cnpj ?? '',
        compatibilidade: parseClienteComercialCompatibilidade(item.compatibilidade),
      }))
      : [],
    clientesCount: Number(raw.clientesCount ?? 0),
    dataCriacao: raw.dataCriacao,
    dataAtualizacao: raw.dataAtualizacao,
  };
}

function normalizePropostaFreteLinha(raw: any): PropostaFreteLinha {
  return {
    id: raw.id != null ? String(raw.id) : undefined,
    ordem: raw.ordem != null ? Number(raw.ordem) : undefined,
    origem: raw.origem ?? '',
    entrega: raw.entrega ?? '',
    veiculo: raw.veiculo ?? '',
    veiculoKey: raw.veiculoKey ?? '',
    modalidade: raw.modalidade ?? 'transferencia',
    km: raw.km ?? '',
    devolucaoContainer: raw.devolucaoContainer ?? '',
    observacoes: raw.observacoes ?? '',
    peso: raw.peso ?? '',
    tarifaFrete: raw.tarifaFrete != null && raw.tarifaFrete !== '' ? String(raw.tarifaFrete) : null,
    pedagio: raw.pedagio != null && raw.pedagio !== '' ? String(raw.pedagio) : null,
    retiradaCtnt: raw.retiradaCtnt != null && raw.retiradaCtnt !== '' ? String(raw.retiradaCtnt) : null,
    desovaCtnt: raw.desovaCtnt != null && raw.desovaCtnt !== '' ? String(raw.desovaCtnt) : null,
    adValorem: raw.adValorem ?? '',
    gris: raw.gris ?? '',
    icms: raw.icms ?? '',
    prazoDias: raw.prazoDias ?? '',
    outrosValores: raw.outrosValores ?? '',
    totalEstimado: raw.totalEstimado != null && raw.totalEstimado !== '' ? String(raw.totalEstimado) : null,
  };
}

function normalizePropostaTipo(raw: unknown): PropostaComercialTipo {
  if (raw === 'armazenagem') return 'armazenagem';
  return 'transporte_rodoviario';
}

function normalizePropostaComercial(raw: any): PropostaComercial {
  const tipo = normalizePropostaTipo(raw.tipo);
  const status = ['enviada', 'aprovada', 'recusada'].includes(raw.status) ? raw.status : 'rascunho';
  const condicoes = Array.isArray(raw.condicoes)
    ? raw.condicoes.map((item: any) => ({
        rotulo: String(item?.rotulo ?? ''),
        valor: String(item?.valor ?? ''),
        ...(item?.tipo === 'frete' || item?.tipo === 'distribuicao' || item?.tipo === 'armazenagem' || item?.tipo === 'op_portuaria'
          ? { tipo: item.tipo }
          : {}),
      }))
    : [];
  return {
    id: String(raw.id),
    tipo,
    status,
    clienteId: raw.clienteId != null && raw.clienteId !== '' ? String(raw.clienteId) : null,
    clienteNome: raw.clienteNome ?? '',
    clienteEmail: raw.clienteEmail ?? '',
    numeroIdentificacao: raw.numeroIdentificacao ?? '',
    numero: raw.numero != null ? Number(raw.numero) : null,
    ano: raw.ano != null ? Number(raw.ano) : null,
    titulo: raw.titulo ?? '',
    subtitulo: raw.subtitulo ?? '',
    revisao: raw.revisao ?? '',
    dataProposta: raw.dataProposta ?? null,
    propostaReferente: raw.propostaReferente ?? '',
    responsavel: raw.responsavel ?? '',
    reajuste: raw.reajuste ?? '',
    att: raw.att ?? '',
    validade: raw.validade ?? '',
    validadeInicio: raw.validadeInicio ?? null,
    avisoReprogramacaoPendente: Boolean(raw.avisoReprogramacaoPendente),
    vigencia: raw.vigencia ?? '',
    faturamento: raw.faturamento ?? '',
    localEmissao: raw.localEmissao ?? '',
    valorEstimado: raw.valorEstimado != null && raw.valorEstimado !== '' ? String(raw.valorEstimado) : null,
    observacoes: raw.observacoes ?? '',
    incluiTransferencia: Boolean(raw.incluiTransferencia),
    incluiDistribuicao: Boolean(raw.incluiDistribuicao),
    incluiArmazenagem: Boolean(raw.incluiArmazenagem) || tipo === 'armazenagem',
    incluiOpPortuaria: Boolean(raw.incluiOpPortuaria),
    incluiSpot: Boolean(raw.incluiSpot),
    incluiCargaFechada: Boolean(raw.incluiCargaFechada),
    margensVeiculo: Array.isArray(raw.margensVeiculo) ? raw.margensVeiculo : [],
    tabelaDistribuicao: raw.tabelaDistribuicao && typeof raw.tabelaDistribuicao === 'object' ? raw.tabelaDistribuicao : null,
    historicoRevisoes: Array.isArray(raw.historicoRevisoes) ? raw.historicoRevisoes : [],
    ajustesIniciais: Array.isArray(raw.ajustesIniciais)
      ? raw.ajustesIniciais.map((item: any) => ({
          campo: String(item?.campo ?? ''),
          de: String(item?.de ?? ''),
          para: String(item?.para ?? ''),
        })).filter((item: { campo: string }) => item.campo)
      : [],
    emissor: raw.emissor && typeof raw.emissor === 'object'
      ? {
          nome: String(raw.emissor.nome ?? ''),
          cargo: String(raw.emissor.cargo ?? ''),
          telefone: String(raw.emissor.telefone ?? ''),
          email: String(raw.emissor.email ?? ''),
        }
      : null,
    modoEnvio: raw.modoEnvio ?? '',
    condicoes,
    tabelaArmazenagem: cloneTabelaArmazenagem(raw.tabelaArmazenagem),
    linhas: Array.isArray(raw.linhas) ? raw.linhas.map(normalizePropostaFreteLinha) : [],
    dataCriacao: raw.dataCriacao,
    dataAtualizacao: raw.dataAtualizacao,
    dataVencimento: raw.dataVencimento ?? null,
    dataRespostaCliente: raw.dataRespostaCliente ?? null,
    situacao: raw.situacao,
  };
}

function normalizeReportBatch(raw: any): ReportBatch {
  return {
    id: String(raw.id),
    label: raw.label,
    date: raw.date,
    updatedBy: raw.updatedBy,
    importedReports: raw.importedReports,
    isActive: Boolean(raw.isActive ?? raw.is_active),
  };
}

function parseReportAmount(raw: unknown): number | undefined {
  if (raw === null || raw === undefined || raw === '') return undefined;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : undefined;
  const text = String(raw).trim();
  if (!text) return undefined;
  const normalized = text.includes(',')
    ? text.replace(/\./g, '').replace(',', '.')
    : text;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function normalizePagarRow(raw: any): PagarRow {
  return {
    id: raw.id != null ? String(raw.id) : undefined,
    filial: raw.filial,
    codForn: raw.codForn,
    fornecedor: raw.fornecedor,
    titulo: raw.titulo,
    tipo: raw.tipo,
    emissao: raw.emissao,
    vencimento: raw.vencimento,
    vencimentoReal: raw.vencimentoReal,
    valor: parseReportAmount(raw.valor) ?? 0,
    saldo: parseReportAmount(raw.saldo) ?? 0,
    historico: raw.historico ?? '',
  };
}

function normalizarPagadorNd(raw: { codCliente?: string; nome?: string }): NdPagadorSelecionado {
  return {
    codCliente: String(raw?.codCliente ?? '').trim(),
    nome: String(raw?.nome ?? '').trim(),
  };
}

function normalizeNdResumo(raw: any): NdResumoSituacao {
  return {
    quantidade: Number(raw?.quantidade ?? 0),
    saldo: parseReportAmount(raw?.saldo) ?? 0,
  };
}

function normalizeNdTitulo(raw: any): NdTitulo {
  const situacao = raw?.situacao === 'baixado' || raw?.situacao === 'vencido' ? raw.situacao : 'a_vencer';
  return {
    id: raw.id != null ? String(raw.id) : '',
    codCliente: raw.codCliente ?? '',
    cliente: raw.cliente ?? '',
    titulo: raw.titulo ?? '',
    natureza: raw.natureza ?? '',
    emissao: raw.emissao ?? '',
    vencimentoReal: raw.vencimentoReal ?? '',
    saldo: parseReportAmount(raw.saldo) ?? 0,
    historico: raw.historico ?? '',
    situacao,
  };
}

function normalizeReceberRow(raw: any): ReceberRow {
  return {
    id: raw.id != null ? String(raw.id) : undefined,
    filial: raw.filial,
    codCliente: raw.codCliente,
    cliente: raw.cliente,
    titulo: raw.titulo,
    natureza: raw.natureza,
    emissao: raw.emissao,
    vencimento: raw.vencimento,
    vencimentoReal: raw.vencimentoReal,
    valor: parseReportAmount(raw.valor) ?? 0,
    saldo: parseReportAmount(raw.saldo) ?? 0,
    historico: raw.historico ?? '',
  };
}

function normalizeAgingRow(raw: any): AgingRow {
  return {
    id: raw.id != null ? String(raw.id) : undefined,
    origem: raw.origem,
    codCliente: raw.codCliente,
    cliente: raw.cliente,
    loja: raw.loja,
    docto: raw.docto,
    serie: raw.serie,
    tipo: raw.tipo,
    emissao: raw.emissao,
    vencimento: raw.vencimento,
    regiao: raw.regiao,
    total: parseReportAmount(raw.total) ?? 0,
  };
}

function normalizeBillingRecord(raw: any): BillingRecord {
  return {
    id: Number(raw.id),
    date: raw.date,
    branch: raw.branch,
    value: Number(raw.value),
    notesCount: Number(raw.notesCount ?? raw.notes_count ?? 0),
    trend: raw.trend ?? 'none',
  };
}

function normalizeClienteProtocolo(raw: any): ClienteProtocolo {
  const nomeInterno = raw.nomeInterno ?? raw.nome_interno ?? raw.nome ?? '';
  return {
    id: String(raw.id),
    codigo: raw.codigo ?? '',
    loja: raw.loja ?? '01',
    tipoPessoa: raw.tipoPessoa === 'F' || raw.tipo_pessoa === 'F' ? 'F' : 'J',
    nome: nomeInterno || raw.nome,
    razaoSocial: raw.razaoSocial ?? raw.razao_social ?? '',
    nomeFantasia: raw.nomeFantasia ?? raw.nome_fantasia ?? '',
    nomeInterno,
    municipio: raw.municipio ?? '',
    cnpj: raw.cnpj ?? null,
    padraoProtocolo: Boolean(raw.padraoProtocolo ?? raw.padrao_protocolo),
    emitirProtocoloCanhotos: Boolean(raw.emitirProtocoloCanhotos ?? raw.emitir_protocolo_canhotos ?? true),
    considerarPesquisaSatisfacao: Boolean(
      raw.considerarPesquisaSatisfacao ?? raw.considerar_pesquisa_satisfacao,
    ),
    requerExpedicao: Boolean(raw.requerExpedicao ?? raw.requer_expedicao),
    exigeFilial: Boolean(raw.exigeFilial ?? raw.exige_filial),
    filiais: Array.isArray(raw.filiais) ? raw.filiais.map((f: any) => ({ id: String(f.id), nome: f.nome })) : [],
    emailsEnvio: raw.emailsEnvio ?? raw.emails_envio ?? null,
    emailsCopia: raw.emailsCopia ?? raw.emails_copia ?? null,
    dataCriacao: raw.dataCriacao ?? raw.data_criacao,
    dataAtualizacao: raw.dataAtualizacao ?? raw.data_atualizacao,
  };
}

function normalizeProtocoloEnvio(raw: any): ProtocoloEnvio {
  return {
    id: String(raw.id),
    protocoloNumero: raw.protocoloNumero ?? raw.protocolo_numero ?? '',
    data: raw.data,
    clienteId: raw.clienteIdReadOnly != null ? String(raw.clienteIdReadOnly) : (raw.clienteId != null ? String(raw.clienteId) : undefined),
    clienteNome: raw.clienteNome ?? raw.cliente_nome ?? '',
    clienteCnpj: raw.clienteCnpj ?? raw.cliente_cnpj ?? null,
    notaFiscal: raw.notaFiscal ?? raw.nota_fiscal ?? '',
    notasFiscais: raw.notasFiscais ?? raw.notas_fiscais ?? [],
    notasFiliais: raw.notasFiliais ?? raw.notas_filiais ?? {},
    expedicao: raw.expedicao ?? null,
    expedicoes: Array.isArray(raw.expedicoes) ? raw.expedicoes : [],
    usuarioNome: raw.usuarioNome ?? raw.usuario_nome ?? '',
    dataCriacao: raw.dataCriacao ?? raw.data_criacao,
    dataAtualizacao: raw.dataAtualizacao ?? raw.data_atualizacao,
  };
}

async function readBlobErrorMessage(
  blob: Blob,
  fallback = 'Não foi possível concluir a operação.',
): Promise<string> {
  try {
    const text = await blob.text();
    try {
      const json = JSON.parse(text) as { detail?: string; error?: string };
      if (typeof json.detail === 'string' && json.detail) return json.detail;
      if (typeof json.error === 'string' && json.error) return json.error;
    } catch {
      if (text.trim()) return text.trim().slice(0, 240);
    }
  } catch {
    /* ignore */
  }
  return fallback;
}

/** Garante que a resposta blob é PDF; se for JSON de erro, propaga a mensagem. */
async function assertPdfBlob(data: Blob, headers?: Record<string, unknown>): Promise<Blob> {
  const contentType = String(
    (headers?.['content-type'] as string | undefined)
      ?? (headers?.['Content-Type'] as string | undefined)
      ?? data.type
      ?? '',
  ).toLowerCase();

  if (contentType.includes('application/json') || contentType.includes('text/html') || data.size < 5) {
    throw new Error(await readBlobErrorMessage(data, 'Não foi possível gerar o PDF do protocolo.'));
  }

  const head = await data.slice(0, 4).text();
  if (head !== '%PDF') {
    throw new Error(await readBlobErrorMessage(data, 'Não foi possível gerar o PDF do protocolo.'));
  }

  return data.type === 'application/pdf' ? data : new Blob([data], { type: 'application/pdf' });
}

/** Garante que a resposta blob é planilha .xlsx (ZIP/PK); se for JSON de erro, propaga a mensagem. */
async function assertSpreadsheetBlob(data: Blob, headers?: Record<string, unknown>): Promise<Blob> {
  const contentType = String(
    (headers?.['content-type'] as string | undefined)
      ?? (headers?.['Content-Type'] as string | undefined)
      ?? data.type
      ?? '',
  ).toLowerCase();
  const fallback = 'Não foi possível baixar a planilha de referência.';

  if (contentType.includes('application/json') || contentType.includes('text/html') || data.size < 4) {
    throw new Error(await readBlobErrorMessage(data, fallback));
  }

  const headBytes = new Uint8Array(await data.slice(0, 2).arrayBuffer());
  // .xlsx é um ZIP: assinatura PK
  if (headBytes[0] !== 0x50 || headBytes[1] !== 0x4b) {
    throw new Error(await readBlobErrorMessage(data, fallback));
  }

  const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  return data.type === mime ? data : new Blob([data], { type: mime });
}

function normalizeCashAdjustment(raw: any): CashAdjustment {
  return {
    id: Number(raw.id),
    date: raw.date,
    type: raw.type,
    value: Number(raw.value),
    observation: raw.observation ?? '',
    user: raw.user ?? '',
  };
}

function normalizeCaixinhaLancamento(raw: any): CaixinhaLancamento {
  return {
    id: Number(raw.id),
    date: raw.date,
    type: raw.type,
    value: Number(raw.value),
    description: raw.description ?? '',
    user: raw.user ?? '',
  };
}

function normalizeCaixinhaDescricao(raw: any): CaixinhaDescricao {
  return {
    id: Number(raw.id),
    type: raw.type,
    description: raw.description ?? '',
  };
}

function normalizeCaixinhaResumo(raw: any): CaixinhaResumo {
  return {
    saldo: Number(raw.saldo ?? 0),
    totalEntradas: Number(raw.totalEntradas ?? raw.total_entradas ?? 0),
    totalSaidas: Number(raw.totalSaidas ?? raw.total_saidas ?? 0),
  };
}

function normalizeBankAccount(raw: any): BankAccount {
  return {
    id: Number(raw.id),
    bank: raw.bank,
    agency: raw.agency,
    number: raw.number,
    type: raw.type,
    balance: Number(raw.balance),
    creditLimit: Number(raw.creditLimit ?? raw.credit_limit ?? 0),
    lastUpdated: raw.lastUpdated ?? raw.last_updated ?? '',
  };
}

function normalizeBalanceHistoryEntry(raw: any): BalanceHistoryEntry {
  return {
    id: Number(raw.id),
    accountId: Number(raw.accountId ?? raw.account_id ?? raw.account),
    date: raw.date,
    bank: raw.bank,
    number: raw.number,
    type: raw.type,
    value: Number(raw.value),
  };
}

function normalizeIndicadorKpi(raw: any): IndicadorKpi {
  return {
    label: raw.label,
    value: raw.value,
    change: raw.change,
    up: Boolean(raw.up),
  };
}

function normalizeIndicadorFilial(raw: any): IndicadorFilialRow {
  return {
    filial: raw.filial,
    receita: raw.receita,
    fretes: Number(raw.fretes),
    toneladas: raw.toneladas,
    meta: raw.meta,
  };
}

function normalizeCashflowDayDetail(raw: any): CashflowDayDetailResponse {
  return {
    date: raw.date ?? '',
    dateIso: raw.dateIso ?? '',
    summary: {
      saldoAnterior: Number(raw.summary?.saldoAnterior ?? 0),
      entradas: Number(raw.summary?.entradas ?? 0),
      saidas: Number(raw.summary?.saidas ?? 0),
      ajustes: Number(raw.summary?.ajustes ?? 0),
      saldoPrevisto: Number(raw.summary?.saldoPrevisto ?? 0),
    },
    pagar: (raw.pagar ?? []).map((row: any) => ({
      filial: row.filial,
      fornecedor: row.fornecedor,
      titulo: row.titulo,
      tipo: row.tipo,
      saldo: Number(row.saldo ?? 0),
      historico: row.historico ?? '',
    })),
    receber: (raw.receber ?? []).map((row: any) => ({
      filial: row.filial,
      cliente: row.cliente,
      titulo: row.titulo,
      natureza: row.natureza,
      saldo: Number(row.saldo ?? 0),
      historico: row.historico ?? '',
    })),
  };
}

function buildCashflowDayDetailParams(params: CashflowDayDetailParams) {
  const query: Record<string, string> = { date: params.date };
  if (params.position) query.position = params.position;
  if (params.filial && params.filial !== 'Todas') query.filial = params.filial;
  if (params.accounts !== undefined) query.accounts = params.accounts;
  if (params.includeLimit === false) query.includeLimit = 'false';
  return query;
}

function normalizeCashflowResponse(raw: any): CashflowResponse {
  return {
    meta: {
      updatedAt: raw.meta?.updatedAt ?? '',
      updatedBy: raw.meta?.updatedBy ?? '',
      batchLabel: raw.meta?.batchLabel ?? '—',
      batchReferenceDate: raw.meta?.batchReferenceDate ?? '',
      positionId: raw.meta?.positionId ?? undefined,
      periodStart: raw.meta?.periodStart ?? '',
      periodEnd: raw.meta?.periodEnd ?? '',
      minPeriodDate: raw.meta?.minPeriodDate ?? undefined,
      minGerencialDate: raw.meta?.minGerencialDate ?? undefined,
      defaultPeriodStart: raw.meta?.defaultPeriodStart ?? undefined,
      defaultPeriodEnd: raw.meta?.defaultPeriodEnd ?? undefined,
    },
    summary: {
      saldoPrevisto: Number(raw.summary?.saldoPrevisto ?? 0),
      entradas: Number(raw.summary?.entradas ?? 0),
      saidas: Number(raw.summary?.saidas ?? 0),
      ajustes: Number(raw.summary?.ajustes ?? 0),
      caixaPositivoAte: raw.summary?.caixaPositivoAte ?? '',
    },
    daily: (raw.daily ?? []).map((point: any) => ({
      date: point.date,
      dateIso: point.dateIso,
      saldoInicial: Number(point.saldoInicial ?? 0),
      entradas: Number(point.entradas ?? 0),
      saidas: Number(point.saidas ?? 0),
      ajustes: Number(point.ajustes ?? 0),
      saldoProjetado: Number(point.saldoProjetado ?? 0),
    })),
    managerial: (raw.managerial ?? []).map((row: any) => ({
      filial: row.filial,
      entradas: Number(row.entradas ?? 0),
      saidas: Number(row.saidas ?? 0),
      saldo: Number(row.saldo ?? 0),
    })),
    gerencial: {
      referenceDate: raw.gerencial?.referenceDate ?? '',
      groups: (raw.gerencial?.groups ?? []).map((group: any) => ({
        title: group.title ?? '',
        items: (group.items ?? []).map((item: any) => ({
          label: item.label ?? '',
          value: Number(item.value ?? 0),
        })),
      })),
      highlights: (raw.gerencial?.highlights ?? []).map((item: any) => ({
        title: item.title ?? '',
        value: Number(item.value ?? 0),
        subtitle: item.subtitle ?? '',
        variant: item.variant ?? 'neutral',
      })),
      schedule: (raw.gerencial?.schedule ?? []).map((bucket: any) => ({
        label: bucket.label ?? '',
        value: Number(bucket.value ?? 0),
      })),
      scheduleTotal: Number(raw.gerencial?.scheduleTotal ?? 0),
      aging: {
        buckets: raw.gerencial?.aging?.buckets ?? [],
        rows: (raw.gerencial?.aging?.rows ?? []).map((row: any) => ({
          category: row.category ?? '',
          variant: row.variant === 'atraso' ? 'atraso' : 'receber',
          buckets: (row.buckets ?? []).map((v: unknown) => Number(v ?? 0)),
          total: Number(row.total ?? 0),
        })),
      },
    },
    facets: {
      filiais: raw.facets?.filiais ?? [],
      positions: (raw.facets?.positions ?? []).map((item: any) => ({
        id: String(item.id ?? ''),
        code: item.code ?? item.label ?? '',
        referenceDate: item.referenceDate ?? '',
        referenceDateIso: item.referenceDateIso ?? '',
      })),
      bankAccounts: (raw.facets?.bankAccounts ?? []).map((item: any) => ({
        id: Number(item.id ?? 0),
        bank: item.bank ?? '',
        agency: item.agency ?? '',
        number: item.number ?? '',
        type: item.type ?? '',
        balance: Number(item.balance ?? 0),
        creditLimit: Number(item.creditLimit ?? 0),
        label: item.label ?? `${item.bank ?? ''} (CC: ${item.number ?? ''})`,
      })),
    },
  };
}

function normalizeRHIndicadorStatusBucket(raw: any) {
  return {
    count: Number(raw?.count ?? 0),
    payroll: Number(raw?.payroll ?? 0),
  };
}

function normalizeRHIndicadorCategoriaBucket(raw: any): RHIndicadorCategoriaBucket {
  return {
    count: Number(raw?.count ?? 0),
    payroll: Number(raw?.payroll ?? 0),
    percentual: Number(raw?.percentual ?? 0),
    ativos: normalizeRHIndicadorStatusBucket(raw?.ativos),
    afastados: normalizeRHIndicadorStatusBucket(raw?.afastados),
    ferias: normalizeRHIndicadorStatusBucket(raw?.ferias),
  };
}

function normalizeRHIndicadorPorCategoria(raw: any): RHIndicadorPorCategoria {
  return {
    administrativo: normalizeRHIndicadorCategoriaBucket(raw?.administrativo),
    operacional: normalizeRHIndicadorCategoriaBucket(raw?.operacional),
    motorista: normalizeRHIndicadorCategoriaBucket(raw?.motorista),
    naoMapeado: normalizeRHIndicadorCategoriaBucket(raw?.naoMapeado),
  };
}

function normalizeRHIndicadorResponse(raw: any): RHIndicadorResponse {
  return {
    meta: {
      filiaisRestritas: Boolean(raw?.meta?.filiaisRestritas),
      filiaisDisponiveis: raw?.meta?.filiaisDisponiveis ?? [],
      cargosDisponiveis: raw?.meta?.cargosDisponiveis ?? [],
      lotesDisponiveis: (raw?.meta?.lotesDisponiveis ?? []).map((lote: any) => ({
        mes: Number(lote?.mes ?? 0),
        ano: Number(lote?.ano ?? 0),
        label: lote?.label ?? '',
      })),
      periodoInicio: raw?.meta?.periodoInicio ?? null,
      periodoFim: raw?.meta?.periodoFim ?? null,
    },
    summary: {
      totalColaboradores: Number(raw?.summary?.totalColaboradores ?? 0),
      ativosAgora: Number(raw?.summary?.ativosAgora ?? 0),
      payrollTotal: Number(raw?.summary?.payrollTotal ?? 0),
      salarioMedio: Number(raw?.summary?.salarioMedio ?? 0),
      feriasAtual: Number(raw?.summary?.feriasAtual ?? 0),
      admitidosPeriodo: Number(raw?.summary?.admitidosPeriodo ?? 0),
      desligadosPeriodo: Number(raw?.summary?.desligadosPeriodo ?? 0),
      turnoverPercentual: Number(raw?.summary?.turnoverPercentual ?? 0),
      variacaoHeadcountPercentual: raw?.summary?.variacaoHeadcountPercentual != null
        ? Number(raw.summary.variacaoHeadcountPercentual)
        : null,
      variacaoPayrollPercentual: raw?.summary?.variacaoPayrollPercentual != null
        ? Number(raw.summary.variacaoPayrollPercentual)
        : null,
      porCategoriaAtual: normalizeRHIndicadorPorCategoria(raw?.summary?.porCategoriaAtual),
    },
    series: (raw?.series ?? []).map((ponto: any) => ({
      mes: Number(ponto?.mes ?? 0),
      ano: Number(ponto?.ano ?? 0),
      label: ponto?.label ?? '',
      headcount: Number(ponto?.headcount ?? 0),
      payroll: Number(ponto?.payroll ?? 0),
      admitidos: Number(ponto?.admitidos ?? 0),
      desligados: Number(ponto?.desligados ?? 0),
      porCategoria: normalizeRHIndicadorPorCategoria(ponto?.porCategoria),
    })),
    movimentacoes: (raw?.movimentacoes ?? []).map((item: any) => ({
      tipo: item?.tipo === 'DESLIGADO' ? 'DESLIGADO' : 'ADMITIDO',
      mes: Number(item?.mes ?? 0),
      ano: Number(item?.ano ?? 0),
      label: item?.label ?? '',
      nome: item?.nome ?? '',
      cargo: item?.cargo ?? '',
      filial: item?.filial ?? '',
      categoria: item?.categoria ?? '',
      situacao: item?.situacao ?? '',
      dataAdmissao: item?.dataAdmissao ?? null,
    })),
  };
}

function buildRHIndicadorQueryParams(params: RHIndicadorQueryParams = {}) {
  const query = new URLSearchParams();
  if (params.start) query.set('start', params.start);
  if (params.end) query.set('end', params.end);
  if (params.meses?.length) query.set('meses', params.meses.join(','));
  if (params.filial && params.filial !== 'Todas') query.set('filial', params.filial);
  params.cargos?.forEach((cargo) => query.append('cargo', cargo));
  if (params.categoria && params.categoria !== 'Todas') query.set('categoria', params.categoria);
  if (params.situacaoGrupo) query.set('situacaoGrupo', params.situacaoGrupo);
  return query;
}

function buildSgqSatisfacaoIndicadorQueryParams(params: SgqSatisfacaoIndicadorQueryParams = {}) {
  const query: Record<string, string> = {};
  if (params.filial) query.filial = params.filial;
  if (params.motorista) query.motorista = params.motorista;
  if (params.dataInicio) query.dataInicio = params.dataInicio;
  if (params.dataFim) query.dataFim = params.dataFim;
  if (params.cliente) query.cliente = params.cliente;
  if (params.cte) query.cte = params.cte;
  if (params.avaliacao) query.avaliacao = params.avaliacao;
  if (params.page) query.page = String(params.page);
  if (params.pageSize) query.page_size = String(params.pageSize);
  return query;
}

function buildCashflowQueryParams(params: CashflowQueryParams = {}) {
  const query: Record<string, string> = {};
  if (params.position) query.position = params.position;
  if (params.start) query.start = params.start;
  if (params.end) query.end = params.end;
  if (params.filial && params.filial !== 'Todas') query.filial = params.filial;
  if (params.gerencialDate) query.gerencialDate = params.gerencialDate;
  if (params.accounts !== undefined) query.accounts = params.accounts;
  if (params.includeLimit === false) query.includeLimit = 'false';
  return query;
}

function listFromResponse<T>(data: unknown, normalizer: (raw: any) => T): T[] {
  const list = Array.isArray(data) ? data : ((data as { results?: unknown[] })?.results ?? []);
  return list.map(normalizer);
}

function buildReportQueryParams(params: ReportQueryParams = {}) {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.pageSize) query.page_size = params.pageSize;
  if (params.search) query.search = params.search;
  if (params.filial) query.filial = params.filial;
  if (params.party) query.party = params.party;
  if (params.tipo) query.tipo = params.tipo;
  return query;
}

function buildBillingQueryParams(params: BillingQueryParams = {}) {
  const query: Record<string, string | number | boolean> = {};
  if (params.page) query.page = params.page;
  if (params.pageSize) query.page_size = params.pageSize;
  if (params.search) query.search = params.search;
  if (params.branch) query.branch = params.branch;
  if (params.startDate) query.start_date = params.startDate;
  if (params.endDate) query.end_date = params.endDate;
  if (params.export) query.export = true;
  return query;
}

function buildAdjustmentQueryParams(params: AdjustmentQueryParams = {}) {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.pageSize) query.page_size = params.pageSize;
  if (params.search) query.search = params.search;
  if (params.date) query.date = params.date;
  if (params.type) query.type = params.type;
  return query;
}

function buildUserQueryParams(params: UserQueryParams = {}) {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.pageSize) query.page_size = params.pageSize;
  if (params.search) query.search = params.search;
  if (params.roleId) query.roleId = params.roleId;
  if (params.status) query.status = params.status;
  return query;
}

function buildAuditLogQueryParams(params: AuditLogQueryParams = {}) {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.pageSize) query.page_size = params.pageSize;
  if (params.search) query.search = params.search;
  if (params.action) query.action = params.action;
  if (params.dateFrom) query.dateFrom = params.dateFrom;
  if (params.dateTo) query.dateTo = params.dateTo;
  return query;
}

function buildBalanceHistoryQueryParams(params: BalanceHistoryQueryParams = {}) {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.pageSize) query.page_size = params.pageSize;
  if (params.search) query.search = params.search;
  if (params.bank) query.bank = params.bank;
  if (params.type) query.type = params.type;
  if (params.accountId) query.account_id = params.accountId;
  return query;
}

function buildProtocoloQueryParams(params: ProtocoloQueryParams = {}) {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.pageSize) query.page_size = params.pageSize;
  if (params.cliente) query.cliente = params.cliente;
  if (params.data) query.data = params.data;
  if (params.protocoloId) query.protocoloId = params.protocoloId;
  if (params.notaFiscal) query.notaFiscal = params.notaFiscal;
  if (params.usuario) query.usuario = params.usuario;
  if (params.ordering) query.ordering = params.ordering;
  return query;
}

function buildSgqPesquisaQueryParams(params: SgqPesquisaQueryParams = {}) {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.pageSize) query.page_size = params.pageSize;
  if (params.search) query.search = params.search;
  if (params.cliente) query.cliente = params.cliente;
  if (params.motorista) query.motorista = params.motorista;
  if (params.criadoPor) query.criadoPor = params.criadoPor;
  if (params.avaliacao) query.avaliacao = params.avaliacao;
  if (params.dataInicio) query.dataInicio = params.dataInicio;
  if (params.dataFim) query.dataFim = params.dataFim;
  if (params.ordering) query.ordering = params.ordering;
  return query;
}

function paginatedFromResponse<T>(data: unknown, normalizer: (raw: any) => T): PaginatedResponse<T> {
  if (Array.isArray(data)) {
    const results = data.map(normalizer);
    return { results, count: results.length, next: null, previous: null };
  }
  const body = data as { results?: unknown[]; count?: number; next?: string | null; previous?: string | null };
  return {
    results: (body.results ?? []).map(normalizer),
    count: Number(body.count ?? 0),
    next: body.next ?? null,
    previous: body.previous ?? null,
  };
}

const sleep = (ms: number) => new Promise<void>((resolve) => { setTimeout(resolve, ms); });

function normalizeImportResult(raw: any, type: ReportImportType, fileName = ''): ReportImportResult {
  const issues = Array.isArray(raw?.issues) ? raw.issues : [];
  if (issues.length === 0 && raw?.detail) {
    issues.push({ severity: 'error', message: String(raw.detail) });
  }
  return {
    type,
    fileName: raw?.fileName ?? fileName,
    success: raw?.success === true,
    rowCount: Number(raw?.rowCount ?? 0),
    skippedRows: Number(raw?.skippedRows ?? 0),
    issues,
    data: [],
  };
}

function mapTipoGeneralidade(raw: unknown, fallback: TipoGeneralidadeComercial): TipoGeneralidadeComercial {
  if (raw === 'frete' || raw === 'distribuicao' || raw === 'armazenagem' || raw === 'op_portuaria') return raw;
  if (raw === 'transferencia_armazenagem') return 'frete';
  return fallback;
}

function normalizeCatalogoGeneralidades(
  data: any,
  tipo: TipoGeneralidadeComercial,
  clienteId?: string | null,
): CatalogoGeneralidadesComercial {
  return {
    clienteId: data?.clienteId ? String(data.clienteId) : clienteId || null,
    tipo: mapTipoGeneralidade(data?.tipo, tipo),
    origem: data?.origem === 'cliente' ? 'cliente' : 'padrao',
    items: Array.isArray(data?.items) ? data.items : [],
    clientesComCatalogo: Array.isArray(data?.clientesComCatalogo)
      ? data.clientesComCatalogo.map((item: { id?: string; nome?: string }) => ({
        id: String(item.id ?? ''),
        nome: String(item.nome ?? ''),
      })).filter((item: { id: string; nome: string }) => item.id)
      : [],
  };
}

function normalizeParametrosComercial(data: any): ParametrosComercial {
  const asList = (value: unknown): string[] => (
    Array.isArray(value)
      ? value.map((item) => String(item ?? '').trim()).filter(Boolean)
      : []
  );
  return {
    validades: asList(data?.validades),
    validadePadrao: String(data?.validadePadrao ?? '').trim(),
    vigencias: asList(data?.vigencias),
    vigenciaPadrao: String(data?.vigenciaPadrao ?? '').trim(),
    prazosFaturamento: asList(data?.prazosFaturamento),
    faturamentoPadrao: String(data?.faturamentoPadrao ?? '').trim(),
    logoPdfUrl: data?.logoPdfUrl ? String(data.logoPdfUrl) : null,
    logoEmailUrl: data?.logoEmailUrl ? String(data.logoEmailUrl) : null,
    atualizadoEm: data?.atualizadoEm ? String(data.atualizadoEm) : undefined,
  };
}

function mapTabelaFreteLinha(raw: any): TabelaFreteLinha {
  return {
    id: String(raw.id),
    tabelaId: raw.tabelaId != null ? String(raw.tabelaId) : undefined,
    ordem: raw.ordem,
    origem: raw.origem ?? '',
    entrega: raw.entrega ?? '',
    veiculo: raw.veiculo ?? '',
    tarifaFrete: raw.tarifaFrete ?? null,
    pedagio: raw.pedagio ?? null,
    adValorem: raw.adValorem ?? '',
    gris: raw.gris ?? '',
    icms: raw.icms ?? '',
    prazoDias: raw.prazoDias ?? '',
    totalEstimado: raw.totalEstimado ?? null,
  };
}

function mapSimulacaoTabelaFrete(raw: Record<string, unknown>): TabelaFreteSimulacaoResult {
  const icmsRaw = raw.icms as Record<string, unknown> | null | undefined;
  let icms: TabelaFreteSimulacaoResult['icms'] = null;
  if (icmsRaw != null && typeof icmsRaw === 'object' && !Array.isArray(icmsRaw)) {
    icms = {
      ufOrigem: String(icmsRaw.ufOrigem ?? icmsRaw.uf_origem ?? ''),
      ufDestino: String(icmsRaw.ufDestino ?? icmsRaw.uf_destino ?? ''),
      tipo: icmsRaw.tipo === 'interno' ? 'interno' : 'interestadual',
      aliquotaPercent: Number(icmsRaw.aliquotaPercent ?? icmsRaw.aliquota_percent ?? 0),
      valor: String(icmsRaw.valor ?? '0.00'),
      totalComIcms: String(icmsRaw.totalComIcms ?? icmsRaw.total_com_icms ?? raw.total ?? '0.00'),
      incluiPedagioNaBase: icmsRaw.incluiPedagioNaBase !== false && icmsRaw.inclui_pedagio_na_base !== false,
    };
  }

  return {
    km: Number(raw.km ?? 0),
    pesoKg: Number(raw.pesoKg ?? raw.peso_kg ?? 0),
    modalidade: String(raw.modalidade ?? 'fracionado'),
    faixaKm: raw.faixaKm as TabelaFreteSimulacaoResult['faixaKm'],
    bandaPeso: raw.bandaPeso as TabelaFreteSimulacaoResult['bandaPeso'],
    tarifa: raw.tarifa as TabelaFreteSimulacaoResult['tarifa'],
    fretePeso: String(raw.fretePeso ?? raw.frete_peso ?? '0.00'),
    freteMinimo: String(raw.freteMinimo ?? raw.frete_minimo ?? '0.00'),
    freteBase: String(raw.freteBase ?? raw.frete_base ?? '0.00'),
    pedagio: String(raw.pedagio ?? '0.00'),
    grisAdvUnificado: Boolean(raw.grisAdvUnificado ?? raw.gris_adv_unificado),
    grisAdv: raw.grisAdv != null ? String(raw.grisAdv) : raw.gris_adv != null ? String(raw.gris_adv) : null,
    gris: String(raw.gris ?? '0.00'),
    adv: String(raw.adv ?? '0.00'),
    subtotal: String(raw.subtotal ?? '0.00'),
    valorPorKm: String(raw.valorPorKm ?? raw.valor_por_km ?? '0.00'),
    total: String(raw.total ?? '0.00'),
    prazoDias: Number(raw.prazoDias ?? raw.prazo_dias ?? 0),
    icms,
  };
}

function mapTabelaFrete(raw: any): TabelaFrete {
  return {
    id: String(raw.id),
    nome: raw.nome ?? '',
    codigo: raw.codigo ?? '',
    revisao: Number(raw.revisao ?? 1),
    vigenciaInicio: raw.vigenciaInicio ?? null,
    vigenciaFim: raw.vigenciaFim ?? null,
    status: raw.status === 'publicada' || raw.status === 'expirada' || raw.status === 'arquivada'
      ? raw.status
      : 'rascunho',
    observacoes: raw.observacoes ?? '',
    tipo: raw.tipo === 'distribuicao' ? 'distribuicao' : 'transferencia',
    clienteIds: Array.isArray(raw.clienteIds)
      ? raw.clienteIds.map((id: unknown) => String(id))
      : raw.clienteId != null && raw.clienteId !== ''
        ? [String(raw.clienteId)]
        : [],
    clientesNomes: Array.isArray(raw.clientesNomes)
      ? raw.clientesNomes.map((nome: unknown) => String(nome))
      : raw.clienteNome
        ? [String(raw.clienteNome)]
        : [],
    criadoPorNome: raw.criadoPorNome ?? '',
    atualizadoPorNome: raw.atualizadoPorNome ?? '',
    config: raw.config,
    faixas: Array.isArray(raw.faixas) ? raw.faixas : undefined,
    linhas: Array.isArray(raw.linhas) ? raw.linhas.map(mapTabelaFreteLinha) : undefined,
    linhasCount: Number(raw.linhasCount ?? raw.linhas?.length ?? 0),
    dataCriacao: raw.dataCriacao,
    dataAtualizacao: raw.dataAtualizacao,
  };
}

function normalizarSecoesTermo(valor: unknown): CamiloTermoSecao[] {
  if (!Array.isArray(valor)) return [];
  return valor
    .map((item) => {
      const secao = item && typeof item === 'object' ? item as { titulo?: unknown; texto?: unknown } : {};
      return {
        titulo: typeof secao.titulo === 'string' ? secao.titulo : '',
        texto: typeof secao.texto === 'string' ? secao.texto : '',
      };
    })
    .filter((item) => item.titulo || item.texto);
}

function normalizarTermoVersao(data: any): CamiloTermoVersao {
  return {
    versao: typeof data?.versao === 'string' ? data.versao : 'v1',
    titulo: typeof data?.titulo === 'string' ? data.titulo : 'Termo de uso do Camilo IA',
    introducao: typeof data?.introducao === 'string' ? data.introducao : '',
    assinatura: typeof data?.assinatura === 'string' ? data.assinatura : '',
    declaracao: typeof data?.declaracao === 'string' ? data.declaracao : 'Li e concordo com o termo de uso do Camilo IA.',
    secoes: normalizarSecoesTermo(data?.secoes),
  };
}

function textosDaAta(valor: unknown): string[] {
  if (!Array.isArray(valor)) return [];
  return valor.filter((item): item is string => typeof item === 'string' && item.trim() !== '').map((item) => item.trim());
}

function normalizarCamiloAta(raw: unknown): CamiloAta | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const ata = raw as Record<string, unknown>;
  if (typeof ata.titulo !== 'string' || !ata.titulo.trim()) return undefined;
  const documentos = Array.isArray(ata.documentos)
    ? ata.documentos.flatMap((item) => {
      if (!item || typeof item !== 'object') return [];
      const doc = item as { titulo?: unknown; relacao?: unknown };
      if (typeof doc.titulo !== 'string' || !doc.titulo.trim()) return [];
      return [{
        titulo: doc.titulo.trim(),
        relacao: typeof doc.relacao === 'string' ? doc.relacao.trim() : '',
      }];
    })
    : [];
  return {
    titulo: ata.titulo.trim(),
    data: typeof ata.data === 'string' ? ata.data : '',
    participantes: textosDaAta(ata.participantes),
    resumo: typeof ata.resumo === 'string' ? ata.resumo.trim() : '',
    registro: textosDaAta(ata.registro),
    assuntos: textosDaAta(ata.assuntos),
    deliberacoes: textosDaAta(ata.deliberacoes),
    documentos,
    consideracoes: textosDaAta(ata.consideracoes),
    aviso: typeof ata.aviso === 'string' ? ata.aviso.trim() : '',
  };
}

function numeroOuNulo(valor: unknown): number | null {
  if (valor === null || valor === undefined || valor === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function cteRecebidoFromApi(raw: any): CteRecebido {
  const componentes = Array.isArray(raw?.componentesFrete) ? raw.componentesFrete : [];
  const notas = Array.isArray(raw?.notasFiscais) ? raw.notasFiscais : [];
  return {
    id: Number(raw.id),
    numero: String(raw.numero ?? ''),
    serie: String(raw.serie ?? ''),
    emissao: String(raw.emissao ?? ''),
    cfop: String(raw.cfop ?? ''),
    naturezaOperacao: String(raw.naturezaOperacao ?? ''),
    protocolo: String(raw.protocolo ?? ''),
    situacao: String(raw.situacao ?? ''),
    autorizadoEm: raw.autorizadoEm ? String(raw.autorizadoEm) : null,
    modal: String(raw.modal ?? ''),
    tipoCte: String(raw.tipoCte ?? ''),
    tipoServico: String(raw.tipoServico ?? ''),
    emitente: String(raw.emitente ?? ''),
    emitenteDocumento: String(raw.emitenteDocumento ?? ''),
    emitenteIe: String(raw.emitenteIe ?? ''),
    emitenteFantasia: String(raw.emitenteFantasia ?? ''),
    emitenteEndereco: String(raw.emitenteEndereco ?? ''),
    emitenteFone: String(raw.emitenteFone ?? ''),
    remetente: String(raw.remetente ?? ''),
    remetenteDocumento: String(raw.remetenteDocumento ?? ''),
    remetenteIe: String(raw.remetenteIe ?? ''),
    remetenteEndereco: String(raw.remetenteEndereco ?? ''),
    remetenteFone: String(raw.remetenteFone ?? ''),
    remetenteEmail: String(raw.remetenteEmail ?? ''),
    destinatario: String(raw.destinatario ?? ''),
    destinatarioDocumento: String(raw.destinatarioDocumento ?? ''),
    destinatarioIe: String(raw.destinatarioIe ?? ''),
    destinatarioEndereco: String(raw.destinatarioEndereco ?? ''),
    destinatarioFone: String(raw.destinatarioFone ?? ''),
    destinatarioEmail: String(raw.destinatarioEmail ?? ''),
    tomador: String(raw.tomador ?? ''),
    origem: String(raw.origem ?? ''),
    destino: String(raw.destino ?? ''),
    produto: String(raw.produto ?? ''),
    embalagem: String(raw.embalagem ?? ''),
    pesoKg: Number(raw.pesoKg ?? 0),
    volumes: numeroOuNulo(raw.volumes),
    valorCarga: Number(raw.valorCarga ?? 0),
    previsaoEntrega: raw.previsaoEntrega ? String(raw.previsaoEntrega) : null,
    notasFiscais: notas.map((item: unknown) => String(item ?? '')).filter(Boolean),
    observacao: String(raw.observacao ?? ''),
    frete: Number(raw.frete ?? 0),
    valorReceber: numeroOuNulo(raw.valorReceber),
    componentesFrete: componentes.map((item: { nome?: unknown; valor?: unknown }) => ({
      nome: String(item?.nome ?? ''),
      valor: Number(item?.valor ?? 0),
    })).filter((item: { nome: string }) => item.nome),
    icmsCst: String(raw.icmsCst ?? ''),
    icmsBase: numeroOuNulo(raw.icmsBase),
    icmsAliquota: numeroOuNulo(raw.icmsAliquota),
    icmsValor: numeroOuNulo(raw.icmsValor),
    totalTributos: numeroOuNulo(raw.totalTributos),
    chave: String(raw.chave ?? ''),
  };
}

function normalizarMeuTermo(data: any): CamiloMeuTermo {
  return {
    ...normalizarTermoVersao(data),
    aceito: Boolean(data?.aceito),
    id: typeof data?.id === 'string' ? data.id : undefined,
    nome: typeof data?.nome === 'string' ? data.nome : undefined,
    username: typeof data?.username === 'string' ? data.username : undefined,
    aceitoEm: typeof data?.aceitoEm === 'string' ? data.aceitoEm : undefined,
  };
}

export const apiService = {
  getToken: (): string | null => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clearToken: (): void => localStorage.removeItem(TOKEN_KEY),

  /** Revoga a sessão no servidor (web e app) e limpa o token local. */
  async logout(): Promise<void> {
    try {
      if (apiService.getToken()) {
        await api.post('/api/auth/logout/');
      }
    } catch {
      // Sem rede ou sessão já inválida: segue com limpeza local.
    } finally {
      apiService.clearToken();
    }
  },

  async pollCeleryTask<T>(taskId: string, maxAttempts = 180, intervalMs = 1000): Promise<T> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const { data } = await api.get(`/api/financeiro/tasks/${taskId}/`);
      if (data.status === 'SUCCESS') {
        return data.result as T;
      }
      if (data.status === 'FAILURE') {
        throw new Error(data.error ?? 'Falha ao processar a tarefa.');
      }
      await sleep(intervalMs);
    }
    throw new Error('Tempo esgotado aguardando processamento do arquivo.');
  },

  async login(username: string, password: string): Promise<User | null> {
    try {
      const { data } = await api.post('/api/auth/login/', { username, password });
      apiService.setToken(data.token);
      return normalizeUser(data.user);
    } catch (err) {
      if (axios.isAxiosError(err) && !err.response) {
        throw new Error('SERVER_OFFLINE');
      }
      const httpStatus = axios.isAxiosError(err) ? (err.response?.status ?? 0) : 0;
      if (httpStatus === 404 || httpStatus === 502 || httpStatus === 503 || httpStatus === 504) {
        throw new Error('SERVER_OFFLINE');
      }
      if (httpStatus >= 500) {
        throw new Error('LOGIN_SERVER_ERROR');
      }
      return null;
    }
  },

  async getProfile(): Promise<User | null> {
    if (!apiService.getToken()) return null;
    try {
      const { data } = await api.get('/api/auth/profile/');
      return normalizeUser(data);
    } catch {
      apiService.clearToken();
      return null;
    }
  },

  async getUsers(params: UserQueryParams = {}): Promise<PaginatedResponse<User>> {
    const { data } = await api.get('/api/auth/users/', { params: buildUserQueryParams(params) });
    const rawResults = Array.isArray(data) ? data : (data.results ?? []);
    return {
      results: rawResults.map(normalizeUser),
      count: Array.isArray(data) ? rawResults.length : (data.count ?? rawResults.length),
      next: Array.isArray(data) ? null : (data.next ?? null),
      previous: Array.isArray(data) ? null : (data.previous ?? null),
    };
  },

  async createUser(userData: any): Promise<User> {
    const { data } = await api.post('/api/auth/users/', userData);
    return normalizeUser(data);
  },

  async updateUser(id: string, userData: any): Promise<User> {
    const { data } = await api.patch(`/api/auth/users/${id}/`, userData);
    return normalizeUser(data);
  },

  async getIndicadorFiliaisOpcoes(): Promise<Record<string, string[]>> {
    const { data } = await api.get('/api/auth/users/indicador-filiais-opcoes/');
    return data && typeof data === 'object' ? data : {};
  },

  async deleteUser(id: string): Promise<void> {
    await api.delete(`/api/auth/users/${id}/`);
  },

  async toggleUserStatus(id: string): Promise<string> {
    const { data } = await api.post(`/api/auth/users/${id}/toggle_status/`);
    return data.status as string;
  },

  async forcePasswordChange(id: string): Promise<void> {
    await api.post(`/api/auth/users/${id}/force-password-change/`);
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<User> {
    const { data } = await api.post('/api/auth/profile/change-password/', payload);
    if (typeof data?.token === 'string' && data.token) {
      apiService.setToken(data.token);
    }
    return normalizeUser(data);
  },

  async getNotificacoes(params: { page?: number; pageSize?: number } = {}): Promise<PaginatedResponse<Notificacao>> {
    const { data } = await api.get('/api/notificacoes/', {
      params: { page: params.page ?? 1, page_size: params.pageSize ?? 20 },
    });
    return {
      results: data.results ?? [],
      count: data.count ?? 0,
      next: data.next ?? null,
      previous: data.previous ?? null,
    };
  },

  async getNotificacoesNaoLidas(): Promise<number> {
    const { data } = await api.get('/api/notificacoes/nao-lidas/');
    return Number(data.total ?? 0);
  },

  async marcarNotificacaoLida(id: string): Promise<Notificacao> {
    const { data } = await api.post(`/api/notificacoes/${id}/lida/`);
    return data;
  },

  async marcarTodasNotificacoesLidas(): Promise<number> {
    const { data } = await api.post('/api/notificacoes/marcar-todas-lidas/');
    return Number(data.atualizadas ?? 0);
  },

  async getPushNotificacoesConfig(): Promise<PushNotificacoesConfig> {
    const { data } = await api.get('/api/notificacoes/push/config/');
    return { habilitado: Boolean(data.habilitado), publicKey: String(data.publicKey ?? '') };
  },

  async inscreverPushNotificacoes(payload: PushInscricaoPayload): Promise<void> {
    await api.post('/api/notificacoes/push/inscrever/', payload);
  },

  async cancelarPushNotificacoes(endpoint: string): Promise<void> {
    await api.post('/api/notificacoes/push/cancelar/', { endpoint });
  },

  async getRoles(): Promise<Role[]> {
    const { data } = await api.get('/api/auth/roles/');
    const list = Array.isArray(data) ? data : (data.results ?? []);
    return list.map((raw: any) => ({
      id: String(raw.id),
      name: raw.name,
      description: raw.description ?? '',
      permissions: raw.permissions ?? [],
    }));
  },

  async getCtesRecebidos(params: CteRecebidoQueryParams = {}): Promise<PaginatedResponse<CteRecebido>> {
    const query: Record<string, string | number> = {};
    if (params.page) query.page = params.page;
    if (params.pageSize) query.page_size = params.pageSize;
    if (params.search) query.search = params.search;
    const { data } = await api.get('/api/integracoes/ctes/', { params: query });
    return paginatedFromResponse(data, cteRecebidoFromApi);
  },

  async importarCteXml(arquivos: File[]): Promise<CteImportacaoResultado> {
    const form = new FormData();
    arquivos.forEach((arquivo) => form.append('files', arquivo));
    const { data } = await api.post('/api/integracoes/ctes/importar/', form);
    return {
      importados: Array.isArray(data?.importados) ? data.importados.map(cteRecebidoFromApi) : [],
      duplicados: Array.isArray(data?.duplicados) ? data.duplicados : [],
      erros: Array.isArray(data?.erros) ? data.erros : [],
    };
  },

  async getAuditLogs(params: AuditLogQueryParams = {}): Promise<PaginatedResponse<SystemLog>> {
    const { data } = await api.get('/api/audit/logs/', { params: buildAuditLogQueryParams(params) });
    const rawResults = Array.isArray(data) ? data : (data.results ?? []);
    const results: SystemLog[] = rawResults.map((raw: any) => ({
      id: String(raw.id),
      userId: raw.userId ?? '',
      username: raw.username ?? '',
      action: raw.action,
      details: raw.details ?? '',
      timestamp: raw.timestamp,
    }));
    return {
      results,
      count: Array.isArray(data) ? results.length : (data.count ?? results.length),
      next: Array.isArray(data) ? null : (data.next ?? null),
      previous: Array.isArray(data) ? null : (data.previous ?? null),
    };
  },

  async reciclarLogs(payload: ReciclarLogsPayload): Promise<{ removed: number }> {
    const { data } = await api.post('/api/audit/logs/reciclar/', payload);
    return { removed: Number(data?.removed ?? 0) };
  },

  async getAuditLogFacets(): Promise<AuditLogFacets> {
    const { data } = await api.get('/api/audit/logs/facets/');
    return { actions: data.actions ?? [] };
  },

  // ─── Financeiro — Relatórios (Django API + SQLite/PostgreSQL) ────────────────

  async getReportBatches(): Promise<ReportBatchesResponse> {
    const { data } = await api.get('/api/financeiro/batches/');
    const list = Array.isArray(data) ? data : (data.results ?? []);
    return {
      maxBatches: Number((data as { maxBatches?: number }).maxBatches ?? list.length),
      results: list.map(normalizeReportBatch),
    };
  },

  async prepareReportImport(): Promise<ReportBatch> {
    const { data } = await api.post('/api/financeiro/batches/prepare_import/');
    return normalizeReportBatch(data);
  },

  async getPagarReport(params: ReportQueryParams = {}): Promise<PaginatedResponse<PagarRow>> {
    const { data } = await api.get('/api/financeiro/reports/pagar/', { params: buildReportQueryParams(params) });
    return paginatedFromResponse(data, normalizePagarRow);
  },

  async getReceberReport(params: ReportQueryParams = {}): Promise<PaginatedResponse<ReceberRow>> {
    const { data } = await api.get('/api/financeiro/reports/receber/', { params: buildReportQueryParams(params) });
    return paginatedFromResponse(data, normalizeReceberRow);
  },

  async getAgingReport(params: ReportQueryParams = {}): Promise<PaginatedResponse<AgingRow>> {
    const { data } = await api.get('/api/financeiro/reports/aging/', { params: buildReportQueryParams(params) });
    return paginatedFromResponse(data, normalizeAgingRow);
  },

  async getReportFacets(reportType: 'pagar' | 'receber' | 'aging'): Promise<ReportFacets> {
    const { data } = await api.get(`/api/financeiro/reports/${reportType}/facets/`);
    return {
      filiais: data.filiais ?? [],
      parties: data.parties ?? [],
      tipos: data.tipos ?? [],
    };
  },

  async getPrAnalysis(): Promise<PrAnalysisResponse> {
    const { data } = await api.get('/api/financeiro/reports/analise-prs/');
    return data;
  },

  async getPagarDiffAnalysis(params: PagarDiffQueryParams = {}): Promise<PagarDiffResponse> {
    const { data } = await api.get('/api/financeiro/reports/pagar/diff/', { params });
    return data;
  },

  async prAction(payload: { ids: number[]; action: 'ignore' | 'restore' }): Promise<{ message: string; updated: number }> {
    const { data } = await api.post('/api/financeiro/reports/pr-action/', payload);
    return data;
  },

  async importReport(batchId: string, type: ReportImportType, file: File): Promise<ReportImportResult> {
    const form = new FormData();
    form.append('type', type);
    form.append('file', file);
    try {
      const response = await api.post(`/api/financeiro/batches/${batchId}/import_report/`, form, {
        timeout: 120000,
        validateStatus: (s) => s === 200 || s === 202 || s === 400 || s === 500,
      });
      const { data, status: httpStatus } = response;
      if (httpStatus === 202 && data.taskId) {
        const result = await this.pollCeleryTask<Record<string, unknown>>(data.taskId);
        return normalizeImportResult(result, type, file.name);
      }
      return normalizeImportResult(data, type, file.name);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data) {
        return normalizeImportResult(err.response.data, type, file.name);
      }
      if (axios.isAxiosError(err) && !err.response) {
        return normalizeImportResult(
          { detail: err.message?.includes('Tempo esgotado')
            ? err.message
            : 'Servidor indisponível ou tempo esgotado. Verifique se o backend está rodando.' },
          type,
          file.name,
        );
      }
      throw err;
    }
  },

  async finalizeReportBatch(batchId: string): Promise<ReportBatch> {
    const { data } = await api.post(`/api/financeiro/batches/${batchId}/finalize/`);
    return normalizeReportBatch(data);
  },

  // ─── Financeiro — Faturamento, Ajustes, Saldos (Django API) ─────────────────

  async getBillingRecords(params: BillingQueryParams = {}): Promise<PaginatedResponse<BillingRecord>> {
    const { data } = await api.get('/api/financeiro/billing/', {
      params: buildBillingQueryParams(params),
    });
    return paginatedFromResponse(data, normalizeBillingRecord);
  },

  async importBillingXml(file: File): Promise<{
    success: boolean;
    rowCount: number;
    totalValue: number;
    totalNotes: number;
    dates: string[];
    detail?: string;
  }> {
    const form = new FormData();
    form.append('file', file);
    const response = await api.post('/api/financeiro/billing/import_xml/', form, {
      timeout: 120000,
      validateStatus: (s) => s === 200 || s === 202 || s === 400,
    });
    const { data, status: httpStatus } = response;
    if (httpStatus === 202 && data.taskId) {
      return this.pollCeleryTask(data.taskId);
    }
    return data;
  },

  async createBillingRecord(payload: Omit<BillingRecord, 'id' | 'trend'>): Promise<BillingRecord> {
    const { data } = await api.post('/api/financeiro/billing/', payload);
    return normalizeBillingRecord(data);
  },

  async updateBillingRecord(id: number, payload: Partial<Omit<BillingRecord, 'id'>>): Promise<BillingRecord> {
    const { data } = await api.patch(`/api/financeiro/billing/${id}/`, payload);
    return normalizeBillingRecord(data);
  },

  async deleteBillingRecord(id: number): Promise<void> {
    await api.delete(`/api/financeiro/billing/${id}/`);
  },

  async getMetasFaturamento(ano: number): Promise<MetaFaturamentoConfigResponse> {
    const { data } = await api.get('/api/logistica/metas-faturamento/', { params: { ano } });
    return data as MetaFaturamentoConfigResponse;
  },

  async saveMetasFaturamento(payload: MetaFaturamentoConfigPayload): Promise<MetaFaturamentoConfigResponse> {
    const { data } = await api.put('/api/logistica/metas-faturamento/', payload);
    return data as MetaFaturamentoConfigResponse;
  },

  async getCashAdjustments(params: AdjustmentQueryParams = {}): Promise<PaginatedResponse<CashAdjustment>> {
    const { data } = await api.get('/api/financeiro/adjustments/', { params: buildAdjustmentQueryParams(params) });
    return paginatedFromResponse(data, normalizeCashAdjustment);
  },

  async createCashAdjustment(payload: Omit<CashAdjustment, 'id'>): Promise<CashAdjustment> {
    const { data } = await api.post('/api/financeiro/adjustments/', payload);
    return normalizeCashAdjustment(data);
  },

  async updateCashAdjustment(id: number, payload: Partial<Omit<CashAdjustment, 'id'>>): Promise<CashAdjustment> {
    const { data } = await api.patch(`/api/financeiro/adjustments/${id}/`, payload);
    return normalizeCashAdjustment(data);
  },

  async deleteCashAdjustment(id: number): Promise<void> {
    await api.delete(`/api/financeiro/adjustments/${id}/`);
  },

  async getCaixinhaLancamentos(params: CaixinhaQueryParams = {}): Promise<PaginatedResponse<CaixinhaLancamento>> {
    const query = buildAdjustmentQueryParams(params);
    if (params.ordering) query.ordering = params.ordering;
    const { data } = await api.get('/api/financeiro/caixinha/', { params: query });
    return paginatedFromResponse(data, normalizeCaixinhaLancamento);
  },

  async getCaixinhaResumo(): Promise<CaixinhaResumo> {
    const { data } = await api.get('/api/financeiro/caixinha/resumo/');
    return normalizeCaixinhaResumo(data);
  },

  async getCaixinhaExtrato(startDate: string, endDate: string): Promise<CaixinhaExtrato> {
    const { data } = await api.get('/api/financeiro/caixinha/extrato/', {
      params: { start_date: startDate, end_date: endDate },
    });
    return {
      startDate: data.startDate,
      endDate: data.endDate,
      saldoAnterior: Number(data.saldoAnterior ?? 0),
      totalEntradas: Number(data.totalEntradas ?? 0),
      totalSaidas: Number(data.totalSaidas ?? 0),
      saldoFinal: Number(data.saldoFinal ?? 0),
      lancamentos: (data.lancamentos ?? []).map((raw: any) => ({
        ...normalizeCaixinhaLancamento(raw),
        saldo: Number(raw.saldo ?? 0),
      })),
    };
  },

  async createCaixinhaLancamento(payload: Omit<CaixinhaLancamento, 'id' | 'user'>): Promise<CaixinhaLancamento> {
    const { data } = await api.post('/api/financeiro/caixinha/', payload);
    return normalizeCaixinhaLancamento(data);
  },

  async updateCaixinhaLancamento(id: number, payload: Partial<Omit<CaixinhaLancamento, 'id' | 'user'>>): Promise<CaixinhaLancamento> {
    const { data } = await api.patch(`/api/financeiro/caixinha/${id}/`, payload);
    return normalizeCaixinhaLancamento(data);
  },

  async deleteCaixinhaLancamento(id: number): Promise<void> {
    await api.delete(`/api/financeiro/caixinha/${id}/`);
  },

  async getCaixinhaDescricoes(): Promise<CaixinhaDescricao[]> {
    const { data } = await api.get('/api/financeiro/caixinha/descricoes/');
    const rows = Array.isArray(data) ? data : data.results ?? [];
    return rows.map(normalizeCaixinhaDescricao);
  },

  async createCaixinhaDescricao(payload: Omit<CaixinhaDescricao, 'id'>): Promise<CaixinhaDescricao> {
    const { data } = await api.post('/api/financeiro/caixinha/descricoes/', payload);
    return normalizeCaixinhaDescricao(data);
  },

  async updateCaixinhaDescricao(id: number, payload: Partial<Omit<CaixinhaDescricao, 'id'>>): Promise<CaixinhaDescricao> {
    const { data } = await api.patch(`/api/financeiro/caixinha/descricoes/${id}/`, payload);
    return normalizeCaixinhaDescricao(data);
  },

  async deleteCaixinhaDescricao(id: number): Promise<void> {
    await api.delete(`/api/financeiro/caixinha/descricoes/${id}/`);
  },

  // ── Calendário Financeiro ────────────────────────────────────────────────

  async getCalendarSystemEvents(start: string, end: string): Promise<CalendarSystemEventsResponse> {
    const { data } = await api.get('/api/financeiro/calendario/sistema/', { params: { start, end } });
    return {
      batchLabel: data.batchLabel ?? null,
      events: data.events ?? {},
    };
  },

  async getCalendarPersonalEvents(start: string, end: string): Promise<CalendarPersonalEvent[]> {
    const { data } = await api.get('/api/financeiro/calendario/eventos/', { params: { start, end } });
    return (Array.isArray(data) ? data : data.results ?? []) as CalendarPersonalEvent[];
  },

  async createCalendarPersonalEvent(payload: Omit<CalendarPersonalEvent, 'id'>): Promise<CalendarPersonalEvent> {
    const { data } = await api.post('/api/financeiro/calendario/eventos/', payload);
    return data as CalendarPersonalEvent;
  },

  async updateCalendarPersonalEvent(id: number, payload: Partial<Omit<CalendarPersonalEvent, 'id'>>): Promise<CalendarPersonalEvent> {
    const { data } = await api.patch(`/api/financeiro/calendario/eventos/${id}/`, payload);
    return data as CalendarPersonalEvent;
  },

  async deleteCalendarPersonalEvent(id: number): Promise<void> {
    await api.delete(`/api/financeiro/calendario/eventos/${id}/`);
  },

  async getBankAccounts(): Promise<BankAccount[]> {
    const { data } = await api.get('/api/financeiro/bank-accounts/');
    return listFromResponse(data, normalizeBankAccount);
  },

  async getBalanceHistory(params: BalanceHistoryQueryParams = {}): Promise<PaginatedResponse<BalanceHistoryEntry>> {
    const { data } = await api.get('/api/financeiro/balance-history/', { params: buildBalanceHistoryQueryParams(params) });
    return paginatedFromResponse(data, normalizeBalanceHistoryEntry);
  },

  async createBankAccount(payload: Omit<BankAccount, 'id'>): Promise<BankAccount> {
    const { data } = await api.post('/api/financeiro/bank-accounts/', payload);
    return normalizeBankAccount(data);
  },

  async updateBankAccount(id: number, payload: Partial<Omit<BankAccount, 'id'>>): Promise<BankAccount> {
    const { data } = await api.patch(`/api/financeiro/bank-accounts/${id}/`, payload);
    return normalizeBankAccount(data);
  },

  async deleteBankAccount(id: number): Promise<void> {
    await api.delete(`/api/financeiro/bank-accounts/${id}/`);
  },

  async createBalanceHistoryEntry(payload: Omit<BalanceHistoryEntry, 'id'>): Promise<BalanceHistoryEntry> {
    const { data } = await api.post('/api/financeiro/balance-history/', payload);
    return normalizeBalanceHistoryEntry(data);
  },

  async updateBalanceHistoryEntry(id: number, payload: Partial<Omit<BalanceHistoryEntry, 'id'>>): Promise<BalanceHistoryEntry> {
    const { data } = await api.patch(`/api/financeiro/balance-history/${id}/`, payload);
    return normalizeBalanceHistoryEntry(data);
  },

  async deleteBalanceHistoryEntry(id: number): Promise<void> {
    await api.delete(`/api/financeiro/balance-history/${id}/`);
  },

  async syncBankData(accounts: BankAccount[], history: BalanceHistoryEntry[]): Promise<{
    accounts: BankAccount[];
    history: BalanceHistoryEntry[];
  }> {
    const { data } = await api.post('/api/financeiro/bank-data/sync/', { accounts, history });
    return {
      accounts: (data.accounts ?? []).map(normalizeBankAccount),
      history: (data.history ?? []).map(normalizeBalanceHistoryEntry),
    };
  },

  // ─── Indicadores ───────────────────────────────────────────────────────────

  async getIndicadorKpis(): Promise<IndicadorKpi[]> {
    const { data } = await api.get('/api/indicadores/kpis/');
    return listFromResponse(data, normalizeIndicadorKpi);
  },

  async getIndicadorFiliais(): Promise<IndicadorFilialRow[]> {
    const { data } = await api.get('/api/indicadores/filiais/');
    return listFromResponse(data, normalizeIndicadorFilial);
  },

  async getIndicadorCashflow(params: CashflowQueryParams = {}): Promise<CashflowResponse> {
    const { data } = await api.get('/api/indicadores/fluxo-caixa/', {
      params: buildCashflowQueryParams(params),
    });
    return normalizeCashflowResponse(data);
  },

  async getIndicadorCashflowDayDetail(params: CashflowDayDetailParams): Promise<CashflowDayDetailResponse> {
    const { data } = await api.get('/api/indicadores/fluxo-caixa/dia/', {
      params: buildCashflowDayDetailParams(params),
    });
    return normalizeCashflowDayDetail(data);
  },

  async getIndicadorRHMovimentacao(params: RHIndicadorQueryParams = {}): Promise<RHIndicadorResponse> {
    const { data } = await api.get('/api/indicadores/rh/movimentacao/', {
      params: buildRHIndicadorQueryParams(params),
    });
    return normalizeRHIndicadorResponse(data);
  },

  async exportarIndicadorRHMovimentacao(referencia: string): Promise<Blob> {
    const response = await api.get('/api/indicadores/rh/movimentacao/exportar/', {
      params: { referencia },
      responseType: 'arraybuffer',
    });
    const contentType = String(response.headers['content-type'] ?? '');
    if (contentType.includes('application/json')) {
      const text = new TextDecoder().decode(response.data as ArrayBuffer);
      const parsed = JSON.parse(text) as { detail?: string };
      throw new Error(parsed.detail ?? 'Não foi possível exportar os dados brutos do indicador.');
    }
    return new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
  },

  async getIndicadorSgqSatisfacao(
    params: SgqSatisfacaoIndicadorQueryParams = {},
  ): Promise<SgqSatisfacaoIndicadorResponse> {
    const { data } = await api.get('/api/indicadores/sgq/satisfacao/', {
      params: buildSgqSatisfacaoIndicadorQueryParams(params),
    });
    return data as SgqSatisfacaoIndicadorResponse;
  },

  async getIndicadorSgqSatisfacaoDetalhes(
    params: SgqSatisfacaoIndicadorQueryParams = {},
  ): Promise<PaginatedResponse<SgqSatisfacaoDetalhe>> {
    const { data } = await api.get('/api/indicadores/sgq/satisfacao/detalhes/', {
      params: buildSgqSatisfacaoIndicadorQueryParams(params),
    });
    return paginatedFromResponse(data, (raw) => raw as SgqSatisfacaoDetalhe);
  },

  async getIndicadorMetaFaturamento(
    params: MetaFaturamentoQueryParams = {},
  ): Promise<MetaFaturamentoResponse> {
    const query: Record<string, number> = {};
    if (params.ano != null) query.ano = params.ano;
    if (params.mes != null) query.mes = params.mes;
    const { data } = await api.get('/api/indicadores/logistica/meta-faturamento/', { params: query });
    return data as MetaFaturamentoResponse;
  },

  async getIndicadorOlhoVivo(
    params: OlhoVivoIndicadorQueryParams = {},
  ): Promise<OlhoVivoIndicadorResponse> {
    const query: Record<string, string | number> = {};
    if (params.ano != null) query.ano = params.ano;
    if (params.filial) query.filial = params.filial;
    const { data } = await api.get('/api/indicadores/frota/olho-vivo/', { params: query });
    return data as OlhoVivoIndicadorResponse;
  },

  async sendGerencialEmail(payload: SendGerencialEmailParams): Promise<SendGerencialEmailResponse> {
    const { data } = await api.post('/api/indicadores/fluxo-caixa/enviar-gerencial/', payload);
    return data;
  },

  // Endpoint leve para polling (sistema multiusuário): informa se algum outro
  // usuário alterou dados do Financeiro que afetam o Fluxo de Caixa desde a
  // última consulta. Só quando o número muda o frontend recarrega os dados
  // pesados do fluxo de caixa — evita polling caro/desnecessário.
  async getCashflowActivityVersion(): Promise<number> {
    const { data } = await api.get<{ version: number }>('/api/indicadores/fluxo-caixa/atividade/');
    return data.version;
  },

  // Mesmo padrão do Fluxo de Caixa: polling leve para o indicador de Satisfação
  // refletir lançamentos feitos no SGQ por outro usuário sem refresh manual.
  async getSgqSatisfacaoActivityVersion(): Promise<number> {
    const { data } = await api.get<{ version: number }>('/api/indicadores/sgq/satisfacao/atividade/');
    return data.version;
  },

  // ─── Google OAuth / Contatos ───────────────────────────────────────────────

  async getGoogleLinkUrl(): Promise<string> {
    const { data } = await api.get('/api/auth/profile/google/link/');
    return data.authUrl;
  },

  async completeGoogleLink(code: string, state: string): Promise<User> {
    const { data } = await api.post('/api/auth/profile/google/callback/', { code, state });
    return normalizeUser(data);
  },

  async unlinkGoogleAccount(): Promise<User> {
    const { data } = await api.post('/api/auth/profile/google/unlink/');
    return normalizeUser(data);
  },

  async getGoogleContacts(): Promise<GoogleContactsResponse> {
    const { data } = await api.get('/api/auth/google/contacts/');
    return {
      contacts: (data.contacts ?? []).map((item: { name: string; email: string; photo?: string | null }) => ({
        name: item.name,
        email: item.email,
        photo: item.photo ?? null,
      })),
    };
  },

  // ─── Filesystem (export modal — Django API) ─────────────────────────────────

  async fsGetHomeDir(): Promise<string> {
    const { data } = await api.get('/api/fs/homedir');
    return data.homeDir;
  },

  async fsListDirectory(path: string): Promise<{ currentPath: string; parentPath: string | null; subdirs: string[] }> {
    const { data } = await api.get('/api/fs/list', { params: { path } });
    if (!data.success) {
      throw new Error(data.error ?? 'Erro ao listar diretório.');
    }
    return {
      currentPath: data.currentPath,
      parentPath: data.parentPath,
      subdirs: data.subdirs ?? [],
    };
  },

  async fsWriteFile(filePath: string, content: string): Promise<{ success: boolean; error?: string }> {
    const { data } = await api.post('/api/fs/write', { filePath, content });
    return data;
  },

  // ─── Recursos Humanos (RH) ──────────────────────────────────────────────────

  async getLotesRH(): Promise<LoteMovimentacaoRH[]> {
    const { data } = await api.get('/api/rh/lotes/');
    return data;
  },

  async fecharMesRH(payload: {
    mes: number;
    ano: number;
    sobrescrever?: boolean;
  }): Promise<{ success: boolean; total: number; loteId: string; mes: number; ano: number }> {
    const { data } = await api.post('/api/rh/lotes/fechar_mes/', payload);
    return data;
  },

  async prepareLoteRH(mes: number, ano: number): Promise<LoteMovimentacaoRH> {
    const { data } = await api.post('/api/rh/lotes/prepare_import/', { mes, ano });
    return data;
  },

  async previewArquivoRH(mes: number, ano: number, file: File): Promise<RHPreviewMovimentacaoResponse> {
    const formData = new FormData();
    formData.append('mes', String(mes));
    formData.append('ano', String(ano));
    formData.append('arquivo', file);
    const { data } = await api.post('/api/rh/lotes/preview_arquivo/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async importarArquivoRH(mes: number, ano: number, file: File): Promise<any> {
    const formData = new FormData();
    formData.append('mes', String(mes));
    formData.append('ano', String(ano));
    formData.append('arquivo', file);
    const { data } = await api.post('/api/rh/lotes/importar_arquivo/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async importarLoteRH(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('arquivo', file);
    const { data } = await api.post('/api/rh/lotes/importar_lote/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async getDocumentosRH(params: { page?: number; search?: string; todos?: boolean } = {}): Promise<PaginatedResponse<DocumentoRH>> {
    const { data } = await api.get('/api/rh/documentos/', {
      params: params.todos
        ? { todos: 1, search: params.search || undefined }
        : {
          page: params.page ?? 1,
          page_size: 10,
          search: params.search || undefined,
        },
    });
    return data;
  },

  async getPastasMatrizRH(): Promise<PaginatedResponse<PastaMatrizRH>> {
    const { data } = await api.get('/api/rh/pastas/');
    return data;
  },

  async createPastaMatrizRH(nome: string, parentId?: string | null): Promise<PastaMatrizRH> {
    const { data } = await api.post('/api/rh/pastas/', { nome, parentId: parentId || null });
    return data;
  },

  async renomearPastaMatrizRH(id: string, nome: string): Promise<PastaMatrizRH> {
    const { data } = await api.post(`/api/rh/pastas/${id}/renomear/`, { nome });
    return data;
  },

  async deletePastaMatrizRH(id: string): Promise<void> {
    await api.delete(`/api/rh/pastas/${id}/`);
  },

  async createDocumentoRH(titulo: string, driveFileId: string, pastaId?: string | null): Promise<DocumentoRH> {
    const { data } = await api.post('/api/rh/documentos/', { titulo, driveFileId, pastaId: pastaId || null });
    return data;
  },

  async moverDocumentoRH(id: string, pastaId: string | null): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/rh/documentos/${id}/mover/`, { pastaId });
    return data;
  },

  async getRHDriveStatus(): Promise<GoogleDriveStatus> {
    const { data } = await api.get('/api/rh/drive/status/');
    return data as GoogleDriveStatus;
  },

  async browseRHDrive(params: {
    folderId?: string;
    pageToken?: string;
    pageSize?: number;
    driveId?: string;
  } = {}): Promise<GoogleDriveBrowseResponse> {
    const { data } = await api.get('/api/rh/drive/browse/', { params });
    return data as GoogleDriveBrowseResponse;
  },

  async renomearDocumentoRH(id: string, titulo: string): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/rh/documentos/${id}/renomear/`, { titulo });
    return data;
  },

  async substituirDocumentoRH(id: string, titulo: string, driveFileId: string): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/rh/documentos/${id}/substituir/`, { titulo, driveFileId });
    return data;
  },

  async deleteDocumentoRH(id: string): Promise<void> {
    await api.delete(`/api/rh/documentos/${id}/`);
  },

  async downloadDocumentoRH(id: string): Promise<Blob> {
    const { data } = await api.get(`/api/rh/documentos/${id}/arquivo/`, { responseType: 'blob' });
    return data;
  },

  async getDocumentosSGQ(): Promise<PaginatedResponse<DocumentoRH>> {
    const { data } = await api.get('/api/sgq/documentos/', { params: { todos: 1 } });
    return data;
  },

  async getPastasMatrizSGQ(): Promise<PaginatedResponse<PastaMatrizRH>> {
    const { data } = await api.get('/api/sgq/pastas/');
    return data;
  },

  async createPastaMatrizSGQ(nome: string, parentId?: string | null): Promise<PastaMatrizRH> {
    const { data } = await api.post('/api/sgq/pastas/', { nome, parentId: parentId || null });
    return data;
  },

  async renomearPastaMatrizSGQ(id: string, nome: string): Promise<PastaMatrizRH> {
    const { data } = await api.post(`/api/sgq/pastas/${id}/renomear/`, { nome });
    return data;
  },

  async deletePastaMatrizSGQ(id: string): Promise<void> {
    await api.delete(`/api/sgq/pastas/${id}/`);
  },

  async createDocumentoSGQ(titulo: string, driveFileId: string, pastaId?: string | null): Promise<DocumentoRH> {
    const { data } = await api.post('/api/sgq/documentos/', { titulo, driveFileId, pastaId: pastaId || null });
    return data;
  },

  async renomearDocumentoSGQ(id: string, titulo: string): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/sgq/documentos/${id}/renomear/`, { titulo });
    return data;
  },

  async substituirDocumentoSGQ(id: string, titulo: string, driveFileId: string): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/sgq/documentos/${id}/substituir/`, { titulo, driveFileId });
    return data;
  },

  async deleteDocumentoSGQ(id: string): Promise<void> {
    await api.delete(`/api/sgq/documentos/${id}/`);
  },

  async downloadDocumentoSGQ(id: string): Promise<Blob> {
    const { data } = await api.get(`/api/sgq/documentos/${id}/arquivo/`, { responseType: 'blob' });
    return data;
  },

  async moverDocumentoSGQ(id: string, pastaId: string | null): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/sgq/documentos/${id}/mover/`, { pastaId });
    return data;
  },

  // ─── SGQ — Auditorias (Django API) ─────────────────────────────────────────

  async getSgqAuditorias(params: SgqAuditoriaQueryParams = {}): Promise<PaginatedResponse<SgqAuditoria>> {
    const { data } = await api.get('/api/sgq/auditorias/', {
      params: {
        page: params.page,
        page_size: params.pageSize,
        search: params.search || undefined,
        status: params.status || undefined,
        ordering: params.ordering,
        minha_equipe: params.minhaEquipe ? '1' : undefined,
      },
    });
    return paginatedFromResponse(data, (raw) => raw as SgqAuditoria);
  },

  async getSgqAuditoriasResumo(): Promise<SgqAuditoriaResumo> {
    const { data } = await api.get('/api/sgq/auditorias/resumo/');
    return data as SgqAuditoriaResumo;
  },

  async getSgqAuditoriasVisao(ano: number): Promise<SgqAuditoriaVisao> {
    const { data } = await api.get('/api/sgq/auditorias/visao/', { params: { ano } });
    return data as SgqAuditoriaVisao;
  },

  async getSgqAuditoriasSugestoes(): Promise<SgqAuditoriaSugestoes> {
    const { data } = await api.get('/api/sgq/auditorias/sugestoes/');
    return data as SgqAuditoriaSugestoes;
  },

  async createSgqAuditoria(payload: SgqAuditoriaPayload): Promise<SgqAuditoria> {
    const { data } = await api.post('/api/sgq/auditorias/', payload);
    return data as SgqAuditoria;
  },

  async getSgqAuditoriaFormDraft(): Promise<SgqAuditoriaFormDraft> {
    const { data } = await api.get('/api/sgq/auditorias/form-draft/');
    return data as SgqAuditoriaFormDraft;
  },

  async saveSgqAuditoriaFormDraft(form: SgqAuditoriaPayload): Promise<SgqAuditoriaFormDraft> {
    const { data } = await api.put('/api/sgq/auditorias/form-draft/', { form });
    return data as SgqAuditoriaFormDraft;
  },

  async deleteSgqAuditoriaFormDraft(): Promise<void> {
    await api.delete('/api/sgq/auditorias/form-draft/');
  },

  async updateSgqAuditoria(id: string, payload: Partial<SgqAuditoriaPayload>): Promise<SgqAuditoria> {
    const { data } = await api.patch(`/api/sgq/auditorias/${id}/`, payload);
    return data as SgqAuditoria;
  },

  async deleteSgqAuditorias(ids: string[]): Promise<void> {
    await api.post('/api/sgq/auditorias/excluir-lote/', { ids });
  },

  async concluirSgqAuditoria(id: string): Promise<SgqAuditoria> {
    const { data } = await api.post(`/api/sgq/auditorias/${id}/concluir/`);
    return data as SgqAuditoria;
  },

  async reabrirSgqAuditoria(id: string): Promise<SgqAuditoria> {
    const { data } = await api.post(`/api/sgq/auditorias/${id}/reabrir/`);
    return data as SgqAuditoria;
  },

  async reabrirQuestionarioSgqAuditoria(id: string): Promise<SgqAuditoria> {
    const { data } = await api.post(`/api/sgq/auditorias/${id}/reabrir-questionario/`);
    return data as SgqAuditoria;
  },

  async enviarCronogramaSgqAuditoria(id: string, payload: SendSgqCronogramaEmailParams): Promise<SendSgqResumoEmailResponse> {
    const { data } = await api.post(`/api/sgq/auditorias/${id}/enviar-cronograma/`, payload);
    return data as SendSgqResumoEmailResponse;
  },

  async getSgqAuditoriaExecucao(id: string): Promise<SgqAuditoriaExecucao> {
    const { data } = await api.get(`/api/sgq/auditorias/${id}/execucao/`);
    return data as SgqAuditoriaExecucao;
  },

  async sugerirEvidenciaSgqAuditoria(
    id: string,
    itemId: string,
    acao: 'escrever' | 'validar' | 'melhorar',
    texto = '',
  ): Promise<SgqEvidenciaSugestao> {
    const { data } = await api.post(`/api/sgq/auditorias/${id}/sugerir-evidencia/`, { itemId, acao, texto });
    return data as SgqEvidenciaSugestao;
  },

  async responderSgqAuditoriaItem(id: string, payload: SgqAuditoriaRespostaPayload): Promise<SgqAuditoriaResposta> {
    const { data } = await api.post(`/api/sgq/auditorias/${id}/responder/`, payload);
    return data as SgqAuditoriaResposta;
  },

  async getSgqAuditoriaDriveStatus(): Promise<GoogleDriveStatus> {
    const { data } = await api.get('/api/sgq/auditorias/drive-status/');
    return data as GoogleDriveStatus;
  },

  async browseSgqAuditoriaDrive(params: {
    folderId?: string;
    pageToken?: string;
    pageSize?: number;
    driveId?: string;
  } = {}): Promise<GoogleDriveBrowseResponse> {
    const { data } = await api.get('/api/sgq/auditorias/drive-browse/', { params });
    return data as GoogleDriveBrowseResponse;
  },

  async anexarSgqAuditoriaDoDrive(id: string, itemId: string, driveFileId: string): Promise<SgqAuditoriaResposta> {
    const { data } = await api.post(`/api/sgq/auditorias/${id}/anexos-drive/`, { itemId, driveFileId });
    return data as SgqAuditoriaResposta;
  },

  async anexarSgqAuditoriaItem(id: string, itemId: string, arquivo: File): Promise<SgqAuditoriaResposta> {
    const form = new FormData();
    form.append('itemId', itemId);
    form.append('arquivo', arquivo);
    const { data } = await api.post(`/api/sgq/auditorias/${id}/anexos/`, form);
    return data as SgqAuditoriaResposta;
  },

  async excluirSgqAuditoriaAnexo(id: string, anexoId: string): Promise<SgqAuditoriaResposta> {
    const { data } = await api.delete(`/api/sgq/auditorias/${id}/anexos/${anexoId}/`);
    return data as SgqAuditoriaResposta;
  },

  async downloadSgqAuditoriaAnexo(id: string, anexoId: string): Promise<Blob> {
    const { data, status } = await api.get(`/api/sgq/auditorias/${id}/anexos/${anexoId}/`, {
      responseType: 'blob',
      validateStatus: () => true,
    });
    if (status < 200 || status >= 300) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível baixar o anexo.'));
    }
    return data;
  },

  async getSgqNormas(params: SgqNormaQueryParams = {}): Promise<PaginatedResponse<SgqNorma>> {
    const { data } = await api.get('/api/sgq/normas/', {
      params: {
        page: params.page,
        page_size: params.pageSize,
        search: params.search || undefined,
        situacao: params.situacao || undefined,
        ordering: params.ordering,
      },
    });
    return paginatedFromResponse(data, (raw) => raw as SgqNorma);
  },

  async getSgqNormasResumo(): Promise<SgqNormaResumo> {
    const { data } = await api.get('/api/sgq/normas/resumo/');
    return data as SgqNormaResumo;
  },

  async createSgqNorma(payload: SgqNormaPayload): Promise<SgqNorma> {
    const { data } = await api.post('/api/sgq/normas/', payload);
    return data as SgqNorma;
  },

  async updateSgqNorma(id: string, payload: Partial<SgqNormaPayload>): Promise<SgqNorma> {
    const { data } = await api.patch(`/api/sgq/normas/${id}/`, payload);
    return data as SgqNorma;
  },

  async deleteSgqNormas(ids: string[]): Promise<void> {
    await api.post('/api/sgq/normas/excluir-lote/', { ids });
  },

  async getSgqCategorias(params: SgqCategoriaQueryParams = {}): Promise<PaginatedResponse<SgqCategoria>> {
    const { data } = await api.get('/api/sgq/auditorias-categorias/', {
      params: {
        page: params.page,
        page_size: params.pageSize,
        search: params.search || undefined,
        situacao: params.situacao || undefined,
        ordering: params.ordering,
      },
    });
    return paginatedFromResponse(data, (raw) => raw as SgqCategoria);
  },

  async getSgqCategoriasResumo(): Promise<SgqCategoriaResumo> {
    const { data } = await api.get('/api/sgq/auditorias-categorias/resumo/');
    return data as SgqCategoriaResumo;
  },

  async getSgqCategoriasSugestoes(): Promise<SgqCategoriaSugestoes> {
    const { data } = await api.get('/api/sgq/auditorias-categorias/sugestoes/');
    return data as SgqCategoriaSugestoes;
  },

  async createSgqCategoria(payload: SgqCategoriaPayload): Promise<SgqCategoria> {
    const { data } = await api.post('/api/sgq/auditorias-categorias/', payload);
    return data as SgqCategoria;
  },

  async updateSgqCategoria(id: string, payload: Partial<SgqCategoriaPayload>): Promise<SgqCategoria> {
    const { data } = await api.patch(`/api/sgq/auditorias-categorias/${id}/`, payload);
    return data as SgqCategoria;
  },

  async deleteSgqCategorias(ids: string[]): Promise<void> {
    await api.post('/api/sgq/auditorias-categorias/excluir-lote/', { ids });
  },

  async getSgqTiposResposta(params: SgqTipoRespostaQueryParams = {}): Promise<PaginatedResponse<SgqTipoResposta>> {
    const { data } = await api.get('/api/sgq/auditorias-tipos-resposta/', {
      params: {
        page: params.page,
        page_size: params.pageSize,
        search: params.search || undefined,
        publica: params.publica || undefined,
        ordering: params.ordering,
      },
    });
    return paginatedFromResponse(data, (raw) => raw as SgqTipoResposta);
  },

  async getSgqTiposRespostaResumo(): Promise<SgqTipoRespostaResumo> {
    const { data } = await api.get('/api/sgq/auditorias-tipos-resposta/resumo/');
    return data as SgqTipoRespostaResumo;
  },

  async createSgqTipoResposta(payload: SgqTipoRespostaPayload): Promise<SgqTipoResposta> {
    const { data } = await api.post('/api/sgq/auditorias-tipos-resposta/', payload);
    return data as SgqTipoResposta;
  },

  async updateSgqTipoResposta(id: string, payload: Partial<SgqTipoRespostaPayload>): Promise<SgqTipoResposta> {
    const { data } = await api.patch(`/api/sgq/auditorias-tipos-resposta/${id}/`, payload);
    return data as SgqTipoResposta;
  },

  async deleteSgqTiposResposta(ids: string[]): Promise<void> {
    await api.post('/api/sgq/auditorias-tipos-resposta/excluir-lote/', { ids });
  },

  async getSgqNorma(id: string): Promise<SgqNorma> {
    const { data } = await api.get(`/api/sgq/normas/${id}/`);
    return data as SgqNorma;
  },

  async getSgqNormaTiposResposta(normaId: string): Promise<SgqNormaTipoResposta[]> {
    const { data } = await api.get(`/api/sgq/normas/${normaId}/tipos-resposta/`);
    return data as SgqNormaTipoResposta[];
  },

  async getSgqNormaItens(normaId: string): Promise<SgqNormaItem[]> {
    const { data } = await api.get('/api/sgq/normas-itens/', { params: { norma: normaId } });
    return data as SgqNormaItem[];
  },

  async createSgqNormaItem(payload: SgqNormaItemPayload): Promise<SgqNormaItem> {
    const { data } = await api.post('/api/sgq/normas-itens/', payload);
    return data as SgqNormaItem;
  },

  async updateSgqNormaItem(id: string, payload: Partial<SgqNormaItemPayload>): Promise<SgqNormaItem> {
    const { data } = await api.patch(`/api/sgq/normas-itens/${id}/`, payload);
    return data as SgqNormaItem;
  },

  async deleteSgqNormaItem(id: string): Promise<void> {
    await api.delete(`/api/sgq/normas-itens/${id}/`);
  },

  async moverSgqNormaItem(id: string, direcao: 'cima' | 'baixo'): Promise<void> {
    await api.post(`/api/sgq/normas-itens/${id}/mover/`, { direcao });
  },

  async exportarModeloItensNorma(): Promise<Blob> {
    const { data, headers } = await api.get('/api/sgq/normas/exportar-modelo-itens/', { responseType: 'blob' });
    if (data instanceof Blob && data.type.includes('json')) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível baixar o modelo.'));
    }
    return assertSpreadsheetBlob(data, headers);
  },

  async importarSgqNormaItens(normaId: string, params: SgqNormaItensImportParams): Promise<SgqNormaItensImportResumo> {
    const form = new FormData();
    form.append('file', params.file);
    form.append('tipoRespostaId', params.tipoRespostaId);
    form.append('substituir', String(params.substituir));
    form.append('dryRun', String(params.dryRun));
    if (params.mapeamento?.length) form.append('mapeamento', JSON.stringify(params.mapeamento));
    if (params.classificacoes?.length) form.append('classificacoes', JSON.stringify(params.classificacoes));
    if (params.areas?.length) form.append('areas', JSON.stringify(params.areas));
    const { data } = await api.post(`/api/sgq/normas/${normaId}/importar-itens/`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    });
    return data as SgqNormaItensImportResumo;
  },

  async getSGQDriveStatus(): Promise<GoogleDriveStatus> {
    const { data } = await api.get('/api/sgq/drive/status/');
    return data as GoogleDriveStatus;
  },

  async browseSGQDrive(params: {
    folderId?: string;
    pageToken?: string;
    pageSize?: number;
    driveId?: string;
  } = {}): Promise<GoogleDriveBrowseResponse> {
    const { data } = await api.get('/api/sgq/drive/browse/', { params });
    return data as GoogleDriveBrowseResponse;
  },

  async exportarModeloRH(): Promise<Blob> {
    const { data } = await api.get('/api/rh/lotes/exportar_modelo/', { responseType: 'blob' });
    return data;
  },

  async exportarRelatorioMovimentacoesRH(loteId?: string): Promise<Blob> {
    const { data } = await api.get('/api/rh/movimentacoes/exportar_relatorio/', {
      params: loteId ? { loteId } : undefined,
      responseType: 'blob',
    });
    return data;
  },

  async enviarEmailRH(loteId: string, to: string[], cc: string[] = []): Promise<{ success: boolean; message: string }> {
    const { data } = await api.post(`/api/rh/lotes/${loteId}/enviar_email/`, { to, cc });
    return data;
  },

  async getMovimentacoesRH(params: { loteId?: string; filial?: string; categoria?: string; situacao?: string; search?: string; page?: number; pageSize?: number; ordering?: RHMovimentacaoOrdering }): Promise<PaginatedResponse<MovimentacaoColaborador>> {
    const { data } = await api.get('/api/rh/movimentacoes/', {
      params: {
        loteId: params.loteId,
        filial: params.filial,
        categoria: params.categoria,
        situacao: params.situacao,
        search: params.search,
        page: params.page,
        page_size: params.pageSize,
        ordering: params.ordering,
      },
    });
    return paginatedFromResponse(data, (raw) => raw as MovimentacaoColaborador);
  },

  async getRHDashboardSummary(params: {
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
  }): Promise<RHDashboardSummaryResponse> {
    const { data } = await api.get('/api/rh/movimentacoes/dashboard_summary/', { params });
    return data;
  },

  async buscarCompararRH(term: string): Promise<{ results: Array<{ cpf: string; nome: string; cargo: string; filial: string }> }> {
    const { data } = await api.get('/api/rh/movimentacoes/buscar_comparar/', { params: { term } });
    return data;
  },

  async getComparacaoDadosRH(cpfs: string[]): Promise<RHComparisonResponse> {
    const params = new URLSearchParams();
    cpfs.forEach((cpf) => params.append('cpfs[]', cpf));
    const { data } = await api.get('/api/rh/movimentacoes/dados_comparacao/', { params });
    return data;
  },

  async getPjsRH(params: { search?: string } = {}): Promise<ColaboradorPJ[]> {
    const { data } = await api.get('/api/rh/pjs/', { params });
    return data;
  },

  async createPjRH(pj: Omit<ColaboradorPJ, 'id' | 'dataCriacao'>): Promise<ColaboradorPJ> {
    const { data } = await api.post('/api/rh/pjs/', pj);
    return data;
  },

  async updatePjRH(id: string, pj: Partial<ColaboradorPJ>): Promise<ColaboradorPJ> {
    const { data } = await api.patch(`/api/rh/pjs/${id}/`, pj);
    return data;
  },

  async deletePjRH(id: string): Promise<void> {
    await api.delete(`/api/rh/pjs/${id}/`);
  },

  async getPjHistoricoRH(pjId: string): Promise<ColaboradorPJHistorico[]> {
    const { data } = await api.get(`/api/rh/pjs/${pjId}/historico/`);
    return data;
  },

  async createPjHistoricoRH(
    pjId: string,
    payload: { ano: number; mes: number; salario: number; cargo?: string; filial?: string; motivo?: string },
  ): Promise<ColaboradorPJHistorico> {
    const { data } = await api.post(`/api/rh/pjs/${pjId}/historico/`, payload);
    return data;
  },

  async updatePjHistoricoRH(
    pjId: string,
    historicoId: string,
    payload: Partial<{ ano: number; mes: number; salario: number; cargo?: string; filial?: string; motivo?: string }>,
  ): Promise<ColaboradorPJHistorico> {
    const { data } = await api.patch(`/api/rh/pjs/${pjId}/historico/${historicoId}/`, payload);
    return data;
  },

  async deletePjHistoricoRH(pjId: string, historicoId: string): Promise<void> {
    await api.delete(`/api/rh/pjs/${pjId}/historico/${historicoId}/`);
  },

  async getCargosRH(params: { status?: 'pendente' | 'definido'; search?: string } = {}): Promise<CargoMapping[]> {
    const { data } = await api.get('/api/rh/cargos/', { params });
    return data;
  },

  async updateCargoRH(id: string, categoria?: string): Promise<CargoMapping> {
    const { data } = await api.patch(`/api/rh/cargos/${id}/`, { categoria });
    return data;
  },

  async deleteCargoMappingRH(id: string): Promise<void> {
    await api.delete(`/api/rh/cargos/${id}/`);
  },

  async getQuadroFuncionariosRH(params: {
    search?: string;
    filial?: string;
    ativo?: boolean;
    statusQuadro?: string;
    departamento?: string;
    page?: number;
    pageSize?: number;
  } = {}): Promise<PaginatedResponse<FuncionarioQuadro>> {
    const { data } = await api.get('/api/rh/quadro/', {
      params: {
        search: params.search || undefined,
        filial: params.filial || undefined,
        departamento: params.departamento || undefined,
        ativo: params.ativo == null ? undefined : params.ativo ? 'true' : 'false',
        statusQuadro: params.statusQuadro || undefined,
        page: params.page,
        page_size: params.pageSize,
      },
    });
    return paginatedFromResponse(data, (raw) => raw as FuncionarioQuadro);
  },

  async getFiliaisQuadroRH(): Promise<string[]> {
    const { data } = await api.get<string[]>('/api/rh/quadro/filiais/');
    return data;
  },

  async cadastrarQuadroFuncionarioRH(payload: {
    nomeCompleto: string;
    cpf: string;
    filial: string;
    cargo: string;
    departamento?: string;
    statusQuadro?: 'ativo' | 'afastado' | 'desligado';
    dataAdmissao: string | null;
    dataDemissao: string | null;
    ativo: boolean;
  }): Promise<FuncionarioQuadro> {
    const { data } = await api.post('/api/rh/quadro/', payload);
    return data;
  },

  async atualizarQuadroFuncionarioRH(id: string, payload: {
    nomeCompleto?: string;
    cpf?: string;
    filial?: string;
    cargo?: string;
    departamento?: string;
    statusQuadro?: 'ativo' | 'afastado' | 'desligado';
    dataAdmissao?: string | null;
    dataDemissao?: string | null;
    ativo?: boolean;
  }): Promise<FuncionarioQuadro> {
    const { data } = await api.patch(`/api/rh/quadro/${id}/`, payload);
    return data;
  },

  async ativarQuadroFuncionarioRH(id: string): Promise<FuncionarioQuadro> {
    const { data } = await api.post(`/api/rh/quadro/${id}/ativar/`);
    return data;
  },

  async inativarQuadroFuncionarioRH(id: string): Promise<FuncionarioQuadro> {
    const { data } = await api.post(`/api/rh/quadro/${id}/inativar/`);
    return data;
  },

  async getColaboradoresRH(params: { search?: string; desconsiderados?: boolean } = {}): Promise<Colaborador[]> {
    const { data } = await api.get('/api/rh/colaboradores/', {
      params: {
        search: params.search,
        desconsiderados: params.desconsiderados ? 'true' : 'false',
      },
    });
    return data;
  },

  async toggleDesconsiderarRH(id: string): Promise<{ success: boolean; desconsiderado: boolean }> {
    const { data } = await api.post(`/api/rh/colaboradores/${id}/toggle_desconsiderar/`);
    return data;
  },

  async getHistoricoSalarialRH(params: { search?: string } = {}): Promise<InconsistenciaColaborador[]> {
    const { data } = await api.get('/api/rh/historico-salarial/', { params });
    return data;
  },

  async importarHistoricoSalarialRH(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('arquivo', file);
    const { data } = await api.post('/api/rh/historico-salarial/importar_historico/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async salvarJustificativaAlteracao(id: string, justificativa: string): Promise<any> {
    const { data } = await api.post(`/api/rh/alteracoes/${id}/salvar_justificativa/`, { justificativa });
    return data;
  },

  // --- COMPRAS (Controle de Estoque) ---

  async getUnidadesMedida(): Promise<UnidadeMedida[]> {
    const { data } = await api.get('/api/compras/unidades/');
    return data;
  },

  async createUnidadeMedida(nome: string): Promise<UnidadeMedida> {
    const { data } = await api.post('/api/compras/unidades/', { nome });
    return data;
  },

  async updateUnidadeMedida(id: string, nome: string): Promise<UnidadeMedida> {
    const { data } = await api.patch(`/api/compras/unidades/${id}/`, { nome });
    return data;
  },

  async deleteUnidadeMedida(id: string): Promise<void> {
    await api.delete(`/api/compras/unidades/${id}/`);
  },

  async getSetoresCompras(): Promise<Setor[]> {
    const { data } = await api.get('/api/compras/setores/');
    return data;
  },

  async createSetorCompras(nome: string): Promise<Setor> {
    const { data } = await api.post('/api/compras/setores/', { nome });
    return data;
  },

  async updateSetorCompras(id: string, nome: string): Promise<Setor> {
    const { data } = await api.patch(`/api/compras/setores/${id}/`, { nome });
    return data;
  },

  async deleteSetorCompras(id: string): Promise<void> {
    await api.delete(`/api/compras/setores/${id}/`);
  },

  async getColaboradoresCompras(setorId?: string): Promise<ColaboradorCompras[]> {
    const { data } = await api.get('/api/compras/colaboradores/', {
      params: setorId ? { setorId } : undefined,
    });
    return data;
  },

  async getSugestoesRHConsumidor(q: string): Promise<SugestaoRHConsumidor[]> {
    const { data } = await api.get('/api/compras/colaboradores/sugestoes-rh/', { params: { q } });
    return data;
  },

  async createColaboradorCompras(payload: {
    nome: string;
    setorId: string;
    cargo?: string;
    cpf?: string;
  }): Promise<ColaboradorCompras> {
    const { data } = await api.post('/api/compras/colaboradores/', payload);
    return data;
  },

  async updateColaboradorCompras(
    id: string,
    payload: { nome: string; setorId?: string; cargo?: string; cpf?: string },
  ): Promise<ColaboradorCompras> {
    const { data } = await api.patch(`/api/compras/colaboradores/${id}/`, payload);
    return data;
  },

  async deleteColaboradorCompras(id: string): Promise<void> {
    await api.delete(`/api/compras/colaboradores/${id}/`);
  },

  async getFornecedores(): Promise<Fornecedor[]> {
    const { data } = await api.get('/api/compras/fornecedores/');
    return data;
  },

  async createFornecedor(nome: string): Promise<Fornecedor> {
    const { data } = await api.post('/api/compras/fornecedores/', { nome });
    return data;
  },

  async updateFornecedor(id: string, nome: string): Promise<Fornecedor> {
    const { data } = await api.patch(`/api/compras/fornecedores/${id}/`, { nome });
    return data;
  },

  async deleteFornecedor(id: string): Promise<void> {
    await api.delete(`/api/compras/fornecedores/${id}/`);
  },

  async getItensEstoque(): Promise<ItemEstoque[]> {
    const { data } = await api.get('/api/compras/itens/');
    return data;
  },

  async createItemEstoque(item: { nome: string; unidade: string; qtdAtual: number; qtdMinima: number }): Promise<ItemEstoque> {
    const { data } = await api.post('/api/compras/itens/', item);
    return data;
  },

  async updateItemEstoque(id: string, item: Partial<{ nome: string; unidade: string; qtdAtual: number; qtdMinima: number }>): Promise<ItemEstoque> {
    const { data } = await api.patch(`/api/compras/itens/${id}/`, item);
    return data;
  },

  async deleteItemEstoque(id: string): Promise<void> {
    await api.delete(`/api/compras/itens/${id}/`);
  },

  async getEntradasEstoque(): Promise<EntradaEstoque[]> {
    const { data } = await api.get('/api/compras/entradas/');
    return data;
  },

  async registrarCompra(payload: RegistrarCompraPayload): Promise<EntradaEstoque[]> {
    const { data } = await api.post('/api/compras/entradas/registrar_compra/', payload);
    return data;
  },

  async getSaidasEstoque(): Promise<SaidaEstoque[]> {
    const { data } = await api.get('/api/compras/saidas/');
    return data;
  },

  async registrarSaida(payload: RegistrarSaidaPayload): Promise<SaidaEstoque[]> {
    const { data } = await api.post('/api/compras/saidas/registrar_saida/', payload);
    return data;
  },

  // ─── Compras — Consulta de CA (EPI) ─────────────────────────────────────────

  async consultarCaepi(numero: string): Promise<ConsultaCaepiResultado> {
    const { data } = await api.get('/api/caepi/', {
      params: { numero },
      timeout: 60000,
    });
    return data;
  },

  // ─── Compras — Controle de Uniformes ────────────────────────────────────────

  async getUniformes(): Promise<Uniforme[]> {
    const { data } = await api.get('/api/compras/uniformes/');
    return data;
  },

  async getResumoUniformes(): Promise<ResumoUniformes> {
    const { data } = await api.get('/api/compras/uniformes/resumo/');
    return data;
  },

  async exportarEstoqueUniformes(): Promise<Blob> {
    const { data, headers, status } = await api.get('/api/compras/uniformes/exportar/', {
      responseType: 'blob',
      validateStatus: () => true,
    });
    const tipo = String(headers['content-type'] || '');
    if (status < 200 || status >= 300 || !tipo.includes('spreadsheet')) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível exportar o estoque.'));
    }
    return data as Blob;
  },

  async createUniforme(payload: UniformePayload): Promise<Uniforme> {
    const { data } = await api.post('/api/compras/uniformes/', payload);
    return data;
  },

  async createUniformesLote(payload: UniformeLotePayload): Promise<Uniforme[]> {
    const { data } = await api.post('/api/compras/uniformes/lote/', payload);
    return data;
  },

  async updateUniforme(id: string, payload: Partial<UniformePayload>): Promise<Uniforme> {
    const { data } = await api.patch(`/api/compras/uniformes/${id}/`, payload);
    return data;
  },

  async deleteUniforme(id: string): Promise<void> {
    await api.delete(`/api/compras/uniformes/${id}/`);
  },

  async movimentarEstoqueUniforme(
    id: string,
    tipo: MovimentoEstoqueUniformeTipo,
    payload: MovimentoEstoqueUniformePayload,
  ): Promise<Uniforme> {
    const { data } = await api.post(`/api/compras/uniformes/${id}/${tipo}/`, payload);
    return data;
  },

  async getEntregasUniforme(filtros: EntregaUniformeFiltros): Promise<PaginatedResponse<EntregaUniforme>> {
    const { page, pageSize, ...rest } = filtros;
    const { data } = await api.get('/api/compras/uniformes-entregas/', {
      params: { page, page_size: pageSize, ...rest },
    });
    return data;
  },

  async registrarEntregaUniforme(payload: RegistrarEntregaUniformePayload): Promise<EntregaUniforme> {
    const { data } = await api.post('/api/compras/uniformes-entregas/', payload);
    return data;
  },

  async registrarDevolucaoUniforme(entregaId: string, payload: RegistrarDevolucaoUniformePayload): Promise<EntregaUniforme> {
    const { data } = await api.post(`/api/compras/uniformes-entregas/${entregaId}/devolver/`, payload);
    return data;
  },

  async registrarDevolucaoTotalUniforme(payload: DevolucaoTotalUniformePayload): Promise<DevolucaoTotalUniformeResultado> {
    const { data } = await api.post('/api/compras/uniformes-entregas/devolucao-total/', payload);
    return data;
  },

  async getColaboradoresUniformes(filtros: ColaboradorUniformesFiltros): Promise<PaginatedResponse<ColaboradorUniformes>> {
    const { page, pageSize, somenteEmPosse, ...rest } = filtros;
    const { data } = await api.get('/api/compras/uniformes-entregas/por-colaborador/', {
      params: { page, page_size: pageSize, somenteEmPosse: somenteEmPosse ? 1 : undefined, ...rest },
    });
    return data;
  },

  async getUniformesEmPosse(colaboradorId: string): Promise<UniformeEmPosse[]> {
    const { data } = await api.get('/api/compras/uniformes-entregas/em-posse/', { params: { colaboradorId } });
    return data;
  },

  async getMovimentacoesUniforme(filtros: MovimentacaoUniformeFiltros): Promise<PaginatedResponse<MovimentacaoUniforme>> {
    const { page, pageSize, ...rest } = filtros;
    const { data } = await api.get('/api/compras/uniformes-movimentacoes/', {
      params: { page, page_size: pageSize, ...rest },
    });
    return data;
  },

  // ─── Faturamento — Protocolos de envio de NF ────────────────────────────────

  async getProtocoloClientes(uso?: 'protocolo' | 'sgq'): Promise<ClienteProtocolo[]> {
    const { data } = await api.get('/api/faturamento/protocolo-clientes/', {
      params: uso ? { uso } : undefined,
    });
    return Array.isArray(data) ? data.map(normalizeClienteProtocolo) : data.results?.map(normalizeClienteProtocolo) ?? [];
  },

  async consultarCnpj(cnpj: string): Promise<CnpjConsultaResult> {
    const { data } = await api.get('/api/faturamento/protocolo-clientes/consultar-cnpj/', {
      params: { cnpj },
    });
    return data;
  },

  async createProtocoloCliente(payload: ClienteProtocoloPayload): Promise<ClienteProtocolo> {
    const { data } = await api.post('/api/faturamento/protocolo-clientes/', payload);
    return normalizeClienteProtocolo(data);
  },

  async updateProtocoloCliente(id: string, payload: Partial<ClienteProtocoloPayload>): Promise<ClienteProtocolo> {
    const { data } = await api.patch(`/api/faturamento/protocolo-clientes/${id}/`, payload);
    return normalizeClienteProtocolo(data);
  },

  async deleteProtocoloCliente(id: string): Promise<void> {
    await api.delete(`/api/faturamento/protocolo-clientes/${id}/`);
  },

  async getFiliais(clienteId: string): Promise<{ id: string; nome: string }[]> {
    const { data } = await api.get(`/api/faturamento/protocolo-clientes/${clienteId}/filiais/`);
    return (Array.isArray(data) ? data : data.results ?? []).map((f: any) => ({ id: String(f.id), nome: f.nome }));
  },

  async createFilial(clienteId: string, nome: string): Promise<{ id: string; nome: string }> {
    const { data } = await api.post(`/api/faturamento/protocolo-clientes/${clienteId}/filiais/`, { nome });
    return { id: String(data.id), nome: data.nome };
  },

  async deleteFilial(clienteId: string, filialId: string): Promise<void> {
    await api.delete(`/api/faturamento/protocolo-clientes/${clienteId}/filiais/${filialId}/`);
  },

  async getNdPagadores(search = ''): Promise<NdPagadoresResponse> {
    const { data } = await api.get('/api/faturamento/nds/pagadores/', {
      params: search.trim() ? { search: search.trim() } : undefined,
    });
    return {
      selecionados: Array.isArray(data?.selecionados) ? data.selecionados.map(normalizarPagadorNd) : [],
      disponiveis: Array.isArray(data?.disponiveis)
        ? data.disponiveis.map((item: { codCliente?: string; nome?: string; titulos?: number }) => ({
          ...normalizarPagadorNd(item),
          titulos: Number(item.titulos ?? 0),
        }))
        : [],
      lote: data?.lote?.label
        ? { label: String(data.lote.label), referenceDate: String(data.lote.referenceDate ?? '') }
        : null,
    };
  },

  async salvarNdPagadores(codigos: string[]): Promise<NdPagadorSelecionado[]> {
    const { data } = await api.put('/api/faturamento/nds/pagadores/', { codigos });
    return Array.isArray(data?.selecionados) ? data.selecionados.map(normalizarPagadorNd) : [];
  },

  async getNdTitulos(params: Partial<NdTitulosParams> = {}): Promise<NdTitulosResponse> {
    const query: Record<string, string | number> = {};
    if (params.page) query.page = params.page;
    if (params.pageSize) query.page_size = params.pageSize;
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.ordering) query.ordering = params.ordering;
    if (params.situacao) query.situacao = params.situacao;
    if (params.cliente) query.cliente = params.cliente;
    const { data } = await api.get('/api/faturamento/nds/titulos/', { params: query });
    return {
      ...paginatedFromResponse(data, normalizeNdTitulo),
      totalSaldo: parseReportAmount(data?.totalSaldo) ?? 0,
      resumo: {
        vencido: normalizeNdResumo(data?.resumo?.vencido),
        aVencer: normalizeNdResumo(data?.resumo?.aVencer),
      },
    };
  },

  async getProtocolosEnvio(params: ProtocoloQueryParams = {}): Promise<PaginatedResponse<ProtocoloEnvio>> {
    const { data } = await api.get('/api/faturamento/protocolos/', { params: buildProtocoloQueryParams(params) });
    return paginatedFromResponse(data, normalizeProtocoloEnvio);
  },

  async getProtocoloEnvioDraft(): Promise<ProtocoloEnvioDraft> {
    const { data } = await api.get('/api/faturamento/protocolos/draft/');
    return data as ProtocoloEnvioDraft;
  },

  async saveProtocoloEnvioDraft(payload: Omit<ProtocoloEnvioDraft, 'version' | 'updatedAt' | 'hasDraft'>): Promise<ProtocoloEnvioDraft> {
    const { data } = await api.put('/api/faturamento/protocolos/draft/', payload);
    return data as ProtocoloEnvioDraft;
  },

  async deleteProtocoloEnvioDraft(): Promise<void> {
    await api.delete('/api/faturamento/protocolos/draft/');
  },

  async createProtocoloEnvio(payload: CreateProtocoloPayload): Promise<ProtocoloEnvio> {
    const { data } = await api.post('/api/faturamento/protocolos/', payload);
    return normalizeProtocoloEnvio(data);
  },

  async updateProtocoloEnvio(id: string, payload: UpdateProtocoloPayload): Promise<ProtocoloEnvio> {
    const { data } = await api.patch(`/api/faturamento/protocolos/${id}/`, payload);
    return normalizeProtocoloEnvio(data);
  },

  async deleteProtocoloEnvio(id: string): Promise<void> {
    await api.delete(`/api/faturamento/protocolos/${id}/`);
  },

  async bulkDeleteProtocolos(ids: number[]): Promise<{ deleted: number }> {
    const { data } = await api.post('/api/faturamento/protocolos/bulk_delete/', { ids });
    return data;
  },

  async downloadProtocoloPdf(id: string): Promise<Blob> {
    const { data, headers } = await api.get(`/api/faturamento/protocolos/${id}/print_pdf/`, {
      responseType: 'blob',
    });
    return assertPdfBlob(data, headers);
  },

  async downloadProtocolosBulkPdf(ids: number[]): Promise<Blob> {
    const { data, headers } = await api.get('/api/faturamento/protocolos/bulk_print/', {
      params: { ids: ids.join(',') },
      responseType: 'blob',
    });
    return assertPdfBlob(data, headers);
  },

  async downloadProtocolosBulkLabels(ids: number[]): Promise<Blob> {
    const { data, headers, status } = await api.get('/api/faturamento/protocolos/bulk_print_labels/', {
      params: { ids: ids.join(',') },
      responseType: 'blob',
      validateStatus: () => true,
    });
    if (status === 404) {
      throw new Error(
        'Recurso de etiquetas não encontrado no servidor. Reinicie o backend (porta 8001) ou aguarde o deploy.',
      );
    }
    if (status < 200 || status >= 300) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível gerar as etiquetas dos protocolos.'));
    }
    return assertPdfBlob(data, headers);
  },

  async downloadProtocolosBulkExcel(ids: number[]): Promise<Blob> {
    const { data, headers, status } = await api.get('/api/faturamento/protocolos/bulk_export_excel/', {
      params: { ids: ids.join(',') },
      responseType: 'blob',
      validateStatus: () => true,
    });
    if (status < 200 || status >= 300) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível gerar a planilha dos protocolos.'));
    }
    return assertSpreadsheetBlob(data, headers);
  },

  async importProtocolosSpreadsheet(params: ProtocoloImportParams): Promise<ProtocoloImportResult> {
    const form = new FormData();
    form.append('file', params.file);
    form.append('clienteId', params.clienteId);
    if (params.dryRun) form.append('dryRun', 'true');
    const { data } = await api.post('/api/faturamento/protocolos/import_spreadsheet/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
      validateStatus: (s) => s === 200 || s === 400,
    });
    return data as ProtocoloImportResult;
  },

  async exportarModeloProtocolos(): Promise<Blob> {
    const { data, headers, status } = await api.get('/api/faturamento/protocolos/exportar_modelo/', {
      responseType: 'blob',
      validateStatus: () => true,
    });
    if (status < 200 || status >= 300) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível baixar a planilha de referência.'));
    }
    return assertSpreadsheetBlob(data, headers);
  },

  // ─── SGQ — Pesquisa de Satisfação (Django API) ──────────────────────────────

  async getSgqPesquisas(params: SgqPesquisaQueryParams = {}): Promise<PaginatedResponse<SgqPesquisa>> {
    const { data } = await api.get('/api/sgq/pesquisas-satisfacao/', {
      params: buildSgqPesquisaQueryParams(params),
    });
    return paginatedFromResponse(data, (raw) => raw as SgqPesquisa);
  },

  async getSgqPesquisaStats(params: SgqPesquisaQueryParams = {}): Promise<SgqPesquisaStats> {
    const { data } = await api.get('/api/sgq/pesquisas-satisfacao/stats/', {
      params: buildSgqPesquisaQueryParams(params),
    });
    return data as SgqPesquisaStats;
  },

  async createSgqPesquisa(payload: SgqPesquisaPayload): Promise<SgqPesquisa> {
    const { data } = await api.post('/api/sgq/pesquisas-satisfacao/', payload);
    return data as SgqPesquisa;
  },

  async bulkCreateSgqPesquisas(payloads: SgqPesquisaPayload[]): Promise<SgqPesquisa[]> {
    const { data } = await api.post('/api/sgq/pesquisas-satisfacao/bulk_create/', payloads);
    return data as SgqPesquisa[];
  },

  async updateSgqPesquisa(id: string, payload: Partial<SgqPesquisaPayload>): Promise<SgqPesquisa> {
    const { data } = await api.patch(`/api/sgq/pesquisas-satisfacao/${id}/`, payload);
    return data as SgqPesquisa;
  },

  async deleteSgqPesquisa(id: string): Promise<void> {
    await api.delete(`/api/sgq/pesquisas-satisfacao/${id}/`);
  },

  /** Nomes de motoristas já usados em qualquer filial — alimenta a sugestão do
   * formulário (evita o mesmo motorista sendo digitado de formas diferentes)
   * sem exigir um cadastro formal deles. */
  async getSgqMotoristas(escopo?: 'filial'): Promise<string[]> {
    const { data } = await api.get('/api/sgq/pesquisas-satisfacao/motoristas/', {
      params: escopo ? { escopo } : undefined,
    });
    return data as string[];
  },

  async getSgqLancadores(): Promise<string[]> {
    const { data } = await api.get('/api/sgq/pesquisas-satisfacao/lancadores/');
    return Array.isArray(data) ? data : [];
  },

  async getSgqIrisLotes(): Promise<{ pendentes: number; lotes: SgqIrisLote[] }> {
    const { data } = await api.get('/api/sgq/iris-ocr/lotes/');
    return {
      pendentes: Number(data?.pendentes) || 0,
      lotes: Array.isArray(data?.lotes) ? data.lotes : [],
    };
  },

  async getSgqIrisPendentes(): Promise<number> {
    const { data } = await api.get('/api/sgq/iris-ocr/lotes/', { params: { resumo: 1 } });
    return Number(data?.pendentes) || 0;
  },

  async aprovarSgqIrisLote(id: string, itens?: string[]): Promise<void> {
    await api.post(`/api/sgq/iris-ocr/lotes/${id}/aprovar/`, itens ? { itens } : {});
  },

  async descartarSgqIrisLote(id: string, itens?: string[]): Promise<void> {
    await api.post(`/api/sgq/iris-ocr/lotes/${id}/descartar/`, itens ? { itens } : {});
  },

  async getSgqClientes(params?: { incluirHistorico?: boolean }): Promise<SgqClienteOption[]> {
    const { data } = await api.get('/api/sgq/pesquisas-satisfacao/clientes/', {
      params: params?.incluirHistorico ? { incluirHistorico: true } : undefined,
    });
    return Array.isArray(data) ? data : [];
  },

  async getSgqLoteDraft(): Promise<SgqLoteDraft> {
    const { data } = await api.get('/api/sgq/pesquisas-satisfacao/lote-draft/');
    return data as SgqLoteDraft;
  },

  async saveSgqLoteDraft(rows: SgqLoteDraftRow[]): Promise<SgqLoteDraft> {
    const { data } = await api.put('/api/sgq/pesquisas-satisfacao/lote-draft/', { rows });
    return data as SgqLoteDraft;
  },

  async deleteSgqLoteDraft(): Promise<void> {
    await api.delete('/api/sgq/pesquisas-satisfacao/lote-draft/');
  },

  async getSgqFormDraft(): Promise<SgqFormDraft> {
    const { data } = await api.get('/api/sgq/pesquisas-satisfacao/form-draft/');
    return data as SgqFormDraft;
  },

  async saveSgqFormDraft(form: SgqLoteDraftRow): Promise<SgqFormDraft> {
    const { data } = await api.put('/api/sgq/pesquisas-satisfacao/form-draft/', { form });
    return data as SgqFormDraft;
  },

  async deleteSgqFormDraft(): Promise<void> {
    await api.delete('/api/sgq/pesquisas-satisfacao/form-draft/');
  },

  async exportSgqPesquisaImportTemplate(): Promise<Blob> {
    const { data, headers } = await api.get('/api/sgq/pesquisas-satisfacao/exportar-modelo/', {
      responseType: 'blob',
    });
    if (data instanceof Blob && data.type.includes('json')) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível baixar o modelo.'));
    }
    return assertSpreadsheetBlob(data, headers);
  },

  async previewSgqPesquisasSpreadsheet(file: File): Promise<SgqPesquisaImportPreview> {
    const form = new FormData();
    form.append('file', file);
    const { data } = await api.post('/api/sgq/pesquisas-satisfacao/import-preview/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data as SgqPesquisaImportPreview;
  },

  async importSgqPesquisasSpreadsheet(file: File, criadoPorUserId?: string): Promise<SgqPesquisaImportResult> {
    const form = new FormData();
    form.append('file', file);
    if (criadoPorUserId) form.append('criadoPorUserId', criadoPorUserId);
    const { data } = await api.post('/api/sgq/pesquisas-satisfacao/import-spreadsheet/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data as SgqPesquisaImportResult;
  },

  async getSgqResumoAnos(): Promise<SgqResumoAnosResponse> {
    const { data } = await api.get('/api/sgq/pesquisas-satisfacao/anos-resumo/');
    return data as SgqResumoAnosResponse;
  },

  async enviarResumoSgqPesquisas(payload: SendSgqResumoEmailParams): Promise<SendSgqResumoEmailResponse> {
    const { data } = await api.post('/api/sgq/pesquisas-satisfacao/enviar-resumo/', payload);
    return data as SendSgqResumoEmailResponse;
  },

  async getSgqEscoposAnalise(params?: { incluirInativos?: boolean }): Promise<SgqEscopoAnaliseCadastro[]> {
    const { data } = await api.get('/api/sgq/escopos-analise/', {
      params: params?.incluirInativos ? { incluirInativos: true } : undefined,
    });
    return Array.isArray(data) ? data : [];
  },

  async createSgqEscopoAnalise(payload: { label: string }): Promise<SgqEscopoAnaliseCadastro> {
    const { data } = await api.post('/api/sgq/escopos-analise/', payload);
    return data as SgqEscopoAnaliseCadastro;
  },

  async updateSgqEscopoAnalise(
    id: string,
    payload: Partial<Pick<SgqEscopoAnaliseCadastro, 'label' | 'ordem' | 'ativo'>>,
  ): Promise<SgqEscopoAnaliseCadastro> {
    const { data } = await api.patch(`/api/sgq/escopos-analise/${id}/`, payload);
    return data as SgqEscopoAnaliseCadastro;
  },

  async deleteSgqEscopoAnalise(id: string): Promise<void> {
    await api.delete(`/api/sgq/escopos-analise/${id}/`);
  },

  async createSgqEscopoAnaliseOpcao(payload: { escopoId: string; label: string }): Promise<SgqEscopoAnaliseOpcaoCadastro> {
    const { data } = await api.post('/api/sgq/escopos-analise-opcoes/', payload);
    return data as SgqEscopoAnaliseOpcaoCadastro;
  },

  async updateSgqEscopoAnaliseOpcao(
    id: string,
    payload: Partial<Pick<SgqEscopoAnaliseOpcaoCadastro, 'label' | 'ordem' | 'ativo'>>,
  ): Promise<SgqEscopoAnaliseOpcaoCadastro> {
    const { data } = await api.patch(`/api/sgq/escopos-analise-opcoes/${id}/`, payload);
    return data as SgqEscopoAnaliseOpcaoCadastro;
  },

  async deleteSgqEscopoAnaliseOpcao(id: string): Promise<void> {
    await api.delete(`/api/sgq/escopos-analise-opcoes/${id}/`);
  },

  async getUserDirectory(module = 'Marketing'): Promise<UserDirectoryEntry[]> {
    const { data } = await api.get('/api/auth/users/directory/', { params: { module } });
    return (data ?? []).map((item: Record<string, unknown>) => ({
      id: String(item.id),
      name: String(item.name ?? ''),
      googlePicture: (item.googlePicture as string) || null,
      googleEmail: (item.googleEmail as string) || null,
    }));
  },

  // ─── Marketing — Campanhas ───────────────────────────────────────────────

  async getCampanhas(params: { start?: string; end?: string; status?: string; search?: string } = {}): Promise<CampanhaMarketing[]> {
    const { data } = await api.get('/api/marketing/campanhas/', { params });
    return Array.isArray(data) ? data as CampanhaMarketing[] : (data.results ?? []) as CampanhaMarketing[];
  },

  async getCampanha(id: string): Promise<CampanhaMarketing> {
    const { data } = await api.get(`/api/marketing/campanhas/${id}/`);
    return data as CampanhaMarketing;
  },

  async getCampanhaQuadro(): Promise<CampanhaQuadro> {
    const { data } = await api.get('/api/marketing/campanhas/quadro/');
    return data as CampanhaQuadro;
  },

  async createCampanha(payload: CampanhaPayload): Promise<CampanhaMarketing> {
    const { data } = await api.post('/api/marketing/campanhas/', payload);
    return data as CampanhaMarketing;
  },

  async updateCampanha(id: string, payload: Partial<CampanhaPayload>): Promise<CampanhaMarketing> {
    const { data } = await api.patch(`/api/marketing/campanhas/${id}/`, payload);
    return data as CampanhaMarketing;
  },

  async deleteCampanha(id: string): Promise<void> {
    await api.delete(`/api/marketing/campanhas/${id}/`);
  },

  async moveCampanhaStatus(id: string, payload: { status: string; ordemKanban?: number }): Promise<CampanhaMarketing> {
    const { data } = await api.post(`/api/marketing/campanhas/${id}/mover-status/`, payload);
    return data as CampanhaMarketing;
  },

  async getCampanhaComentarios(id: string): Promise<CampanhaComentario[]> {
    const { data } = await api.get(`/api/marketing/campanhas/${id}/comentarios/`);
    return data as CampanhaComentario[];
  },

  async createCampanhaComentario(id: string, payload: { texto: string; mencoes?: string[] }): Promise<CampanhaComentario> {
    const { data } = await api.post(`/api/marketing/campanhas/${id}/comentarios/`, {
      texto: payload.texto,
      mencoes: (payload.mencoes ?? []).map((item) => Number(item)),
    });
    return data as CampanhaComentario;
  },

  async addCampanhaMembro(campanhaId: string, userId: string): Promise<CampanhaMembro> {
    const { data } = await api.post(`/api/marketing/campanhas/${campanhaId}/membros/`, { userId });
    return data as CampanhaMembro;
  },

  async removeCampanhaMembro(campanhaId: string, userId: string): Promise<void> {
    await api.post(`/api/marketing/campanhas/${campanhaId}/membros/remover/`, { userId });
  },

  async atribuirCampanhaAMim(campanhaId: string): Promise<CampanhaMarketing> {
    const { data } = await api.post(`/api/marketing/campanhas/${campanhaId}/atribuir-me/`);
    return data as CampanhaMarketing;
  },

  async participarCampanha(campanhaId: string): Promise<CampanhaMembro> {
    const { data } = await api.post(`/api/marketing/campanhas/${campanhaId}/participar/`);
    return data as CampanhaMembro;
  },

  async getGoogleDriveStatus(): Promise<GoogleDriveStatus> {
    const { data } = await api.get('/api/marketing/drive/status/');
    return data as GoogleDriveStatus;
  },

  async browseGoogleDrive(params: {
    folderId?: string;
    pageToken?: string;
    pageSize?: number;
    driveId?: string;
  } = {}): Promise<GoogleDriveBrowseResponse> {
    const { data } = await api.get('/api/marketing/drive/browse/', { params });
    return data as GoogleDriveBrowseResponse;
  },

  async fetchGoogleDriveThumbnail(fileId: string): Promise<string> {
    const { data } = await api.get('/api/marketing/drive/thumbnail/', {
      params: { fileId },
      responseType: 'blob',
    });
    return URL.createObjectURL(data as Blob);
  },

  async fetchGoogleDrivePreview(fileId: string): Promise<string> {
    const { data } = await api.get('/api/marketing/drive/preview/', {
      params: { fileId },
      responseType: 'blob',
    });
    return URL.createObjectURL(data as Blob);
  },

  async addCampanhaMidia(campanhaId: string, driveFileId: string): Promise<CampanhaMidia> {
    const { data } = await api.post(`/api/marketing/campanhas/${campanhaId}/midias/`, { driveFileId });
    return data as CampanhaMidia;
  },

  async removeCampanhaMidia(campanhaId: string, driveFileId: string): Promise<void> {
    await api.post(`/api/marketing/campanhas/${campanhaId}/midias/remover/`, { driveFileId });
  },

  async getSgqSipocSetores(): Promise<{ count: number; results: SgqSipocSetor[] }> {
    const { data } = await api.get('/api/sgq/sipoc-setores/');
    return data as { count: number; results: SgqSipocSetor[] };
  },

  async criarSgqSipocSetor(nome: string): Promise<SgqSipocSetor> {
    const { data } = await api.post('/api/sgq/sipoc-setores/', { nome });
    return data as SgqSipocSetor;
  },

  async atualizarSgqSipocSetor(id: number, nome: string): Promise<SgqSipocSetor> {
    const { data } = await api.patch(`/api/sgq/sipoc-setores/${id}/`, { nome });
    return data as SgqSipocSetor;
  },

  async excluirSgqSipocSetor(id: number): Promise<void> {
    await api.delete(`/api/sgq/sipoc-setores/${id}/`);
  },

  async getSgqSipocProcedimentos(params: { setor?: number | ''; search?: string } = {}): Promise<{ count: number; results: SgqSipocProcedimento[] }> {
    const { data } = await api.get('/api/sgq/sipoc-procedimentos/', {
      params: { setor: params.setor || undefined, search: params.search || undefined },
    });
    return data as { count: number; results: SgqSipocProcedimento[] };
  },

  async getSgqSipocProcedimento(id: number): Promise<SgqSipocProcedimento> {
    const { data } = await api.get(`/api/sgq/sipoc-procedimentos/${id}/`);
    return data as SgqSipocProcedimento;
  },

  async criarSgqSipocProcedimento(payload: { nome: string; setorId: number; descricao?: string }): Promise<SgqSipocProcedimento> {
    const { data } = await api.post('/api/sgq/sipoc-procedimentos/', payload);
    return data as SgqSipocProcedimento;
  },

  async atualizarSgqSipocProcedimento(id: number, payload: Partial<SgqSipocProcedimento> & { esquema?: SgqSipocEsquema }): Promise<SgqSipocProcedimento> {
    const { data } = await api.patch(`/api/sgq/sipoc-procedimentos/${id}/`, payload);
    return data as SgqSipocProcedimento;
  },

  async excluirSgqSipocProcedimento(id: number): Promise<void> {
    await api.delete(`/api/sgq/sipoc-procedimentos/${id}/`);
  },

  // ─── Frota ──────────────────────────────────────────────────────────────────

  async getOlhoVivoAno(ano: number): Promise<OlhoVivoAno> {
    const { data } = await api.get('/api/frota/olho-vivo/', { params: { ano } });
    return data as OlhoVivoAno;
  },

  async getOlhoVivo(params: { ano: number; mes: number }): Promise<OlhoVivoResposta> {
    const { data } = await api.get('/api/frota/olho-vivo/', { params });
    return data as OlhoVivoResposta;
  },

  async salvarOlhoVivo(payload: OlhoVivoSalvarPayload): Promise<OlhoVivoResposta> {
    const { data } = await api.put('/api/frota/olho-vivo/', payload);
    return data as OlhoVivoResposta;
  },

  async getUsuariosMotorista(params: {
    search?: string;
    page?: number;
    pageSize?: number;
    status?: 'ativo' | 'inativo';
  } = {}): Promise<PaginatedResponse<UsuarioMotorista>> {
    const { data } = await api.get('/api/frota/motoristas/usuarios/', {
      params: {
        search: params.search || undefined,
        page: params.page,
        page_size: params.pageSize,
        status: params.status || undefined,
      },
    });
    return paginatedFromResponse(data, (raw) => raw as UsuarioMotorista);
  },

  async getMotoristasElegiveis(): Promise<MotoristaElegivel[]> {
    const { data } = await api.get<MotoristaElegivel[]>('/api/frota/motoristas/elegiveis/');
    return data;
  },

  async cadastrarUsuarioMotorista(payload: { funcionarioId: string; password: string }): Promise<UsuarioMotorista> {
    const { data } = await api.post('/api/frota/motoristas/usuarios/', payload);
    return data;
  },

  async definirSenhaUsuarioMotorista(id: string, password: string): Promise<UsuarioMotorista> {
    const { data } = await api.patch(`/api/frota/motoristas/usuarios/${id}/senha/`, { password });
    return data;
  },

  async excluirUsuarioMotorista(id: string): Promise<void> {
    await api.delete(`/api/frota/motoristas/usuarios/${id}/`);
  },

  async getParametrosDesempenho(): Promise<ParametroBonificacao> {
    const { data } = await api.get('/api/frota/desempenho/parametros/');
    return data as ParametroBonificacao;
  },

  async salvarParametrosDesempenho(payload: ParametroBonificacao): Promise<ParametroBonificacao> {
    const { data } = await api.put('/api/frota/desempenho/parametros/', payload);
    return data as ParametroBonificacao;
  },

  async getCriteriosDesempenho(): Promise<{ grupos: GrupoCriterioDesempenho[] }> {
    const { data } = await api.get('/api/frota/desempenho/criterios/');
    return data as { grupos: GrupoCriterioDesempenho[] };
  },

  async criarGrupoDesempenho(payload: { nome: string }): Promise<void> {
    await api.post('/api/frota/desempenho/grupos/', payload);
  },

  async salvarGrupoDesempenho(id: string, payload: { nome: string; ativo: boolean }): Promise<void> {
    await api.patch(`/api/frota/desempenho/grupos/${id}/`, payload);
  },

  async excluirGrupoDesempenho(id: string): Promise<void> {
    await api.delete(`/api/frota/desempenho/grupos/${id}/`);
  },

  async criarCriterioDesempenho(payload: {
    grupoId: string;
    nome: string;
    descricao: string;
    pontos: string;
    zeraBonus: boolean;
  }): Promise<CriterioDesempenho> {
    const { data } = await api.post('/api/frota/desempenho/criterios/itens/', payload);
    return data as CriterioDesempenho;
  },

  async salvarCriterioDesempenho(id: string, payload: Partial<CriterioDesempenho>): Promise<CriterioDesempenho> {
    const { data } = await api.patch(`/api/frota/desempenho/criterios/itens/${id}/`, payload);
    return data as CriterioDesempenho;
  },

  async excluirCriterioDesempenho(id: string): Promise<void> {
    await api.delete(`/api/frota/desempenho/criterios/itens/${id}/`);
  },

  async getApuracaoDesempenho(params: { ano: number; mes: number; search?: string; page?: number; pageSize?: number }): Promise<ApuracaoDesempenho> {
    const { data } = await api.get('/api/frota/desempenho/apuracao/', {
      params: {
        ano: params.ano,
        mes: params.mes,
        search: params.search || undefined,
        page: params.page,
        page_size: params.pageSize,
      },
    });
    return data as ApuracaoDesempenho;
  },

  async getOcorrenciasDesempenho(params: { ano: number; mes: number; funcionarioId?: string }): Promise<OcorrenciaDesempenho[]> {
    const { data } = await api.get<OcorrenciaDesempenho[]>('/api/frota/desempenho/ocorrencias/', { params });
    return data;
  },

  async criarOcorrenciaDesempenho(payload: {
    funcionarioId: string;
    criterioId: string;
    data: string;
    quantidade: number;
    observacao?: string;
  }): Promise<OcorrenciaDesempenho> {
    const { data } = await api.post('/api/frota/desempenho/ocorrencias/', payload);
    return data as OcorrenciaDesempenho;
  },

  async excluirOcorrenciaDesempenho(id: string): Promise<void> {
    await api.delete(`/api/frota/desempenho/ocorrencias/${id}/`);
  },

  // ─── Comercial ──────────────────────────────────────────────────────────────

  async getClienteComercial(id: string): Promise<ClienteComercial> {
    const { data } = await api.get(`/api/comercial/clientes/${id}/`);
    return normalizeClienteComercial(data);
  },

  async getClientesComercial(params: ClienteComercialQueryParams = {}): Promise<PaginatedResponse<ClienteComercial>> {
    const { data } = await api.get('/api/comercial/clientes/', {
      params: {
        page: params.page,
        page_size: params.pageSize,
        search: params.search || undefined,
        situacao: params.situacao || undefined,
        homologacao: params.homologacao || undefined,
        fila: params.fila || undefined,
        com_produtos: params.comProdutos ? '1' : undefined,
        pendencia: params.pendencia || undefined,
        cliente: params.clienteId || undefined,
        ativos: params.ativos ? '1' : undefined,
      },
    });
    return paginatedFromResponse(data, normalizeClienteComercial);
  },

  async consultarCnpjComercial(cnpj: string): Promise<CnpjConsultaResult> {
    const { data } = await api.get('/api/comercial/clientes/consultar-cnpj/', {
      params: { cnpj },
    });
    return data;
  },

  async getClienteProdutosSugestoesComercial(): Promise<ClienteComercialProdutosSugestoes> {
    const { data } = await api.get('/api/comercial/clientes/produtos-sugestoes/');
    return {
      fispq: Array.isArray(data.fispq) ? data.fispq : [],
      classesRisco: Array.isArray(data.classesRisco) ? data.classesRisco : [],
      gruposEmbalagem: Array.isArray(data.gruposEmbalagem) ? data.gruposEmbalagem : [],
      onuComuns: Array.isArray(data.onuComuns) ? data.onuComuns : [],
      homologacao: Array.isArray(data.homologacao) ? data.homologacao : [],
      produtos: Array.isArray(data.produtos)
        ? data.produtos.map((item: { id?: string; nome?: string; fispq?: string; numeroOnu?: string; classeRisco?: string; grupoEmbalagem?: string }) => ({
          id: item.id ? String(item.id) : undefined,
          nome: item.nome ?? '',
          fispq: parseClienteComercialFispq(item.fispq),
          numeroOnu: item.numeroOnu ?? '',
          classeRisco: parseClienteComercialClasseRisco(item.classeRisco),
          grupoEmbalagem: parseClienteComercialGrupoEmbalagem(item.grupoEmbalagem),
        }))
        : [],
    };
  },

  async getValidacaoResumoComercial(search?: string): Promise<ClienteComercialValidacaoResumo> {
    const { data } = await api.get('/api/comercial/clientes/validacao-resumo/', {
      params: { search: search || undefined },
    });
    return {
      comProdutos: Number(data.comProdutos ?? 0),
      pendentes: Number(data.pendentes ?? 0),
      semProdutos: Number(data.semProdutos ?? 0),
      comImpeditivo: Number(data.comImpeditivo ?? 0),
      homologados: Number(data.homologados ?? 0),
      reprovados: Number(data.reprovados ?? 0),
    };
  },

  async createClienteComercial(payload: ClienteComercialPayload): Promise<ClienteComercial> {
    const { data } = await api.post('/api/comercial/clientes/', payload);
    return normalizeClienteComercial(data);
  },

  async updateClienteComercial(id: string, payload: Partial<ClienteComercialPayload>): Promise<ClienteComercial> {
    const { data } = await api.patch(`/api/comercial/clientes/${id}/`, payload);
    return normalizeClienteComercial(data);
  },

  async deleteClienteComercial(id: string): Promise<void> {
    await api.delete(`/api/comercial/clientes/${id}/`);
  },

  async homologarClienteComercial(id: string, payload: { decisao: 'homologado' | 'reprovado'; justificativa?: string }): Promise<ClienteComercial> {
    const { data } = await api.post(`/api/comercial/clientes/${id}/homologar/`, payload);
    return normalizeClienteComercial(data);
  },

  async getHomologacaoHistoricoClienteComercial(id: string): Promise<HomologacaoProdutoEvento[]> {
    const { data } = await api.get(`/api/comercial/clientes/${id}/homologacao-historico/`);
    return (Array.isArray(data) ? data : []).map((item: any) => ({
      id: String(item.id),
      status: item.status ?? '',
      justificativa: item.justificativa ?? '',
      produtosSnapshot: Array.isArray(item.produtosSnapshot) ? item.produtosSnapshot : [],
      usuarioNome: item.usuarioNome ?? '',
      dataCriacao: item.dataCriacao ?? '',
    }));
  },

  async getProdutosComercial(params: ProdutoComercialQueryParams = {}): Promise<PaginatedResponse<ProdutoComercial>> {
    const { data } = await api.get('/api/comercial/produtos/', {
      params: {
        page: params.page,
        page_size: params.pageSize,
        search: params.search || undefined,
        cliente: params.clienteId || undefined,
        tipo: params.tipoProduto || undefined,
        ativo: params.ativo == null ? undefined : params.ativo ? 'true' : 'false',
      },
    });
    return paginatedFromResponse(data, normalizeProdutoComercial);
  },

  async createProdutoComercial(payload: ProdutoComercialPayload): Promise<ProdutoComercial> {
    const { data } = await api.post('/api/comercial/produtos/', payload);
    return normalizeProdutoComercial(data);
  },

  async createProdutosComercialLote(payload: ProdutoComercialLotePayload): Promise<ProdutoComercial[]> {
    const { data } = await api.post('/api/comercial/produtos/lote/', payload);
    const results = Array.isArray(data?.results) ? data.results : [];
    return results.map(normalizeProdutoComercial);
  },

  async updateProdutoComercial(id: string, payload: Partial<ProdutoComercialPayload>): Promise<ProdutoComercial> {
    const { data } = await api.patch(`/api/comercial/produtos/${id}/`, payload);
    return normalizeProdutoComercial(data);
  },

  async deleteProdutoComercial(id: string): Promise<void> {
    await api.delete(`/api/comercial/produtos/${id}/`);
  },

  async getHistoricoClienteComercial(id: string): Promise<ClienteComercialHistorico> {
    const { data } = await api.get(`/api/comercial/clientes/${id}/historico/`);
    return {
      id: String(data.id),
      razaoSocial: data.razaoSocial ?? '',
      situacao: parseClienteComercialSituacao(data.situacao),
      clienteDesde: data.clienteDesde ?? null,
      totalPropostas: Number(data.totalPropostas) || 0,
      propostasAceitasCount: Number(data.propostasAceitasCount) || 0,
      propostasRecusadasCount: Number(data.propostasRecusadasCount) || 0,
      indiceAceitacao: data.indiceAceitacao == null || data.indiceAceitacao === ''
        ? null
        : Number(data.indiceAceitacao),
      propostasAceitas: Array.isArray(data.propostasAceitas)
        ? data.propostasAceitas.map((item: any) => ({
            id: String(item.id),
            numeroIdentificacao: item.numeroIdentificacao ?? '',
            tipo: normalizePropostaTipo(item.tipo),
            status: item.status === 'aprovada' ? 'aprovada' : item.status,
            dataProposta: item.dataProposta ?? null,
            dataAtualizacao: item.dataAtualizacao,
            vigencia: item.vigencia ?? '',
            valorEstimado: item.valorEstimado != null ? String(item.valorEstimado) : null,
          }))
        : [],
    };
  },

  async getPropostasComerciais(params: PropostaComercialQueryParams = {}): Promise<PaginatedResponse<PropostaComercial>> {
    const { data } = await api.get('/api/comercial/propostas/', {
      params: {
        page: params.page,
        page_size: params.pageSize,
        search: params.search || undefined,
        tipo: params.tipo,
        status: params.status,
        ordering: params.ordering,
      },
    });
    return paginatedFromResponse(data, normalizePropostaComercial);
  },

  async getPropostaComercial(id: string): Promise<PropostaComercial> {
    const { data } = await api.get(`/api/comercial/propostas/${id}/`);
    return normalizePropostaComercial(data);
  },

  async getPropostaComercialDraft(): Promise<PropostaComercialFormDraft> {
    const { data } = await api.get('/api/comercial/propostas/draft/');
    return data as PropostaComercialFormDraft;
  },

  async savePropostaComercialDraft(
    payload: Pick<PropostaComercialFormDraft, 'abaOperacao' | 'form'>,
  ): Promise<PropostaComercialFormDraft> {
    const { data } = await api.put('/api/comercial/propostas/draft/', payload);
    return data as PropostaComercialFormDraft;
  },

  async deletePropostaComercialDraft(): Promise<void> {
    await api.delete('/api/comercial/propostas/draft/');
  },

  async getPropostasComerciaisDashboard(clienteId?: string | null): Promise<PropostaComercialDashboard> {
    const { data } = await api.get('/api/comercial/propostas/dashboard/', {
      params: { cliente: clienteId || undefined },
    });
    const porStatus = data.porStatus || {};
    const porTipo = data.porTipo || {};
    return {
      total: Number(data.total ?? 0),
      porStatus: {
        rascunho: Number(porStatus.rascunho ?? 0),
        enviada: Number(porStatus.enviada ?? 0),
        aprovada: Number(porStatus.aprovada ?? 0),
        recusada: Number(porStatus.recusada ?? 0),
      },
      porTipo: {
        transporte_rodoviario: Number(porTipo.transporte_rodoviario ?? 0),
        armazenagem: Number(porTipo.armazenagem ?? 0),
      },
      porMes: Array.isArray(data.porMes)
        ? data.porMes.map((item: Record<string, unknown>) => ({
            mes: String(item.mes ?? ''),
            label: String(item.label ?? ''),
            criadas: Number(item.criadas ?? 0),
            aceitas: Number(item.aceitas ?? 0),
            recusadas: Number(item.recusadas ?? 0),
          }))
        : [],
      clientesComProposta: Array.isArray(data.clientesComProposta)
        ? data.clientesComProposta.map((item: Record<string, unknown>) => ({
            id: String(item.id ?? ''),
            nome: String(item.nome ?? '').trim(),
          })).filter((row: { id: string; nome: string }) => Boolean(row.id && row.nome))
        : [],
      recentes: Array.isArray(data.recentes)
        ? data.recentes.map((item: Record<string, unknown>) => ({
            id: String(item.id ?? ''),
            numeroIdentificacao: String(item.numeroIdentificacao ?? ''),
            clienteNome: String(item.clienteNome ?? ''),
            tipo: (item.tipo === 'armazenagem' ? 'armazenagem' : 'transporte_rodoviario') as PropostaComercialTipo,
            status: String(item.status ?? 'rascunho') as PropostaComercialStatus,
            dataProposta: item.dataProposta ? String(item.dataProposta) : null,
          }))
        : [],
    };
  },

  async createPropostaComercial(payload: PropostaComercialPayload): Promise<PropostaComercial> {
    const { data } = await api.post('/api/comercial/propostas/', payload);
    return normalizePropostaComercial(data);
  },

  async updatePropostaComercial(id: string, payload: Partial<PropostaComercialPayload>): Promise<PropostaComercial> {
    const { data } = await api.patch(`/api/comercial/propostas/${id}/`, payload);
    return normalizePropostaComercial(data);
  },

  async novaRevisaoPropostaComercial(id: string): Promise<PropostaComercial> {
    const { data } = await api.post(`/api/comercial/propostas/${id}/nova-revisao/`);
    return normalizePropostaComercial(data);
  },

  async calcularTrechoProposta(payload: {
    clienteId?: string | null;
    origem: string;
    destino: string;
    veiculoKey: string;
    km: string | number;
    margensVeiculo?: Array<{ bandaKey: string; margem: string }>;
  }) {
    const { data } = await api.post('/api/comercial/propostas/calcular-trecho/', payload);
    return data as {
      veiculo: string;
      veiculoKey: string;
      km: number;
      tarifaFrete: string;
      pedagio: string;
      gris: string;
      adValorem: string;
      grisAdvUnificado?: boolean;
      icms: string;
      prazoDias: string;
    };
  },

  async previewDistribuicaoProposta(payload: {
    clienteId?: string | null;
    margensVeiculo?: Array<{ bandaKey: string; margem: string }>;
  }) {
    const { data } = await api.post('/api/comercial/propostas/preview-distribuicao/', payload);
    return data;
  },

  async deletePropostaComercial(id: string): Promise<void> {
    await api.delete(`/api/comercial/propostas/${id}/`);
  },

  async reprogramarValidadePropostas(payload: {
    ids: string[];
    validade?: string;
    dataVencimento?: string;
    enviarAviso?: boolean;
    pdfs?: Blob[];
  }): Promise<ReprogramarValidadeResult> {
    const corpo = payload.pdfs?.length
      ? (() => {
          const form = new FormData();
          payload.ids.forEach((id) => form.append('ids', id));
          if (payload.validade) form.append('validade', payload.validade);
          if (payload.dataVencimento) form.append('dataVencimento', payload.dataVencimento);
          if (payload.enviarAviso) form.append('enviarAviso', 'true');
          payload.pdfs?.forEach((pdf, index) => form.append('pdf', pdf, `Proposta_comercial_${index + 1}.pdf`));
          return form;
        })()
      : payload;
    const { data } = await api.post('/api/comercial/propostas/reprogramar-validade/', corpo);
    return {
      dataVencimento: String(data?.dataVencimento ?? ''),
      aviso: data?.aviso
        ? {
            enviados: Number(data.aviso.enviados ?? 0),
            falhas: Array.isArray(data.aviso.falhas) ? data.aviso.falhas.map((item: unknown) => String(item)) : [],
          }
        : null,
    };
  },

  async enviarAvisoReprogramacao(payload: { ids: string[]; pdfs: Blob[] }): Promise<ReprogramarValidadeResult['aviso']> {
    const form = new FormData();
    payload.ids.forEach((id) => form.append('ids', id));
    payload.pdfs.forEach((pdf, index) => form.append('pdf', pdf, `Proposta_comercial_${index + 1}.pdf`));
    const { data } = await api.post('/api/comercial/propostas/enviar-aviso-reprogramacao/', form);
    const aviso = data?.aviso;
    return aviso
      ? {
          enviados: Number(aviso.enviados ?? 0),
          falhas: Array.isArray(aviso.falhas) ? aviso.falhas.map((item: unknown) => String(item)) : [],
        }
      : { enviados: 0, falhas: [] };
  },

  async getHistoricoSituacoesProposta(id: string): Promise<PropostaSituacaoEvento[]> {
    const { data } = await api.get(`/api/comercial/propostas/${id}/historico-situacoes/`);
    const itens = Array.isArray(data?.itens) ? data.itens : [];
    return itens.map((item: Record<string, unknown>) => ({
      em: String(item.em ?? ''),
      situacao: String(item.situacao ?? 'rascunho') as PropostaSituacaoEvento['situacao'],
      resumo: String(item.resumo ?? ''),
      usuario: String(item.usuario ?? ''),
    }));
  },

  async enviarEmailPropostaComercial(
    id: string,
    payload: { to?: string[]; cc?: string[]; pdf: Blob },
  ): Promise<{ success: boolean; message: string; to: string[]; cc: string[] }> {
    return this.enviarEmailPropostasComerciais([id], { to: payload.to, cc: payload.cc, pdfs: [payload.pdf] });
  },

  async enviarEmailPropostasComerciais(
    ids: string[],
    payload: {
      to?: string[];
      cc?: string[];
      pdfs: Blob[];
      revisoes?: string[];
      versoes?: string[];
      observacao?: string;
      confirmacaoLeitura?: boolean;
    },
  ): Promise<{ success: boolean; message: string; to: string[]; cc: string[] }> {
    const form = new FormData();
    ids.forEach((id) => form.append('ids', id));
    (payload.to ?? []).forEach((email) => form.append('to', email));
    (payload.cc ?? []).forEach((email) => form.append('cc', email));
    (payload.revisoes ?? []).forEach((revisao) => form.append('revisoes', revisao));
    (payload.versoes ?? []).forEach((versao) => form.append('versoes', versao));
    if (payload.observacao?.trim()) form.append('observacao', payload.observacao.trim());
    if (payload.confirmacaoLeitura) form.append('confirmacaoLeitura', 'true');
    payload.pdfs.forEach((pdf, index) => form.append('pdf', pdf, `Proposta_comercial_${index + 1}.pdf`));
    const { data } = await api.post('/api/comercial/propostas/enviar-email-lote/', form, {
      timeout: 180_000,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });
    return data;
  },

  async enviarRepassePropostaComercial(
    id: string,
    payload: { to: string[]; cc?: string[]; pdf: Blob; observacao?: string; versao?: string },
  ): Promise<{ success: boolean; message: string; to: string[]; cc: string[] }> {
    const form = new FormData();
    payload.to.forEach((email) => form.append('to', email));
    (payload.cc ?? []).forEach((email) => form.append('cc', email));
    if (payload.observacao?.trim()) form.append('observacao', payload.observacao.trim());
    if (payload.versao) form.append('versao', payload.versao);
    form.append('pdf', payload.pdf, 'Proposta_comercial.pdf');
    const { data } = await api.post(`/api/comercial/propostas/${id}/enviar-repasse/`, form, {
      timeout: 180_000,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    });
    return data;
  },

  async getTabelasFrete(params: TabelaFreteQueryParams = {}): Promise<PaginatedResponse<TabelaFrete>> {
    const { data } = await api.get('/api/comercial/tabela-frete/', {
      params: {
        page: params.page,
        page_size: params.pageSize,
        search: params.search || undefined,
        tipo: params.tipo || undefined,
        cliente: params.cliente || undefined,
        status: params.status || undefined,
        vigente: params.vigente ? 'true' : undefined,
      },
    });
    return paginatedFromResponse(data, mapTabelaFrete);
  },

  async getTabelaFrete(id: string): Promise<TabelaFrete> {
    const { data } = await api.get(`/api/comercial/tabela-frete/${id}/`);
    return mapTabelaFrete(data);
  },

  async getTabelaFreteHistoricoRevisoes(id: string): Promise<TabelaFreteRevisaoHistorico> {
    const { data } = await api.get(`/api/comercial/tabela-frete/${id}/historico-revisoes/`);
    return {
      tabelaAtualId: String(data.tabelaAtualId),
      codigo: data.codigo ?? '',
      nome: data.nome ?? '',
      revisoes: Array.isArray(data.revisoes)
        ? data.revisoes.map((item: any) => ({
            id: String(item.id),
            revisao: Number(item.revisao ?? 1),
            status: item.status === 'publicada' || item.status === 'expirada' || item.status === 'arquivada'
              ? item.status
              : 'rascunho',
            dataCriacao: item.dataCriacao ?? '',
            dataAtualizacao: item.dataAtualizacao ?? '',
            usuarioNome: item.usuarioNome ?? null,
            atual: Boolean(item.atual),
          }))
        : [],
    };
  },

  async createTabelaFrete(payload: TabelaFretePayload): Promise<TabelaFrete> {
    const { data } = await api.post('/api/comercial/tabela-frete/', payload);
    return mapTabelaFrete(data);
  },

  async updateTabelaFrete(id: string, payload: Partial<TabelaFretePayload>): Promise<TabelaFrete> {
    const { data } = await api.patch(`/api/comercial/tabela-frete/${id}/`, payload);
    return mapTabelaFrete(data);
  },

  async deleteTabelaFrete(id: string): Promise<void> {
    await api.delete(`/api/comercial/tabela-frete/${id}/`);
  },

  async previewTabelaFreteDistribuicao(config: Partial<TabelaFreteConfig>): Promise<{ config: TabelaFreteConfig; faixas: TabelaFreteFaixa[] }> {
    const { data } = await api.post('/api/comercial/tabela-frete/preview/', { config });
    return {
      config: data.config,
      faixas: Array.isArray(data.faixas) ? data.faixas : [],
    };
  },

  async publicarTabelaFrete(id: string): Promise<TabelaFrete> {
    const { data } = await api.post(`/api/comercial/tabela-frete/${id}/publicar/`);
    return mapTabelaFrete(data);
  },

  async arquivarTabelaFrete(id: string): Promise<TabelaFrete> {
    const { data } = await api.post(`/api/comercial/tabela-frete/${id}/arquivar/`);
    return mapTabelaFrete(data);
  },

  async reativarTabelaFrete(id: string): Promise<TabelaFrete> {
    const { data } = await api.post(`/api/comercial/tabela-frete/${id}/reativar/`);
    return mapTabelaFrete(data);
  },

  async novaRevisaoTabelaFrete(id: string): Promise<TabelaFrete> {
    const { data } = await api.post(`/api/comercial/tabela-frete/${id}/nova-revisao/`);
    return mapTabelaFrete(data);
  },

  async descartarRevisaoTabelaFrete(id: string): Promise<TabelaFrete> {
    const { data } = await api.post(`/api/comercial/tabela-frete/${id}/descartar-revisao/`);
    return mapTabelaFrete(data);
  },

  async exportarTabelaFrete(id: string): Promise<Blob> {
    const { data, headers, status } = await api.get(`/api/comercial/tabela-frete/${id}/exportar/`, {
      responseType: 'blob',
      validateStatus: () => true,
    });
    if (status < 200 || status >= 300) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível exportar a tabela de frete.'));
    }
    return assertSpreadsheetBlob(data, headers);
  },

  async simularTabelaFrete(
    id: string,
    payload: {
      km: number;
      pesoKg: number;
      modalidade?: string;
      valorNf?: string | null;
      ufOrigem?: string;
      ufDestino?: string;
    },
  ): Promise<TabelaFreteSimulacaoResult> {
    const { data } = await api.post(`/api/comercial/tabela-frete/${id}/simular/`, payload);
    return mapSimulacaoTabelaFrete(data as Record<string, unknown>);
  },

  async calcularIcmsFreteComercial(payload: {
    total: string;
    subtotal?: string;
    pedagio?: string;
    ufOrigem: string;
    ufDestino: string;
  }): Promise<TabelaFreteSimulacaoIcms> {
    const { data } = await api.post('/api/comercial/icms-frete/', payload);
    return {
      ufOrigem: data.ufOrigem ?? payload.ufOrigem,
      ufDestino: data.ufDestino ?? payload.ufDestino,
      tipo: data.tipo === 'interno' ? 'interno' : 'interestadual',
      aliquotaPercent: Number(data.aliquotaPercent) || 0,
      valor: String(data.valor ?? '0.00'),
      totalComIcms: String(data.totalComIcms ?? payload.total),
      incluiPedagioNaBase: data.incluiPedagioNaBase !== false,
    };
  },

  async calcularRotaDistanciaComercial(payload: RotaDistanciaPayload): Promise<RotaDistanciaResult> {
    const { data } = await api.post('/api/comercial/rota-distancia/', payload);
    return {
      modo: data.modo ?? payload.modo ?? 'cidade',
      cidadeOrigem: data.cidadeOrigem ?? undefined,
      cidadeDestino: data.cidadeDestino ?? undefined,
      enderecoOrigem: data.enderecoOrigem ?? undefined,
      enderecoDestino: data.enderecoDestino ?? undefined,
      km: Number(data.km) || 0,
      distanciaMetros: Number(data.distanciaMetros) || 0,
      provedor: data.provedor === 'google' ? 'google' : data.provedor === 'osm' ? 'osm' : undefined,
    };
  },

  async buscarEnderecosComercial(q: string, tipo: 'endereco' | 'cidade' = 'endereco'): Promise<EnderecoSugestao[]> {
    const { data } = await api.get('/api/comercial/enderecos/buscar/', { params: { q, tipo } });
    const results = Array.isArray(data?.results) ? data.results : [];
    return results.map((item: { label?: string; lat?: number; lon?: number; uf?: string }) => ({
      label: item.label ?? '',
      lat: Number(item.lat) || 0,
      lon: Number(item.lon) || 0,
      uf: item.uf ? String(item.uf).toUpperCase().slice(0, 2) : undefined,
    })).filter((item: EnderecoSugestao) => item.label);
  },

  async reversoEnderecoComercial(lat: number, lon: number): Promise<EnderecoSugestao> {
    const { data } = await api.get('/api/comercial/enderecos/reverso/', { params: { lat, lon } });
    return {
      label: data?.label ?? '',
      lat: Number(data?.lat) || lat,
      lon: Number(data?.lon) || lon,
      uf: data?.uf ? String(data.uf).toUpperCase().slice(0, 2) : undefined,
    };
  },

  async getGoogleMapsConfigComercial(): Promise<GoogleMapsConfigComercial> {
    const { data } = await api.get('/api/comercial/maps-config/');
    return {
      enabled: Boolean(data?.enabled && data?.apiKey),
      apiKey: data?.apiKey ? String(data.apiKey) : null,
    };
  },

  async createTabelaFreteLinha(payload: TabelaFreteLinhaPayload): Promise<TabelaFreteLinha> {
    const { data } = await api.post('/api/comercial/tabela-frete-linhas/', payload);
    return mapTabelaFreteLinha(data);
  },

  async updateTabelaFreteLinha(id: string, payload: Partial<TabelaFreteLinhaPayload>): Promise<TabelaFreteLinha> {
    const { data } = await api.patch(`/api/comercial/tabela-frete-linhas/${id}/`, payload);
    return mapTabelaFreteLinha(data);
  },

  async deleteTabelaFreteLinha(id: string): Promise<void> {
    await api.delete(`/api/comercial/tabela-frete-linhas/${id}/`);
  },

  async getGeneralidadesComercial(
    clienteId: string | null,
    tipo: TipoGeneralidadeComercial,
  ): Promise<CatalogoGeneralidadesComercial> {
    const { data } = await api.get('/api/comercial/generalidades/', {
      params: { cliente: clienteId || 'padrao', tipo },
    });
    return normalizeCatalogoGeneralidades(data, tipo, clienteId);
  },

  async saveGeneralidadesComercial(
    clienteId: string | null,
    tipo: TipoGeneralidadeComercial,
    items: PropostaCondicaoComercial[],
    aplicar?: 'todos' | 'novos',
  ): Promise<CatalogoGeneralidadesComercial> {
    const { data } = await api.put('/api/comercial/generalidades/', {
      clienteId: clienteId || null,
      tipo,
      items,
      aplicar: clienteId ? undefined : aplicar,
    });
    return normalizeCatalogoGeneralidades(data, tipo, clienteId);
  },

  async deleteGeneralidadesComercial(
    clienteId: string,
    tipo: TipoGeneralidadeComercial,
  ): Promise<CatalogoGeneralidadesComercial> {
    const { data } = await api.delete('/api/comercial/generalidades/', {
      params: { cliente: clienteId, tipo },
    });
    return normalizeCatalogoGeneralidades(data, tipo, clienteId);
  },

  async getIcmsUfsComercial(): Promise<IcmsUfConfig> {
    const { data } = await api.get('/api/comercial/icms-ufs/');
    return {
      ufs: Array.isArray(data?.ufs) ? data.ufs : [],
      regioes: Array.isArray(data?.regioes) ? data.regioes : [],
      aliquotas: data?.aliquotas ?? {},
      atualizadoEm: data?.atualizadoEm ?? undefined,
    };
  },

  async saveIcmsUfsComercial(aliquotas: IcmsUfAliquotas): Promise<IcmsUfConfig> {
    const { data } = await api.put('/api/comercial/icms-ufs/', { aliquotas });
    return {
      ufs: Array.isArray(data?.ufs) ? data.ufs : [],
      regioes: Array.isArray(data?.regioes) ? data.regioes : [],
      aliquotas: data?.aliquotas ?? {},
      atualizadoEm: data?.atualizadoEm ?? undefined,
    };
  },

  async restaurarIcmsUfsComercial(): Promise<IcmsUfConfig> {
    const { data } = await api.post('/api/comercial/icms-ufs/', { acao: 'restaurar-padrao' });
    return {
      ufs: Array.isArray(data?.ufs) ? data.ufs : [],
      regioes: Array.isArray(data?.regioes) ? data.regioes : [],
      aliquotas: data?.aliquotas ?? {},
      atualizadoEm: data?.atualizadoEm ?? undefined,
    };
  },

  async getParametrosComercial(): Promise<ParametrosComercial> {
    const { data } = await api.get('/api/comercial/parametros/');
    return normalizeParametrosComercial(data);
  },

  async saveParametrosComercial(payload: ParametrosComercialPayload): Promise<ParametrosComercial> {
    const { data } = await api.put('/api/comercial/parametros/', payload);
    return normalizeParametrosComercial(data);
  },

  async getVeiculosComercial(params: { ativo?: boolean } = {}): Promise<VeiculoComercial[]> {
    const { data } = await api.get('/api/comercial/veiculos/', {
      params: params.ativo ? { ativo: 'true' } : undefined,
    });
    return Array.isArray(data) ? data : [];
  },

  async createVeiculoComercial(payload: VeiculoComercialPayload): Promise<VeiculoComercial> {
    const { data } = await api.post('/api/comercial/veiculos/', payload);
    return data;
  },

  async updateVeiculoComercial(id: string, payload: VeiculoComercialPayload): Promise<VeiculoComercial> {
    const { data } = await api.patch(`/api/comercial/veiculos/${id}/`, payload);
    return data;
  },

  async deleteVeiculoComercial(id: string): Promise<void> {
    await api.delete(`/api/comercial/veiculos/${id}/`);
  },

  async restaurarParametrosComercial(): Promise<ParametrosComercial> {
    const { data } = await api.post('/api/comercial/parametros/', { acao: 'restaurar-padrao' });
    return normalizeParametrosComercial(data);
  },

  async getCamiloPartes(): Promise<CamiloParteGrupo[]> {
    const { data } = await api.get('/api/camilo/partes/');
    return data.grupos ?? [];
  },

  async getCamiloAgentes(): Promise<CamiloAgente[]> {
    const { data } = await api.get('/api/camilo/agentes/');
    return Array.isArray(data) ? data : [];
  },

  async createCamiloAgente(payload: CamiloAgentePayload): Promise<CamiloAgente> {
    const { data } = await api.post('/api/camilo/agentes/', payload);
    return data;
  },

  async updateCamiloAgente(id: string, payload: CamiloAgentePayload): Promise<CamiloAgente> {
    const { data } = await api.patch(`/api/camilo/agentes/${id}/`, payload);
    return data;
  },

  async deleteCamiloAgente(id: string): Promise<void> {
    await api.delete(`/api/camilo/agentes/${id}/`);
  },

  async getCamiloChatPadrao(): Promise<CamiloChatPadrao> {
    const { data } = await api.get('/api/camilo/chat-padrao/');
    return {
      nome: typeof data?.nome === 'string' && data.nome.trim() ? data.nome.trim() : 'Camilo',
      instrucao: typeof data?.instrucao === 'string' ? data.instrucao : undefined,
      instrucaoPadrao: typeof data?.instrucaoPadrao === 'string' ? data.instrucaoPadrao : undefined,
      nomePadrao: typeof data?.nomePadrao === 'string' ? data.nomePadrao : 'Camilo',
    };
  },

  async getCamiloMatrizDocumentos(): Promise<PaginatedResponse<DocumentoRH>> {
    const { data } = await api.get('/api/camilo/matriz-empresarial/documentos/');
    return data;
  },

  async getCamiloMatrizPastas(): Promise<PaginatedResponse<PastaMatrizRH>> {
    const { data } = await api.get('/api/camilo/matriz-empresarial/pastas/');
    return data;
  },

  async createCamiloMatrizPasta(nome: string, parentId?: string | null): Promise<PastaMatrizRH> {
    const { data } = await api.post('/api/camilo/matriz-empresarial/pastas/', { nome, parentId: parentId || null });
    return data;
  },

  async renomearCamiloMatrizPasta(id: string, nome: string): Promise<PastaMatrizRH> {
    const { data } = await api.post(`/api/camilo/matriz-empresarial/pastas/${id}/renomear/`, { nome });
    return data;
  },

  async deleteCamiloMatrizPasta(id: string): Promise<void> {
    await api.delete(`/api/camilo/matriz-empresarial/pastas/${id}/`);
  },

  async createCamiloMatrizDocumento(titulo: string, driveFileId: string, pastaId?: string | null): Promise<DocumentoRH> {
    const { data } = await api.post('/api/camilo/matriz-empresarial/documentos/', { titulo, driveFileId, pastaId: pastaId || null });
    return data;
  },

  async renomearCamiloMatrizDocumento(id: string, titulo: string): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/camilo/matriz-empresarial/documentos/${id}/renomear/`, { titulo });
    return data;
  },

  async substituirCamiloMatrizDocumento(id: string, titulo: string, driveFileId: string): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/camilo/matriz-empresarial/documentos/${id}/substituir/`, { titulo, driveFileId });
    return data;
  },

  async deleteCamiloMatrizDocumento(id: string): Promise<void> {
    await api.delete(`/api/camilo/matriz-empresarial/documentos/${id}/`);
  },

  async downloadCamiloMatrizDocumento(id: string): Promise<Blob> {
    const { data } = await api.get(`/api/camilo/matriz-empresarial/documentos/${id}/arquivo/`, { responseType: 'blob' });
    return data;
  },

  async moverCamiloMatrizDocumento(id: string, pastaId: string | null): Promise<DocumentoRH> {
    const { data } = await api.post(`/api/camilo/matriz-empresarial/documentos/${id}/mover/`, { pastaId });
    return data;
  },

  async getCamiloMatrizDriveStatus(): Promise<GoogleDriveStatus> {
    const { data } = await api.get('/api/camilo/matriz-empresarial/drive/status/');
    return data as GoogleDriveStatus;
  },

  async browseCamiloMatrizDrive(params: {
    folderId?: string;
    pageToken?: string;
    pageSize?: number;
    driveId?: string;
  } = {}): Promise<GoogleDriveBrowseResponse> {
    const { data } = await api.get('/api/camilo/matriz-empresarial/drive/browse/', { params });
    return data as GoogleDriveBrowseResponse;
  },

  async salvarCamiloChatPadrao(payload: CamiloChatPadraoPayload): Promise<CamiloChatPadrao> {
    const { data } = await api.put('/api/camilo/chat-padrao/', payload);
    return {
      nome: typeof data?.nome === 'string' && data.nome.trim() ? data.nome.trim() : 'Camilo',
      instrucao: typeof data?.instrucao === 'string' ? data.instrucao : '',
      instrucaoPadrao: typeof data?.instrucaoPadrao === 'string' ? data.instrucaoPadrao : undefined,
      nomePadrao: typeof data?.nomePadrao === 'string' ? data.nomePadrao : 'Camilo',
    };
  },

  async conversarCamilo(
    pergunta: string,
    historico: { papel: 'user' | 'assistant'; texto: string }[] = [],
    voz = false,
  ): Promise<{ resposta: string; titulo?: string; contextoUsado?: number; contextoLimite?: number; ata?: CamiloAta }> {
    const { data } = await api.post('/api/camilo/conversar/', {
      pergunta,
      historico,
      ...(voz ? { voz: true } : {}),
    });
    return { ...data, ata: normalizarCamiloAta(data?.ata) };
  },

  async consultarCamiloAgente(
    id: string,
    pergunta: string,
    historico: { papel: 'user' | 'assistant'; texto: string }[] = [],
    voz = false,
  ): Promise<CamiloConsulta> {
    const { data } = await api.post(`/api/camilo/agentes/${id}/consultar/`, {
      pergunta,
      historico,
      ...(voz ? { voz: true } : {}),
    });
    return { ...data, ata: normalizarCamiloAta(data?.ata) };
  },

  async enviarEmailCamiloAta(payload: {
    to: string[];
    cc: string[];
    titulo: string;
    observacao?: string;
    pdf: Blob;
  }): Promise<{ success: boolean; message: string }> {
    const form = new FormData();
    payload.to.forEach((email) => form.append('to', email));
    payload.cc.forEach((email) => form.append('cc', email));
    form.append('titulo', payload.titulo);
    if (payload.observacao) form.append('observacao', payload.observacao);
    form.append('pdf', payload.pdf, 'ata-reuniao.pdf');
    const { data } = await api.post('/api/camilo/atas/enviar-email/', form);
    return data;
  },

  async getCamiloMeuTermo(): Promise<CamiloMeuTermo> {
    const { data } = await api.get('/api/camilo/termo/');
    return normalizarMeuTermo(data);
  },

  async aceitarCamiloTermo(): Promise<CamiloMeuTermo> {
    const { data } = await api.post('/api/camilo/termo/', {});
    return normalizarMeuTermo(data);
  },

  async getCamiloTermoVigente(): Promise<CamiloTermoVersao> {
    const { data } = await api.get('/api/camilo/termos/vigente/');
    return normalizarTermoVersao(data);
  },

  async publicarCamiloTermo(payload: CamiloTermoPublicacao): Promise<CamiloTermoVersao> {
    const { data } = await api.post('/api/camilo/termos/vigente/', payload);
    return normalizarTermoVersao(data);
  },

  async getCamiloTermosAceitos(
    search = '',
    page = 1,
    pageSize = 10,
    ordering: 'data_asc' | 'data_desc' = 'data_desc',
  ): Promise<CamiloTermoAceiteLista> {
    const params: { search?: string; page: number; page_size: number; ordering: 'data_asc' | 'data_desc' } = {
      page,
      page_size: pageSize,
      ordering,
    };
    if (search.trim()) params.search = search.trim();
    const { data } = await api.get('/api/camilo/termos/', { params });
    const results = Array.isArray(data?.results) ? data.results : [];
    return {
      count: typeof data?.count === 'number' ? data.count : results.length,
      results: results.map((item: CamiloTermoAceite) => ({
        id: String(item.id),
        nome: item.nome || '',
        username: item.username || '',
        versao: item.versao || '',
        aceitoEm: item.aceitoEm || '',
      })),
    };
  },

  async sintetizarVozCamilo(texto: string): Promise<Blob> {
    const { data, headers, status } = await api.post('/api/camilo/voz/', { texto }, {
      responseType: 'blob',
      validateStatus: () => true,
    });
    const tipo = String(headers['content-type'] || '');
    if (status < 200 || status >= 300 || !tipo.includes('audio')) {
      throw new Error('sem audio');
    }
    return data as Blob;
  },

  async downloadCamiloTermoComprovante(id: string): Promise<Blob> {
    const { data, headers, status } = await api.get(`/api/camilo/termos/${id}/comprovante/`, {
      responseType: 'blob',
      validateStatus: () => true,
    });
    if (status < 200 || status >= 300) {
      throw new Error(await readBlobErrorMessage(data, 'Não foi possível gerar o comprovante.'));
    }
    return assertPdfBlob(data, headers);
  },

  async listarArquivosAmbiente(): Promise<ArquivoAmbienteLista> {
    const { data } = await api.get('/api/arquivos/');
    const arquivos = Array.isArray(data?.arquivos) ? data.arquivos : [];
    return {
      configurado: data?.configurado === true,
      arquivos: arquivos.map((item: ArquivoAmbiente) => ({
        id: String(item.id),
        nome: item.nome || '',
        ambiente: item.ambiente || '',
        filial: item.filial || '',
        mime: item.mime || '',
        tamanho: Number(item.tamanho) || 0,
        criadoEm: item.criadoEm || '',
        criadoPor: item.criadoPor || '',
      })),
    };
  },

  async enviarArquivoAmbiente(arquivo: File): Promise<ArquivoAmbiente> {
    const form = new FormData();
    form.append('arquivo', arquivo);
    const { data } = await api.post('/api/arquivos/', form);
    return data as ArquivoAmbiente;
  },

  async baixarArquivoAmbiente(id: string): Promise<Blob> {
    const { data } = await api.get(`/api/arquivos/${id}/baixar/`, { responseType: 'blob' });
    return data as Blob;
  },

  async removerArquivoAmbiente(id: string): Promise<void> {
    await api.delete(`/api/arquivos/${id}/`);
  },

};

