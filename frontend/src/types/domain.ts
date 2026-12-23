/** Tipos de domínio compartilhados entre frontend e API Django. */

export interface User {
  id: string;
  username: string;
  name: string;
  /** Cargo operacional (opcional). */
  cargo: string;
  /** Telefone de contato (opcional) — assinatura do e-mail comercial. */
  telefone: string;
  /** CPF formatado. Vazio nos cadastros anteriores à obrigatoriedade. */
  cpf: string;
  roleId: string;
  status: string;
  lastLogin: string | null;
  environments: string[];
  filiais: Record<string, string[]>;
  /** Indicadores liberados no ambiente Indicadores; lista vazia = todos. */
  indicadores: string[];
  /** Recorte de filiais por indicador (ex.: {"movimentacao-rh": ["MATRIZ"]}); ausente = todas. */
  indicadorFiliais: Record<string, string[]>;
  /** Funções extras liberadas por ambiente (ex.: {"Faturamento": ["excluir-protocolos"]}). */
  funcoes: Record<string, string[]>;
  /** Filiais de cada função. Vazio na função = todas as filiais do ambiente. */
  funcaoFiliais: Record<string, Record<string, string[]>>;
  /** Abas de menu liberadas por ambiente (exceto Indicadores). Vazio no módulo = todas. */
  abas: Record<string, string[]>;
  /** Filiais de cada rotina. Vazio na rotina = todas as filiais do ambiente. */
  abaFiliais: Record<string, Record<string, string[]>>;
  /** True libera as rotinas de auditorias para quem já tem o SGQ. No Azure, false: só administrador e quem teve a rotina gravada. */
  sgqAuditoriasLiberadas?: boolean;
  /** True libera o SIPOC para quem já tem o SGQ. No Azure, false: só quem teve a rotina gravada. */
  sgqSipocLiberado?: boolean;
  googleEmail: string | null;
  googleLinkedAt: string | null;
  googlePicture: string | null;
  mustChangePassword: boolean;
}

export interface UserDirectoryEntry {
  id: string;
  name: string;
  googlePicture: string | null;
  googleEmail: string | null;
}

export interface GoogleContact {
  name: string;
  email: string;
  photo: string | null;
}

export interface GoogleContactsResponse {
  contacts: GoogleContact[];
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface SystemLog {
  id: string;
  timestamp: string;
  userId: string;
  username?: string;
  action: string;
  details: string;
}

export interface AuditLogQueryParams extends ListQueryParams {
  action?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface UserQueryParams extends ListQueryParams {
  roleId?: string;
  status?: string;
}

export interface AuditLogFacets {
  actions: string[];
}

export interface ReciclarLogsPayload {
  olderThanDays?: 30 | 90 | 180 | 365;
  all?: boolean;
}

export interface PagarRow {
  id?: string;
  selected?: boolean;
  filial: string;
  codForn: string;
  fornecedor: string;
  titulo: string;
  tipo: string;
  emissao: string;
  vencimento: string;
  vencimentoReal: string;
  valor: number;
  saldo: number;
  historico: string;
}

export interface ReceberRow {
  id?: string;
  selected?: boolean;
  filial: string;
  codCliente: string;
  cliente: string;
  titulo: string;
  natureza: string;
  emissao: string;
  vencimento: string;
  vencimentoReal: string;
  valor: number;
  saldo: number;
  historico: string;
}

export interface AgingRow {
  id?: string;
  selected?: boolean;
  origem: string;
  codCliente: string;
  cliente: string;
  loja: string;
  docto: string;
  serie: string;
  tipo: string;
  emissao: string;
  vencimento: string;
  regiao: string;
  total: number;
}

export interface ReportBatch {
  id: string;
  label: string;
  date: string;
  updatedBy: string;
  importedReports: { pagar: boolean; receber: boolean; aging: boolean };
  isActive: boolean;
}

export interface ReportBatchesResponse {
  results: ReportBatch[];
  maxBatches: number;
}

export type ReportImportType = 'pagar' | 'receber' | 'aging';

export interface ImportIssue {
  row?: number;
  field?: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ReportImportResult {
  type: ReportImportType;
  fileName: string;
  success: boolean;
  rowCount: number;
  skippedRows: number;
  issues: ImportIssue[];
  data: unknown[];
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
}

export interface Notificacao {
  id: string;
  ambiente: string;
  tipo: string;
  titulo: string;
  mensagem: string;
  link: string;
  lida: boolean;
  lidaEm: string | null;
  criadaEm: string;
}

export interface PushNotificacoesConfig {
  habilitado: boolean;
  publicKey: string;
}

export interface PushInscricaoPayload {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export interface ListQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface CteComponenteFrete {
  nome: string;
  valor: number;
}

export interface CteRecebido {
  id: number;
  numero: string;
  serie: string;
  emissao: string;
  cfop: string;
  naturezaOperacao: string;
  protocolo: string;
  situacao: string;
  autorizadoEm: string | null;
  modal: string;
  tipoCte: string;
  tipoServico: string;
  emitente: string;
  emitenteDocumento: string;
  emitenteIe: string;
  emitenteFantasia: string;
  emitenteEndereco: string;
  emitenteFone: string;
  remetente: string;
  remetenteDocumento: string;
  remetenteIe: string;
  remetenteEndereco: string;
  remetenteFone: string;
  remetenteEmail: string;
  destinatario: string;
  destinatarioDocumento: string;
  destinatarioIe: string;
  destinatarioEndereco: string;
  destinatarioFone: string;
  destinatarioEmail: string;
  tomador: string;
  origem: string;
  destino: string;
  produto: string;
  embalagem: string;
  pesoKg: number;
  volumes: number | null;
  valorCarga: number;
  previsaoEntrega: string | null;
  notasFiscais: string[];
  observacao: string;
  frete: number;
  valorReceber: number | null;
  componentesFrete: CteComponenteFrete[];
  icmsCst: string;
  icmsBase: number | null;
  icmsAliquota: number | null;
  icmsValor: number | null;
  totalTributos: number | null;
  chave: string;
}

export interface CteRecebidoQueryParams extends ListQueryParams {}

export interface CteImportacaoDuplicada {
  arquivo: string;
  chave: string;
  numero: string;
  serie: string;
}

export interface CteImportacaoErro {
  arquivo: string;
  detail: string;
}

export interface CteImportacaoResultado {
  importados: CteRecebido[];
  duplicados: CteImportacaoDuplicada[];
  erros: CteImportacaoErro[];
}

export interface ReportQueryParams extends ListQueryParams {
  filial?: string;
  party?: string;
  tipo?: string;
}

export interface ReportFacets {
  filiais: string[];
  parties: string[];
  tipos: string[];
}

export interface BillingQueryParams extends ListQueryParams {
  branch?: string;
  startDate?: string;
  endDate?: string;
  /** Quando true, pede ao backend todos os registros sem paginação (uso em exportação). */
  export?: boolean;
}

export interface AdjustmentQueryParams extends ListQueryParams {
  date?: string;
  type?: string;
}

export interface BalanceHistoryQueryParams extends ListQueryParams {
  bank?: string;
  type?: string;
  accountId?: number;
}

export interface BillingRecord {
  id: number;
  date: string;
  branch: string;
  value: number;
  notesCount: number;
  trend?: 'up' | 'down' | 'equal' | 'none';
}

export interface MetaFaturamentoConfigMes {
  id: number | null;
  mes: number;
  nomeMes: string;
  valor: number;
}

export interface MetaFaturamentoConfigResponse {
  ano: number;
  meses: MetaFaturamentoConfigMes[];
  total: number;
  anosDisponiveis: number[];
}

export interface MetaFaturamentoConfigPayload {
  ano: number;
  meses: { mes: number; valor: number }[];
}

export interface CashAdjustment {
  id: number;
  date: string;
  type: string;
  value: number;
  observation: string;
  user: string;
}

export interface CaixinhaLancamento {
  id: number;
  date: string;
  type: 'Entrada' | 'Saída' | string;
  value: number;
  description: string;
  user: string;
}

export interface CaixinhaDescricao {
  id: number;
  type: 'Entrada' | 'Saída' | string;
  description: string;
}

export interface CaixinhaResumo {
  saldo: number;
  totalEntradas: number;
  totalSaidas: number;
}

export interface CaixinhaExtratoLinha {
  id: number;
  date: string;
  type: string;
  value: number;
  description: string;
  user: string;
  saldo: number;
}

export interface CaixinhaExtrato {
  startDate: string;
  endDate: string;
  saldoAnterior: number;
  totalEntradas: number;
  totalSaidas: number;
  saldoFinal: number;
  lancamentos: CaixinhaExtratoLinha[];
}

export type CaixinhaOrdering = 'date_asc' | 'date_desc';

export interface CaixinhaQueryParams extends ListQueryParams {
  date?: string;
  type?: string;
  ordering?: CaixinhaOrdering;
}

/** Título individual dentro de um evento do calendário financeiro. */
export interface CalendarSystemTitulo {
  doc: string;
  filial: string;
  vencimento: string;
  valor: number;
}

/** Evento agregado (a pagar/receber) do calendário financeiro. */
export interface CalendarSystemEvent {
  type: 'pagar' | 'receber';
  date: string;
  title: string;
  fullTitle: string;
  amount: number;
  count: number;
  titulos: CalendarSystemTitulo[];
}

export interface CalendarSystemEventsResponse {
  batchLabel: string | null;
  events: Record<string, CalendarSystemEvent[]>;
}

/** Evento pessoal do calendário financeiro. */
export interface CalendarPersonalEvent {
  id: number;
  date: string;
  title: string;
  description: string;
  color: string;
}

export interface BankAccount {
  id: number;
  bank: string;
  agency: string;
  number: string;
  type: string;
  balance: number;
  creditLimit: number;
  lastUpdated: string;
}

export interface BalanceHistoryEntry {
  id: number;
  accountId: number;
  date: string;
  bank: string;
  number: string;
  type: string;
  value: number;
}

export interface IndicadorKpi {
  label: string;
  value: string;
  change: string;
  up: boolean;
}

export interface IndicadorFilialRow {
  filial: string;
  receita: string;
  fretes: number;
  toneladas: string;
  meta: string;
}

export interface CashflowQueryParams {
  position?: string;
  start?: string;
  end?: string;
  filial?: string;
  gerencialDate?: string;
  accounts?: string;
  includeLimit?: boolean;
}

export interface CashflowBankAccountOption {
  id: number;
  bank: string;
  agency: string;
  number: string;
  type: string;
  balance: number;
  creditLimit: number;
  label: string;
}

export interface CashflowPositionOption {
  id: string;
  code: string;
  referenceDate: string;
  referenceDateIso: string;
}

export interface CashflowMeta {
  updatedAt: string;
  updatedBy: string;
  positionId?: string;
  batchLabel: string;
  batchReferenceDate: string;
  periodStart: string;
  periodEnd: string;
  minPeriodDate?: string;
  maxPeriodDate?: string;
  minGerencialDate?: string;
  defaultPeriodStart?: string;
  defaultPeriodEnd?: string;
}

export interface CashflowSummary {
  saldoPrevisto: number;
  entradas: number;
  saidas: number;
  ajustes: number;
  caixaPositivoAte: string;
}

export interface CashflowDailyPoint {
  date: string;
  dateIso: string;
  saldoInicial: number;
  entradas: number;
  saidas: number;
  ajustes: number;
  saldoProjetado: number;
}

export interface CashflowManagerialRow {
  filial: string;
  entradas: number;
  saidas: number;
  saldo: number;
}

export interface CashflowGerencialItem {
  label: string;
  value: number;
}

export interface CashflowGerencialGroup {
  title: string;
  items: CashflowGerencialItem[];
}

export interface CashflowGerencialHighlight {
  title: string;
  value: number;
  subtitle: string;
  variant: 'positive' | 'negative' | 'neutral';
}

export interface CashflowScheduleBucket {
  label: string;
  value: number;
}

export interface CashflowAgingRow {
  category: string;
  variant: 'receber' | 'atraso';
  buckets: number[];
  total: number;
}

export interface CashflowGerencialPanel {
  referenceDate: string;
  groups: CashflowGerencialGroup[];
  highlights: CashflowGerencialHighlight[];
  schedule: CashflowScheduleBucket[];
  scheduleTotal: number;
  aging: {
    buckets: string[];
    rows: CashflowAgingRow[];
  };
}

export interface CashflowResponse {
  meta: CashflowMeta;
  summary: CashflowSummary;
  daily: CashflowDailyPoint[];
  managerial: CashflowManagerialRow[];
  gerencial: CashflowGerencialPanel;
  facets: {
    filiais: string[];
    positions: CashflowPositionOption[];
    bankAccounts: CashflowBankAccountOption[];
  };
}

export interface CashflowDayDetailParams {
  date: string;
  position?: string;
  filial?: string;
  accounts?: string;
  includeLimit?: boolean;
}

export interface CashflowDayDetailSummary {
  saldoAnterior: number;
  entradas: number;
  saidas: number;
  ajustes: number;
  saldoPrevisto: number;
}

export interface CashflowDayPagarRow {
  filial: string;
  fornecedor: string;
  titulo: string;
  tipo: string;
  saldo: number;
  historico: string;
}

export interface CashflowDayReceberRow {
  filial: string;
  cliente: string;
  titulo: string;
  natureza: string;
  saldo: number;
  historico: string;
}

export interface CashflowDayDetailResponse {
  date: string;
  dateIso: string;
  summary: CashflowDayDetailSummary;
  pagar: CashflowDayPagarRow[];
  receber: CashflowDayReceberRow[];
}

/** Grupo de situação no indicador de RH: vazio = todos. */
export type RHIndicadorSituacaoGrupo = '' | 'AFASTADOS' | 'FERIAS' | 'SITUACAO_NORMAL';

export interface RHIndicadorQueryParams {
  start?: string;
  end?: string;
  /** Meses avulsos (YYYY-MM); quando informado, tem prioridade sobre start/end. */
  meses?: string[];
  filial?: string;
  cargos?: string[];
  categoria?: string;
  situacaoGrupo?: RHIndicadorSituacaoGrupo;
}

export interface RHIndicadorStatusBucket {
  count: number;
  payroll: number;
}

export interface RHIndicadorCategoriaBucket {
  count: number;
  payroll: number;
  percentual: number;
  ativos: RHIndicadorStatusBucket;
  afastados: RHIndicadorStatusBucket;
  ferias: RHIndicadorStatusBucket;
}

export interface RHIndicadorPorCategoria {
  administrativo: RHIndicadorCategoriaBucket;
  operacional: RHIndicadorCategoriaBucket;
  motorista: RHIndicadorCategoriaBucket;
  naoMapeado: RHIndicadorCategoriaBucket;
}

export interface RHIndicadorSeriePonto {
  mes: number;
  ano: number;
  label: string;
  headcount: number;
  payroll: number;
  admitidos: number;
  desligados: number;
  porCategoria: RHIndicadorPorCategoria;
}

export interface RHIndicadorLoteOption {
  mes: number;
  ano: number;
  label: string;
}

export interface RHIndicadorSummary {
  totalColaboradores: number;
  /** Headcount da base viva (Colaborador.ativo), independente do lote. */
  ativosAgora: number;
  payrollTotal: number;
  salarioMedio: number;
  feriasAtual: number;
  admitidosPeriodo: number;
  desligadosPeriodo: number;
  turnoverPercentual: number;
  variacaoHeadcountPercentual: number | null;
  variacaoPayrollPercentual: number | null;
  porCategoriaAtual: RHIndicadorPorCategoria;
}

export interface RHIndicadorResponse {
  meta: {
    /** Usuário com recorte de filiais no Admin: `filiaisDisponiveis` traz só as liberadas. */
    filiaisRestritas: boolean;
    filiaisDisponiveis: string[];
    cargosDisponiveis: string[];
    lotesDisponiveis: RHIndicadorLoteOption[];
    periodoInicio: string | null;
    periodoFim: string | null;
  };
  summary: RHIndicadorSummary;
  series: RHIndicadorSeriePonto[];
  movimentacoes: RHIndicadorMovimentacao[];
}

export interface RHIndicadorMovimentacao {
  tipo: 'ADMITIDO' | 'DESLIGADO';
  mes: number;
  ano: number;
  /** Mês em que a movimentação foi detectada (ex.: "Mai/2026"). */
  label: string;
  nome: string;
  cargo: string;
  filial: string;
  categoria: string;
  situacao: string;
  dataAdmissao: string | null;
}

export interface MetaFaturamentoQueryParams {
  ano?: number;
  mes?: number;
}

export interface OlhoVivoIndicadorQueryParams {
  ano?: number;
  filial?: string;
}

export interface OlhoVivoIndicadorItem {
  comportamento: string;
  recorrencia: number | null;
}

export interface OlhoVivoIndicadorMes {
  mes: number;
  nome: string;
  respondido: boolean;
  total: number | null;
  itens: OlhoVivoIndicadorItem[];
}

export interface OlhoVivoIndicadorFilial {
  filial: string;
  mesesRespondidos: number;
  total: number;
  itens: OlhoVivoIndicadorItem[];
  meses: OlhoVivoIndicadorMes[];
}

export interface OlhoVivoIndicadorResponse {
  ano: number;
  anoMinimo: number;
  anoMaximo: number;
  filial: string | null;
  filiaisDisponiveis: string[];
  comportamentos: { key: string; label: string }[];
  filiais: OlhoVivoIndicadorFilial[];
  resumo: {
    total: number;
    mesesRespondidos: number;
    comportamentoDestaque: { key: string; label: string; recorrencia: number } | null;
  };
}

export interface MetaFaturamentoFilialBucket {
  filial: string;
  valor: number;
  percentual: number;
  isArmazem: boolean;
}

export interface MetaFaturamentoSerieMensal {
  mes: number;
  ano: number;
  label: string;
  nomeMes: string;
  meta: number;
  metaAcumulada: number;
  realizado: number;
  realizadoAcumulado: number;
  realizadoAnoAnterior: number;
  realizadoAnoAnteriorAcumulado: number;
  diasUteis: number;
  diasUteisDecorridos: number;
  metaDia: number;
  metaAteDia: number;
  realizadoAteDia: number;
  gapMetaMes: number;
  gapMetaAteDia: number;
  percentualVsMeta: number | null;
  percentualVsMetaAcumulada: number | null;
  variacaoAnoAnterior: number | null;
  metaSuperada: boolean;
  porFilial: MetaFaturamentoFilialBucket[];
  totalFretes: number;
  armazem: number;
}

export interface MetaFaturamentoSerieDiaria {
  data: string;
  dia: number;
  diaUtilAcumulado: number;
  isDiaUtil: boolean;
  ibipora: number;
  rondonopolis: number;
  barueri: number;
  paranagua: number;
  totalFretes: number;
  armazem: number;
  receitaDia: number;
  acumuladoMes: number;
  acumuladoMesAnoAnterior: number;
  /** META 01/jan até o dia (meses anteriores + meta/dia × dias úteis no mês). */
  metaAnoAteDia: number;
  realizadoAno: number;
  realizadoAnoAnteriorAcumulado: number;
  gapMetaAnoAteDia: number;
  percentualVsMetaAnoAteDia: number | null;
  observacao: string;
  acumuladoAno: number;
  metaAteDia: number;
  gapMetaAteDia: number;
  realizadoAnoAnterior: number;
  porFilial: MetaFaturamentoFilialBucket[];
}

export interface MetaFaturamentoDiarioTotais {
  ibipora: number;
  rondonopolis: number;
  barueri: number;
  paranagua: number;
  totalFretes: number;
  armazem: number;
  receitaDia: number;
  acumuladoMes: number;
  acumuladoMesAnoAnterior: number;
  metaAnoAteDia: number;
  realizadoAno: number;
  realizadoAnoAnteriorAcumulado: number;
  gapMetaAnoAteDia: number;
  percentualVsMetaAnoAteDia: number | null;
  observacao: string;
}

export interface MetaFaturamentoDiarioParticipacao {
  ibipora: number;
  rondonopolis: number;
  barueri: number;
  paranagua: number;
  totalFretes: number;
  armazem: number;
  variacaoMesAnoAnterior: number | null;
  variacaoAnoAnterior: number | null;
}

export interface MetaFaturamentoSerieDiariaPayload {
  dias: MetaFaturamentoSerieDiaria[];
  totais: MetaFaturamentoDiarioTotais | null;
  participacao: MetaFaturamentoDiarioParticipacao | null;
  metaMesesAnteriores: number;
  metaDia: number;
  diasUteis: number;
}

export interface MetaFaturamentoSummary {
  metaMes: number;
  realizadoMes: number;
  gapMetaMes: number;
  percentualVsMetaMes: number | null;
  metaSuperadaMes: boolean;
  diasUteis: number;
  diasUteisDecorridos: number;
  metaDia: number;
  metaAteDia: number;
  realizadoAteDia: number;
  gapMetaAteDia: number;
  metaAcumulada: number;
  realizadoAcumulado: number;
  gapMetaAcumulada: number;
  percentualVsMetaAcumulada: number | null;
  metaAno: number;
  percentualMetaAno: number;
  realizadoAnoAnterior: number;
  realizadoAnoAnteriorAcumulado: number;
  variacaoAnoAnterior: number | null;
  variacaoAnoAnteriorAcumulada: number | null;
  totalFretes: number;
  armazem: number;
  porFilial: MetaFaturamentoFilialBucket[];
}

export interface MetaFaturamentoResponse {
  meta: {
    ano: number;
    mes: number | null;
    mesReferencia: number;
    nomeMesReferencia: string;
    filiais: string[];
    anosDisponiveis: number[];
    temMetasCadastradas: boolean;
  };
  summary: MetaFaturamentoSummary;
  seriesMensal: MetaFaturamentoSerieMensal[];
  serieDiaria: MetaFaturamentoSerieDiariaPayload;
}

export interface SendGerencialEmailParams {
  gerencialDate: string;
  to: string[];
  cc?: string[];
}

export interface SendGerencialEmailResponse {
  message: string;
  snapshot: {
    referenceDate: string;
    batchLabel: string;
    posicaoGerencial: number;
    sentAt: string;
  };
}

export interface PrMatchRow {
  id: number;
  filial: string;
  fornecedor: string;
  titulo: string;
  tipo: string;
  vencimentoReal: string;
  saldo: number;
}

export interface PrDuplicateRow extends PrMatchRow {
  matches: PrMatchRow[];
}

export interface PrAnalysisResponse {
  batchId: number;
  batchLabel: string;
  totalPrs: number;
  totalDuplicates: number;
  duplicates: PrDuplicateRow[];
  ignored: PrMatchRow[];
}

export interface PagarDiffBatchRef {
  id: number;
  label: string;
  referenceDate: string;
  referenceDateLabel: string;
}

export interface PagarDiffTituloRef {
  id: number;
  filial: string;
  codForn: string;
  fornecedor: string;
  titulo: string;
  tipo: string;
  vencimentoReal: string;
  saldo: number;
}

export interface PagarDiffReprogramado {
  titulo: PagarDiffTituloRef;
  dataAnterior: string;
  dataNova: string;
  saldo: number;
  tipoReprogramacao: 'reprogramado_de' | 'reprogramado_para';
}

export interface PagarDiffDay {
  date: string;
  dateLabel: string;
  totalCurrent: number;
  totalPrevious: number;
  diff: number;
  novosTitulos: PagarDiffTituloRef[];
  novasNfs: PagarDiffTituloRef[];
  titulosBaixados: PagarDiffTituloRef[];
  reprogramados: PagarDiffReprogramado[];
}

export interface PagarDiffResponse {
  currentBatch: PagarDiffBatchRef;
  previousBatch: PagarDiffBatchRef | null;
  dateStart: string | null;
  dateEnd: string | null;
  totalCurrent: number;
  totalPrevious: number;
  totalDiff: number;
  summary: {
    novosTitulos: number;
    novasNfs: number;
    titulosBaixados: number;
  };
  days: PagarDiffDay[];
}

export interface PagarDiffQueryParams {
  batchId?: string;
  start?: string;
  end?: string;
}

// --- RECURSOS HUMANOS (RH) TYPES ---

export interface Colaborador {
  id: string;
  cpf: string;
  matricula: string;
  nomeCompleto: string;
  empresa?: string;
  filial?: string;
  departamento?: string;
  cargo?: string;
  situacao?: string;
  dataAdmissao?: string;
  dataDemissao?: string;
  telefone?: string;
  nomeLider?: string;
  dataNascimento?: string;
  escolaridade?: string;
  sexo?: string;
  regime: 'CLT' | 'PJ';
  categoria?: 'ADMINISTRATIVO' | 'OPERACIONAL' | 'MOTORISTA';
  ativo: boolean;
  salarioAtual?: number | null;
  dataAtualizacao: string;
  desconsiderado: boolean;
}

export type StatusQuadroRH = 'ativo' | 'afastado' | 'desligado';

export interface FuncionarioQuadro {
  id: string;
  nomeCompleto: string;
  cpf: string;
  filial: string;
  cargo: string;
  departamento: string;
  dataAdmissao: string | null;
  dataDemissao: string | null;
  ativo: boolean;
  situacao?: string | null;
  statusQuadro: StatusQuadroRH;
}

export interface DocumentoRH {
  id: string;
  titulo: string;
  nomeArquivo: string;
  tamanho: number;
  linkExterno: string;
  incluidoPor: string;
  criadoEm: string;
  pastaId?: string | null;
}

export interface PastaMatrizRH {
  id: string;
  nome: string;
  parentId: string | null;
}

export interface LoteMovimentacaoRH {
  id: string;
  mes: number;
  ano: number;
  dataImportacao: string;
  updatedBy: string;
  arquivoUrl: string | null;
}

export interface MovimentacaoColaborador {
  id: string;
  loteId: string;
  filial: string;
  nome: string;
  situacao: string;
  ufEstado: string;
  funcao: string;
  dataAdmissao: string;
  dataNascimento: string;
  cpf: string;
  pisPasep?: string;
  rg?: string;
  salario: number;
  categoria: string;
  idadeStr: string;
  tempoEmpresaStr: string;
}

export interface InconsistenciaColaborador {
  id: string;
  loteId: string;
  cpf: string;
  nome: string;
  tipo: 'salario' | 'cargo' | 'outros';
  tipoDisplay: string;
  valorAnterior: string;
  valorAtual: string;
  justificativa: string;
  dataCriacao: string;
}

export interface CargoMapping {
  id: string;
  cargo: string;
  categoria?: 'ADMINISTRATIVO' | 'OPERACIONAL' | 'MOTORISTA';
  categoriaDisplay: string;
  dataCriacao: string;
  ultimaAtualizacao: string;
}

export interface ColaboradorPJ {
  id: string;
  nome: string;
  cpf: string;
  salario: number;
  filial: string;
  cargo: string;
  dataAdmissao?: string;
  dataDemissao?: string;
  dataNascimento?: string;
  ativo: boolean;
  dataCriacao: string;
}

export interface ColaboradorPJHistorico {
  id: string;
  pjId: string;
  ano: number;
  mes: number;
  salario: number;
  cargo?: string;
  filial?: string;
  motivo?: string;
  dataCriacao: string;
}

export interface RHPaginatedSection<T> {
  results: T[];
  count: number;
}

export type RHMovimentacaoOrdering =
  | 'idade_asc' | 'idade_desc'
  | 'tempoEmpresa_asc' | 'tempoEmpresa_desc'
  | 'admissao_asc' | 'admissao_desc'
  | 'salario_asc' | 'salario_desc';

export interface RHDashboardSummaryResponse {
  lote: LoteMovimentacaoRH | null;
  lotesDisponiveis: LoteMovimentacaoRH[];
  resumoFiliais: Array<{
    filial: string;
    total: number;
    payroll: number;
    mediaIdade: number;
    mediaTempo: number;
    novos: number;
    desligados: number;
  }>;
  novos: RHPaginatedSection<MovimentacaoColaborador>;
  desligados: RHPaginatedSection<MovimentacaoColaborador>;
  alteracoes: RHPaginatedSection<InconsistenciaColaborador>;
  totais: {
    totalColaboradores: number;
    admitidos: number;
    desligados: number;
    alteracoes: number;
    payroll: number;
    mediaIdade: number;
    mediaTempo: number;
  };
}

export interface RHPreviewMovimentacaoPessoa {
  cpf: string;
  nome: string;
  filial: string;
  funcao: string;
  dataAdmissao?: string;
  salario?: number;
  categoria?: string;
  situacao?: string;
  origem?: string;
}

export interface RHPreviewMovimentacaoAlteracao {
  cpf: string;
  nome: string;
  tipo: 'salario' | 'cargo' | 'outros';
  tipoDisplay: string;
  valorAnterior: string;
  valorAtual: string;
  justificativa: string;
}

export interface RHPreviewMovimentacaoResponse {
  aba: string;
  mes: number;
  ano: number;
  substituiLoteExistente: boolean;
  loteAnterior: { mes: number; ano: number } | null;
  totais: {
    planilha: number;
    ativos: number;
    novos: number;
    desligados: number;
    alteracoes: number;
    pjs: number;
  };
  novos: RHPreviewMovimentacaoPessoa[];
  desligados: RHPreviewMovimentacaoPessoa[];
  alteracoes: RHPreviewMovimentacaoAlteracao[];
  pjsInjetados: Array<{ cpf: string; nome: string; filial: string; funcao: string }>;
}

export interface RHComparisonData {
  nome: string;
  labels: string[];
  valores: number[];
}

export interface RHComparisonResponse {
  [cpf: string]: RHComparisonData;
}

// --- COMPRAS (Controle de Estoque) TYPES ---

export interface UnidadeMedida {
  id: string;
  nome: string;
}

export interface Setor {
  id: string;
  nome: string;
  colaboradoresCount?: number;
}

export interface ColaboradorCompras {
  id: string;
  nome: string;
  cargo: string;
  cpf: string;
  setorId: string;
  setorNome: string;
}

export interface SugestaoRHConsumidor {
  nome: string;
  cpf: string;
  cargo: string;
  filial: string;
}

export interface Fornecedor {
  id: string;
  nome: string;
}

export interface ItemEstoque {
  id: string;
  nome: string;
  unidade: string;
  qtdAtual: number;
  qtdMinima: number;
}

export interface EntradaEstoque {
  id: string;
  itemId: string | null;
  itemNome: string;
  data: string;
  quantidade: number;
  valorUnitario: number;
  fornecedorId: string | null;
  fornecedorNome: string;
}

export interface SaidaEstoque {
  id: string;
  itemId: string | null;
  itemNome: string;
  data: string;
  quantidade: number;
  setorId: string | null;
  setorNome: string;
  colaboradorId: string | null;
  colaboradorNome: string;
}

export interface RegistrarCompraPayload {
  data: string;
  fornecedorId: string;
  linhas: Array<{ itemId: string; quantidade: number; valorUnitario: number }>;
}

export interface RegistrarSaidaPayload {
  data: string;
  setorId: string;
  colaboradorId: string;
  linhas: Array<{ itemId: string; quantidade: number }>;
}

// --- COMPRAS: CONSULTA DE CA (EPI) ---

export interface HistoricoCaepi {
  data: string;
  situacao: string;
}

export interface CertificadoAprovacaoEpi {
  numero: string;
  situacao: string;
  validade: string;
  processo: string;
  cnpj: string;
  razaoSocial: string;
  natureza: string;
  equipamento: string;
  descricao: string;
  historico: HistoricoCaepi[];
  fonte: string;
}

export interface ConsultaCaepiResultado {
  encontrado: boolean;
  numero: string;
  certificado: CertificadoAprovacaoEpi | null;
}

// --- COMPRAS: CONTROLE DE UNIFORMES ---

export type CondicaoUniforme = 'novo' | 'usado';

export interface Uniforme {
  id: string;
  nome: string;
  codigo: string;
  tamanho: string;
  qtdNova: number;
  qtdUsada: number;
  estoqueMinimo: number;
  destinados: number;
  perdidos: number;
  descartados: number;
}

export interface UniformePayload {
  nome: string;
  codigo: string;
  tamanho: string;
  estoqueMinimo: number;
  estoqueInicial?: number;
}

export interface UniformeLotePayload {
  nome: string;
  codigo: string;
  tamanhos: { tamanho: string; qtdNova: number; qtdUsada: number; estoqueMinimo: number }[];
}

export interface ResumoUniformes {
  estoqueNovo: number;
  estoqueUsado: number;
  destinados: number;
  perdidos: number;
  descartados: number;
  estoqueBaixo: number;
  modelos: number;
}

export type MovimentoEstoqueUniformeTipo = 'entrada' | 'ajuste' | 'descarte';

export interface MovimentoEstoqueUniformePayload {
  condicao: CondicaoUniforme;
  quantidade: number;
  observacao?: string;
  data?: string;
}

export interface EntregaUniformeItem {
  id: string;
  uniformeId: string | null;
  uniformeNome: string;
  uniformeCodigo: string;
  uniformeTamanho: string;
  condicao: CondicaoUniforme;
  quantidade: number;
  qtdDevolvida: number;
  qtdDescartada: number;
  qtdPerdida: number;
  pendente: number;
}

export interface DevolucaoUniforme {
  id: string;
  dataDevolucao: string;
  observacoes: string;
  usuarioNome: string;
  criadoEm: string;
  itens: Array<{
    entregaItemId: string;
    uniformeNome: string;
    uniformeTamanho: string;
    qtdBoa: number;
    qtdDanificada: number;
    qtdSemCondicoes: number;
    qtdPerdida: number;
  }>;
}

export type StatusEntregaUniforme = 'em_posse' | 'parcial' | 'encerrada';

export interface EntregaUniforme {
  id: string;
  numero: string;
  colaboradorId: string | null;
  colaboradorNome: string;
  colaboradorCpf: string;
  colaboradorCargo: string;
  colaboradorSetor: string;
  dataEntrega: string;
  observacoes: string;
  usuarioNome: string;
  criadoEm: string;
  itens: EntregaUniformeItem[];
  devolucoes: DevolucaoUniforme[];
  status: StatusEntregaUniforme;
  totalEntregue: number;
  totalPendente: number;
  emailEnviado?: boolean;
  emailAviso?: string;
}

export interface EntregaUniformeFiltros {
  page: number;
  pageSize: number;
  q?: string;
  status?: '' | 'abertas' | 'encerradas';
  colaboradorId?: string;
  dataInicio?: string;
  dataFim?: string;
}

export interface RegistrarEntregaUniformePayload {
  colaboradorId: string;
  dataEntrega: string;
  observacoes: string;
  emailDestino?: string;
  itens: Array<{ uniformeId: string; condicao: CondicaoUniforme; quantidade: number }>;
}

export interface RegistrarDevolucaoUniformePayload {
  dataDevolucao: string;
  observacoes: string;
  emailDestino?: string;
  itens: Array<{
    entregaItemId: string;
    qtdBoa: number;
    qtdDanificada: number;
    qtdSemCondicoes: number;
    qtdPerdida: number;
  }>;
}

export interface DevolucaoTotalUniformePayload extends RegistrarDevolucaoUniformePayload {
  colaboradorId: string;
}

export interface DevolucaoTotalUniformeResultado {
  termos: string[];
  totalPecas: number;
  emailEnviado?: boolean;
  emailAviso?: string;
}

export interface ColaboradorUniformes {
  colaboradorId: string;
  nome: string;
  cpf: string;
  cargo: string;
  setorNome: string;
  pecasEmPosse: number;
  totalEntregas: number;
  ultimaEntrega: string | null;
}

export interface ColaboradorUniformesFiltros {
  page: number;
  pageSize: number;
  q?: string;
  somenteEmPosse?: boolean;
}

export interface UniformeEmPosse extends EntregaUniformeItem {
  entregaId: string;
  entregaNumero: string;
  dataEntrega: string;
}

export type TipoMovimentacaoUniforme = 'entrada' | 'ajuste' | 'entrega' | 'devolucao' | 'descarte' | 'perda';

export interface MovimentacaoUniforme {
  id: string;
  tipo: TipoMovimentacaoUniforme;
  tipoLabel: string;
  uniformeId: string | null;
  uniformeNome: string;
  uniformeTamanho: string;
  condicao: CondicaoUniforme;
  quantidade: number;
  variacaoEstoque: number;
  saldoNovo: number;
  saldoUsado: number;
  data: string;
  colaboradorNome: string;
  entregaId: string | null;
  entregaNumero: string;
  observacao: string;
  usuarioNome: string;
  criadoEm: string;
}

export interface MovimentacaoUniformeFiltros {
  page: number;
  pageSize: number;
  q?: string;
  tipo?: '' | TipoMovimentacaoUniforme;
  uniformeId?: string;
  colaboradorId?: string;
  dataInicio?: string;
  dataFim?: string;
}

// --- FATURAMENTO (Protocolos de envio de NF) TYPES ---

export const PROTOCOLO_EXPEDICAO_OPTIONS = [
  'Transcamila Ibiporã',
  'Transcamila Barueri',
  'Transcamila Paranaguá',
  'Transcamila Rondonópolis',
] as const;

export type ProtocoloExpedicao = (typeof PROTOCOLO_EXPEDICAO_OPTIONS)[number];

/** Quantidade máxima de expedições que podem ser combinadas em um único protocolo. */
export const MAX_EXPEDICOES_POR_PROTOCOLO = 2;

/** Quantidade máxima de notas fiscais por protocolo (paridade com o backend). */
export const MAX_NFS_POR_PROTOCOLO = 78;

export interface FilialClienteProtocolo {
  id: string;
  nome: string;
}

export interface ClienteProtocolo {
  id: string;
  codigo: string;
  loja: string;
  tipoPessoa: 'F' | 'J';
  nome: string;
  razaoSocial: string;
  nomeFantasia: string;
  nomeInterno: string;
  municipio: string;
  cnpj: string | null;
  padraoProtocolo: boolean;
  emitirProtocoloCanhotos: boolean;
  considerarPesquisaSatisfacao: boolean;
  requerExpedicao: boolean;
  exigeFilial: boolean;
  filiais: FilialClienteProtocolo[];
  emailsEnvio: string | null;
  emailsCopia: string | null;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export interface CnpjConsultaResult {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  municipio?: string;
  uf?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cep?: string;
  telefone?: string;
  email?: string;
}

export interface ProtocoloNotaDraft {
  nf: string;
  filial?: string;
}

/** Rascunho de novo protocolo — persistido por usuário na API. */
export interface ProtocoloEnvioDraft {
  version: number;
  updatedAt: string | null;
  hasDraft: boolean;
  data: string;
  clienteId: string;
  expedicoes: ProtocoloExpedicao[];
  notas: ProtocoloNotaDraft[];
  nfInput: string;
  filialInput: string;
}

export interface ProtocoloEnvio {
  id: string;
  protocoloNumero: string;
  data: string;
  clienteId?: string;
  clienteNome: string;
  clienteCnpj: string | null;
  notaFiscal: string;
  notasFiscais: string[];
  notasFiliais: Record<string, string>;
  /** Valor final combinado (ex.: "Transcamila Barueri/Ibiporã"), usado para exibição. */
  expedicao: string | null;
  /** Expedições selecionadas individualmente (até MAX_EXPEDICOES_POR_PROTOCOLO), para edição. */
  expedicoes: ProtocoloExpedicao[];
  usuarioNome: string;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export type ProtocoloOrdering = 'protocolo_asc' | 'protocolo_desc' | 'data_asc' | 'data_desc';

export interface NdPagadorSelecionado {
  codCliente: string;
  nome: string;
}

export interface NdPagadorDisponivel extends NdPagadorSelecionado {
  titulos: number;
}

export interface NdLoteReceber {
  label: string;
  referenceDate: string;
}

export interface NdPagadoresResponse {
  selecionados: NdPagadorSelecionado[];
  disponiveis: NdPagadorDisponivel[];
  lote: NdLoteReceber | null;
}

export type NdTituloSituacao = 'vencido' | 'a_vencer' | 'baixado';

export type NdTituloCampoOrdem =
  | 'cod_cliente'
  | 'cliente'
  | 'titulo'
  | 'natureza'
  | 'emissao'
  | 'vencimento'
  | 'saldo'
  | 'historico'
  | 'situacao';

export type NdTituloOrdering = `${NdTituloCampoOrdem}_asc` | `${NdTituloCampoOrdem}_desc`;

export interface NdTitulo {
  id: string;
  codCliente: string;
  cliente: string;
  titulo: string;
  natureza: string;
  emissao: string;
  vencimentoReal: string;
  saldo: number;
  historico: string;
  situacao: NdTituloSituacao;
}

export interface NdTitulosParams {
  page: number;
  pageSize: number;
  search: string;
  ordering: NdTituloOrdering;
  situacao: NdTituloSituacao | '';
  cliente: string;
}

export interface NdResumoSituacao {
  quantidade: number;
  saldo: number;
}

export interface NdTitulosResponse extends PaginatedResponse<NdTitulo> {
  totalSaldo: number;
  resumo: {
    vencido: NdResumoSituacao;
    aVencer: NdResumoSituacao;
  };
}

export interface ProtocoloQueryParams extends ListQueryParams {
  cliente?: string;
  data?: string;
  protocoloId?: string;
  notaFiscal?: string;
  usuario?: string;
  ordering?: ProtocoloOrdering;
}

export interface CreateProtocoloPayload {
  data: string;
  clienteId: string;
  notaFiscal: string;
  notasFiliais?: Record<string, string>;
  /** Até MAX_EXPEDICOES_POR_PROTOCOLO expedições selecionadas. */
  expedicoes?: ProtocoloExpedicao[];
}

export interface UpdateProtocoloPayload {
  data?: string;
  clienteId?: string;
  notaFiscal?: string;
  notasFiliais?: Record<string, string>;
  /** Até MAX_EXPEDICOES_POR_PROTOCOLO expedições selecionadas. */
  expedicoes?: ProtocoloExpedicao[];
}

export interface ClienteProtocoloPayload {
  nome?: string;
  codigo?: string;
  loja?: string;
  tipoPessoa?: 'F' | 'J';
  razaoSocial?: string;
  nomeFantasia?: string;
  nomeInterno?: string;
  municipio?: string;
  cnpj?: string | null;
  padraoProtocolo?: boolean;
  emitirProtocoloCanhotos?: boolean;
  considerarPesquisaSatisfacao?: boolean;
  requerExpedicao?: boolean;
  exigeFilial?: boolean;
  emailsEnvio?: string | null;
  emailsCopia?: string | null;
  filiaisIniciais?: string[];
}

export interface ProtocoloImportIssue {
  label: string;
  message: string;
}

export interface ProtocoloImportResult {
  success: boolean;
  dryRun: boolean;
  fileName: string;
  clienteId: number;
  clienteNome: string;
  sheetName?: string;
  groupingMode?: 'grouped' | 'row_by_row';
  created: number;
  ignored: number;
  warnings: ProtocoloImportIssue[];
  errors: ProtocoloImportIssue[];
  detail?: string;
}

export interface ProtocoloImportParams {
  file: File;
  clienteId: string;
  dryRun?: boolean;
}

// --- SGQ (Pesquisa de Satisfação) TYPES ---

export const SGQ_AVALIACAO_OPTIONS = [
  { value: 'otimo', label: 'Ótimo' },
  { value: 'bom', label: 'Bom' },
  { value: 'regular', label: 'Regular' },
  { value: 'ruim', label: 'Ruim' },
] as const;

export type SgqAvaliacao = (typeof SGQ_AVALIACAO_OPTIONS)[number]['value'];

export const SGQ_CLIENTE_FALLBACK = ['OUTROS'] as const;

export interface SgqClienteOption {
  value: string;
  label: string;
}

export interface SgqIrisLoteItem {
  id: string;
  status?: string;
  motorista: string;
  cte: string;
  dataEntrega: string;
  dataEntregaBr?: string;
  notaFiscal: string;
  cliente: string;
  clienteLabel?: string;
  prazoEntrega: string;
  condicoesMercadoria: string;
  condicoesVeiculo: string;
  apresentacaoMotorista: string;
  atendimentoDispensado: string;
  clienteRecusouAssinar?: boolean;
  analise?: string;
  escopoAnalise?: SgqEscopoAnaliseMap;
  escopoTexto?: string;
}

export interface SgqIrisLote {
  id: string;
  protocolo: string;
  filial: string;
  usuario: string;
  inclusao: string;
  status: string;
  podeAprovar: boolean;
  itens: SgqIrisLoteItem[];
}

/** Critérios avaliados na pesquisa (chave camelCase da API → rótulo).
 * `shortLabel` é usado em colunas estreitas de tabela/grade (o rótulo completo fica no `title`). */
export const SGQ_CRITERIOS = [
  { key: 'prazoEntrega', label: 'Prazo de Entrega', shortLabel: 'Prazo', escopo: 'prazo_entrega' },
  { key: 'condicoesMercadoria', label: 'Condições da Mercadoria', shortLabel: 'Mercadoria', escopo: 'condicoes_mercadoria' },
  { key: 'condicoesVeiculo', label: 'Condições do Veículo', shortLabel: 'Veículo', escopo: 'condicoes_veiculo' },
  { key: 'apresentacaoMotorista', label: 'Apresentação do Motorista', shortLabel: 'Apresentação', escopo: 'apresentacao_motorista' },
  { key: 'atendimentoDispensado', label: 'Atendimento Dispensado', shortLabel: 'Atendimento', escopo: 'atendimento_dispensado' },
] as const;

export type SgqCriterioKey = (typeof SGQ_CRITERIOS)[number]['key'];
export type SgqEscopoAnalise = string;

export type SgqEscopoAnaliseGrupo = {
  escopo: string;
  label: string;
  opcoes: { value: string; label: string }[];
};

export const SGQ_ESCOPO_ANALISE_CATALOG: SgqEscopoAnaliseGrupo[] = [
  {
    escopo: 'prazo_entrega',
    label: 'Prazo de Entrega',
    opcoes: [
      { value: 'entregas_dentro_prazo_contratual', label: 'Entregas dentro do prazo contratual' },
      { value: 'cliente_recusou_informar_motivos', label: 'Cliente se recusou a informar os motivos' },
      { value: 'entregas_fora_prazo_contratual', label: 'Entregas fora do prazo contratual' },
      { value: 'motorista_recusou_ajudar_descarga', label: 'Motorista se recusou a ajudar na descarga' },
    ],
  },
  {
    escopo: 'condicoes_mercadoria',
    label: 'Condições da Mercadoria',
    opcoes: [
      { value: 'motorista_recusou_ajudar_descarga', label: 'Motorista se recusou a ajudar na descarga' },
      { value: 'embalagens_sujas', label: 'Embalagens sujas' },
      { value: 'embalagens_molhadas', label: 'Embalagens molhadas' },
      { value: 'embalagens_amassadas_ou_rasgadas', label: 'Embalagens amassadas ou rasgadas' },
      { value: 'produtos_tombaram_dos_pallets', label: 'Produtos tombaram dos pallets' },
      { value: 'pallets_mal_estrechados', label: 'Pallets mal estrechados' },
      { value: 'pallets_ma_qualidade_quebrados', label: 'Pallets de má qualidade — quebrados' },
      { value: 'pallets_tombaram', label: 'Pallets tombaram' },
      { value: 'produtos_com_vazamento', label: 'Produtos com vazamento' },
      { value: 'produtos_faltando', label: 'Produtos faltando' },
      { value: 'produtos_remontados_ou_empilhados', label: 'Produtos remontados ou empilhados' },
      { value: 'produtos_divergencia_lotes', label: 'Produtos com divergência de lotes' },
      { value: 'produtos_mal_acondicionados_veiculo', label: 'Produtos mal acondicionados no veículo' },
      { value: 'cliente_marcou_tudo_ruim', label: 'Cliente marcou tudo ruim devido aos problemas' },
    ],
  },
  {
    escopo: 'condicoes_veiculo',
    label: 'Condições do Veículo',
    opcoes: [
      { value: 'cliente_marcou_tudo_ruim', label: 'Cliente marcou tudo ruim devido aos problemas' },
      { value: 'dificuldade_abrir_carroceria', label: 'Dificuldade para abrir a carroceria' },
      { value: 'irritado_demora_abrir_bau', label: 'Estava irritado com a demora em abrir o baú' },
      { value: 'motorista_recusou_ajudar_descarga', label: 'Motorista se recusou a ajudar na descarga' },
      { value: 'problemas_carroceria', label: 'Problemas na carroceria' },
      { value: 'problemas_assoalho', label: 'Problemas no assoalho' },
      { value: 'problemas_fueiro_carreta', label: 'Problemas no fueiro da carreta' },
      { value: 'reclamacao_sider', label: 'Reclamação por sider' },
      { value: 'reclamacao_bau', label: 'Reclamação por baú' },
      { value: 'reclamacao_veiculo_bitrem', label: 'Reclamação por enviar veículo bitrem' },
      { value: 'reclamacao_veiculo_graneleiro', label: 'Reclamação por enviar veículo graneleiro' },
      { value: 'rua_apertada_dificuldade_manobrar', label: 'Rua apertada e dificuldade em manobrar o veículo' },
      { value: 'veiculo_sujo', label: 'Veículo sujo' },
    ],
  },
  {
    escopo: 'apresentacao_motorista',
    label: 'Apresentação do Motorista',
    opcoes: [
      { value: 'cliente_marcou_tudo_ruim', label: 'Cliente marcou tudo ruim devido aos problemas' },
      { value: 'motorista_chegou_horario_almoco', label: 'Motorista chegou perto do horário de almoço e não teve permissão para almoçar' },
      { value: 'motorista_precisou_falar_supervisor', label: 'Motorista precisou falar com supervisor para liberar' },
      { value: 'motorista_recusou_ajudar_descarga', label: 'Motorista se recusou a ajudar na descarga' },
      { value: 'outros', label: 'Outros' },
    ],
  },
  {
    escopo: 'atendimento_dispensado',
    label: 'Atendimento Dispensado',
    opcoes: [
      { value: 'cliente_marcou_tudo_ruim_pallets', label: 'Cliente marcou tudo ruim devido aos problemas nos pallets' },
      { value: 'motorista_recusou_ajudar_descarga', label: 'Motorista se recusou a ajudar na descarga' },
      { value: 'outros', label: 'Outros' },
    ],
  },
];

export type SgqEscopoAnaliseMap = Record<string, string[]>;

export interface SgqEscopoAnaliseOpcaoCadastro {
  id: string;
  escopoId: string;
  chave: string;
  label: string;
  ordem: number;
  ativo: boolean;
}

export interface SgqEscopoAnaliseCadastro {
  id: string;
  chave: string;
  label: string;
  ordem: number;
  ativo: boolean;
  opcoes: SgqEscopoAnaliseOpcaoCadastro[];
}

export function catalogFromSgqEscopos(items: SgqEscopoAnaliseCadastro[]): SgqEscopoAnaliseGrupo[] {
  return items
    .filter((item) => item.ativo)
    .map((item) => ({
      escopo: item.chave,
      label: item.label,
      opcoes: item.opcoes
        .filter((opcao) => opcao.ativo)
        .map((opcao) => ({ value: opcao.chave, label: opcao.label })),
    }))
    .filter((grupo) => grupo.opcoes.length > 0);
}

export function hasSgqEscopoOpcoes(map: SgqEscopoAnaliseMap | undefined | null): boolean {
  if (!map || typeof map !== 'object') return false;
  return Object.values(map).some((opcoes) => Array.isArray(opcoes) && opcoes.length > 0);
}

export function toggleSgqEscopoOpcao(
  map: SgqEscopoAnaliseMap,
  escopo: SgqEscopoAnalise,
  opcao: string,
): SgqEscopoAnaliseMap {
  const current = map[escopo] ?? [];
  const next = current.includes(opcao) ? current.filter((item) => item !== opcao) : [...current, opcao];
  const copy: SgqEscopoAnaliseMap = { ...map };
  if (next.length === 0) delete copy[escopo];
  else copy[escopo] = next;
  return copy;
}

export interface SgqPesquisaImportIssue {
  row: number;
  message: string;
}

export interface SgqPesquisaImportPreviewRow {
  row: number;
  valid: boolean;
  message?: string;
  dataEnvio: string;
  motorista: string;
  cte: string;
  dataEntrega: string;
  notaFiscal: string;
  cliente: string;
  prazoEntrega: string;
  condicoesMercadoria: string;
  condicoesVeiculo: string;
  apresentacaoMotorista: string;
  atendimentoDispensado: string;
  analise: string;
  escopoAnalise?: string | SgqEscopoAnaliseMap;
  clienteRecusouAssinar?: boolean;
}

export interface SgqPesquisaImportPreviewStats {
  processedRows: number;
  validRows: number;
  invalidRows: number;
  skippedEmptyRows: number;
  validRate: number;
  readyToImport: boolean;
  uniqueMotoristas: number;
  rowsWithAnalise: number;
  rowsClienteRecusou: number;
  duplicateRowCount: number;
  duplicateGroupCount: number;
  byCliente: { cliente: string; count: number }[];
  deliveryDateRange: { min: string; max: string };
  inclusionDateRange: { min: string; max: string };
  avaliacaoCounts: { label: string; count: number }[];
  errorSummary: { message: string; count: number }[];
  duplicateGroups: {
    cte: string;
    notaFiscal: string;
    dataEntrega: string;
    rows: number[];
    count: number;
  }[];
}

export interface SgqPesquisaImportPreview {
  success: boolean;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  skipped: number;
  rows: SgqPesquisaImportPreviewRow[];
  errors: SgqPesquisaImportIssue[];
  stats: SgqPesquisaImportPreviewStats;
  detail?: string;
}

export interface SgqPesquisaImportResult {
  success: boolean;
  dryRun: boolean;
  created: number;
  skipped: number;
  errors: SgqPesquisaImportIssue[];
  detail?: string;
  criadoPor?: string;
}

export interface SgqPesquisa {
  id: string;
  /** Filial da sessão em que a pesquisa foi lançada — atribuída pelo backend, não pelo cliente. */
  filial: string;
  motorista: string;
  cte: string;
  /** Data em que a pesquisa foi lançada no sistema — atribuída pelo backend. */
  dataInclusao: string | null;
  dataEntrega: string;
  notaFiscal: string;
  cliente: string;
  clienteLabel?: string;
  /** Quando true, os critérios abaixo ficam vazios — o cliente se recusou a avaliar a pesquisa. */
  clienteRecusouAssinar: boolean;
  prazoEntrega: SgqAvaliacao | '';
  condicoesMercadoria: SgqAvaliacao | '';
  condicoesVeiculo: SgqAvaliacao | '';
  apresentacaoMotorista: SgqAvaliacao | '';
  atendimentoDispensado: SgqAvaliacao | '';
  /** Campo único de observação — "Análise, Tratativa e Justificativa". */
  analise: string;
  /** Critério(s) e opções da análise — obrigatório quando `analise` tem texto. */
  escopoAnalise: SgqEscopoAnaliseMap;
  criadoPor: string;
}

export type SgqPesquisaPayload = Omit<SgqPesquisa, 'id' | 'criadoPor' | 'filial' | 'dataInclusao'>;

export interface SgqPesquisaQueryParams extends ListQueryParams {
  cliente?: string;
  motorista?: string;
  criadoPor?: string;
  avaliacao?: string;
  dataInicio?: string;
  dataFim?: string;
  ordering?:
    | 'data_asc'
    | 'data_desc'
    | 'data_entrega_asc'
    | 'data_entrega_desc'
    | 'data_inclusao_asc'
    | 'data_inclusao_desc';
}

export interface SgqCriterioStats {
  campo: string;
  label: string;
  otimo: number;
  bom: number;
  regular: number;
  ruim: number;
  /** Score médio na escala 1 (Ruim) a 4 (Ótimo). */
  score: number;
}

export interface SgqPesquisaStats {
  totalPesquisas: number;
  totalAvaliacoes: number;
  contagem: Record<SgqAvaliacao, number>;
  percentual: Record<SgqAvaliacao, number>;
  pontosAtencao: number;
  metaOtimo: number;
  criterios: SgqCriterioStats[];
}

export interface SendSgqResumoEmailParams {
  to: string[];
  cc?: string[];
  ano: number;
}

export interface SgqResumoAnosResponse {
  anos: number[];
  anoPadrao: number;
}

export interface SendSgqResumoEmailResponse {
  success: boolean;
  message: string;
}

export interface SendSgqCronogramaEmailParams {
  to: string[];
  cc?: string[];
}

export interface SgqSatisfacaoIndicadorQueryParams {
  filial?: string;
  motorista?: string;
  dataInicio?: string;
  dataFim?: string;
  cliente?: string;
  cte?: string;
  avaliacao?: string;
  page?: number;
  pageSize?: number;
}

export interface SgqSatisfacaoDetalhe {
  id: string;
  filial: string;
  dataEntrega: string | null;
  cliente: string;
  motorista: string;
  cte: string;
  notaFiscal: string;
  clienteRecusouAssinar: boolean;
  prazoEntrega: SgqAvaliacao | '';
  condicoesMercadoria: SgqAvaliacao | '';
  condicoesVeiculo: SgqAvaliacao | '';
  apresentacaoMotorista: SgqAvaliacao | '';
  atendimentoDispensado: SgqAvaliacao | '';
  analise: string;
  escopoAnaliseTexto: string;
}

export interface SgqSatisfacaoPorFilial {
  filial: string;
  totalPesquisas: number;
  totalAvaliacoes: number;
  percentualOtimo: number;
  pontosAtencao: number;
  scoreMedio: number | null;
  contagem: Record<SgqAvaliacao, number>;
}

export interface SgqSatisfacaoSerieMensal {
  mes: string;
  label: string;
  totalPesquisas: number;
  percentualOtimo: number;
  scoreMedio: number;
  contagem: Record<SgqAvaliacao, number>;
}

export interface SgqSatisfacaoRecorrenciaItem {
  chave: string;
  label: string;
  total: number;
}

export interface SgqSatisfacaoRecorrenciaEscopo {
  escopo: string;
  label: string;
  total: number;
  itens: SgqSatisfacaoRecorrenciaItem[];
}

/** Resposta do indicador de Satisfação dos Clientes (ambiente Indicadores). */
export interface SgqSatisfacaoIndicadorResponse extends SgqPesquisaStats {
  meta: {
    filiaisDisponiveis: string[];
    motoristasDisponiveis: string[];
    clientesDisponiveis: string[];
    anosDisponiveis: number[];
    filial: string | null;
  };
  scoreMedio: number | null;
  totalRecusas: number;
  porFilial: SgqSatisfacaoPorFilial[];
  serieMensal: SgqSatisfacaoSerieMensal[];
  recorrenciasEscopo: SgqSatisfacaoRecorrenciaEscopo[];
}

/** Erros de validação por linha, retornados pelo endpoint de inclusão em lote. */
export type SgqPesquisaBulkFieldErrors = Partial<Record<keyof SgqPesquisaPayload, string[]>>;
export type SgqPesquisaBulkErrors = Record<number, SgqPesquisaBulkFieldErrors>;

/** Linha do rascunho de inclusão em tabela (pode estar incompleta). */
export type SgqLoteDraftRow = {
  dataEntrega: string;
  cliente: string;
  motorista: string;
  cte: string;
  notaFiscal: string;
  clienteRecusouAssinar: boolean;
  prazoEntrega: SgqAvaliacao | '';
  condicoesMercadoria: SgqAvaliacao | '';
  condicoesVeiculo: SgqAvaliacao | '';
  apresentacaoMotorista: SgqAvaliacao | '';
  atendimentoDispensado: SgqAvaliacao | '';
  analise: string;
  escopoAnalise: SgqEscopoAnaliseMap;
};

/** Rascunho server-side — isolado por usuário autenticado + filial da sessão. */
export interface SgqLoteDraft {
  version: number;
  updatedAt: string | null;
  filial: string;
  hasDraft: boolean;
  rows: SgqLoteDraftRow[];
}

/** Rascunho do formulário de lançamento (uma pesquisa) — isolado do lote. */
export interface SgqFormDraft {
  version: number;
  updatedAt: string | null;
  filial: string;
  hasDraft: boolean;
  form: SgqLoteDraftRow;
}

// --- SGQ (Auditorias) TYPES ---

export const SGQ_AUDITORIA_STATUS_OPTIONS = [
  { value: 'planejamento', label: 'Em planejamento' },
  { value: 'execucao', label: 'Em execução' },
  { value: 'concluida', label: 'Concluída' },
] as const;

export type SgqAuditoriaStatus = (typeof SGQ_AUDITORIA_STATUS_OPTIONS)[number]['value'];

export const SGQ_AUDITORIA_STATUS_LABEL: Record<SgqAuditoriaStatus, string> = {
  planejamento: 'Em planejamento',
  execucao: 'Em execução',
  concluida: 'Concluída',
};

export type SgqQuestionarioStatus = 'aberto' | 'execucao' | 'fechado';

export const SGQ_QUESTIONARIO_STATUS_LABEL: Record<SgqQuestionarioStatus, string> = {
  aberto: 'Em aberto',
  execucao: 'Em execução',
  fechado: 'Fechado',
};

export interface SgqAuditoriaPlanejamento {
  data: string;
  horaInicio: string;
  horaFim: string;
  atividade: string;
}

export interface SgqAuditoria {
  id: string;
  codigo: string;
  categoria: string;
  titulo: string;
  dataInicio: string;
  dataTermino: string;
  normas: SgqAuditoriaNorma[];
  auditorLider: string;
  auditores: string[];
  status: SgqAuditoriaStatus;
  escopo: string;
  criterios: string;
  processosAreas: string;
  responsaveisProcessos: string;
  metodologia: string;
  consideracoesFinais: string;
  /** O questionário foi encerrado pelo auditor líder. A auditoria segue aberta até a conclusão. */
  questionarioConcluido: boolean;
  /** Dia local em que o questionário foi concluído. */
  questionarioConcluidoEm: string | null;
  /** Em aberto, em execução ou fechado. Independente do status da auditoria. */
  statusQuestionario: SgqQuestionarioStatus;
  planejamento: SgqAuditoriaPlanejamento[];
  filial: string;
  atrasada: boolean;
  /** Perguntas das normas vinculadas à auditoria. */
  totalPerguntas: number;
  /** Perguntas que já têm opção de resposta escolhida. */
  perguntasRespondidas: number;
  criadoPor: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface SgqAuditoriaNorma {
  id: string;
  nome: string;
  ativa: boolean;
  /** Norma da matriz, disponível nesta filial só para uso. */
  compartilhada?: boolean;
}

export type SgqAuditoriaPayload = Pick<
  SgqAuditoria,
  'categoria' | 'titulo' | 'dataInicio' | 'dataTermino' | 'auditorLider' | 'auditores' | 'status' | 'escopo' | 'criterios' | 'processosAreas' | 'responsaveisProcessos' | 'metodologia' | 'consideracoesFinais' | 'planejamento'
>;

/** Rascunho de nova auditoria — isolado por usuário autenticado + filial da sessão. */
export interface SgqAuditoriaFormDraft {
  version: number;
  updatedAt: string | null;
  filial: string;
  hasDraft: boolean;
  form: SgqAuditoriaPayload;
}

export type SgqAuditoriaOrdering =
  | 'data_inicio' | '-data_inicio'
  | 'data_termino' | '-data_termino'
  | 'codigo' | '-codigo'
  | 'titulo' | '-titulo';

export interface SgqAuditoriaQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: SgqAuditoriaStatus | 'atrasada' | '';
  ordering?: SgqAuditoriaOrdering;
  /** Só as auditorias em que o usuário é líder ou auditor. */
  minhaEquipe?: boolean;
}

export interface SgqAuditoriaResumo {
  total: number;
  planejamento: number;
  execucao: number;
  concluida: number;
  atrasada: number;
}

export interface SgqAuditoriaVisao {
  ano: number;
  anos: number[];
  total: number;
  atrasadas: number;
  planejamento: number;
  execucao: number;
  concluida: number;
  /** Não conformidades (resposta com valor 0) agrupadas pelo título da auditoria. */
  ocorrencias: Array<{ label: string; valor: number }>;
}

export interface SgqAuditoriaSugestoes {
  /** Categorias ativas da filial, com as normas ativas que a auditoria herda de cada uma. */
  categorias: Array<{ nome: string; normas: Array<{ id: string; nome: string }> }>;
  /** Usuários ativos com o SGQ liberado na filial. */
  auditores: SgqPessoa[];
}

export interface SgqPessoa {
  nome: string;
  cargo: string;
  /** Foto da conta Google, quando o usuário conectou o perfil. */
  foto?: string;
}

export interface SgqNorma {
  id: string;
  nome: string;
  descricao: string;
  dataAtualizacao: string;
  emissor: string;
  /** Compartilhamento com a outra filial. Só a matriz (Ibiporã) pode ativar. */
  publica: boolean;
  /** Falso quando a norma foi lançada em outra filial e chegou aqui pelo compartilhamento. */
  editavel: boolean;
  ativa: boolean;
  classificacoes: SgqNormaClassificacao[];
  areas: SgqNormaArea[];
  filial: string;
  criadoPor: string;
  criadoEm: string;
  atualizadoEm: string;
}

/** Classificação das perguntas da norma (ex.: SASSMAQ M/I/D), com metas em % de conformidade. */
export interface SgqNormaClassificacao {
  sigla: string;
  nome: string;
  /** Crítica: pergunta obrigatória; uma não conformidade reprova a auditoria. */
  critica: boolean;
  metaPrimeira: number;
  metaReavaliacao: number;
}

/** Área / pilar da norma (ex.: SASSMAQ SS - Saúde e Segurança); uma pergunta pode ter várias. */
export interface SgqNormaArea {
  sigla: string;
  nome: string;
}

export type SgqNormaPayload = Pick<SgqNorma, 'nome' | 'descricao' | 'publica' | 'ativa' | 'classificacoes' | 'areas'>;

export type SgqNormaOrdering =
  | 'nome' | '-nome'
  | 'descricao' | '-descricao'
  | 'data_atualizacao' | '-data_atualizacao'
  | 'emissor' | '-emissor';

export interface SgqNormaQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  situacao?: 'ativa' | 'inativa' | '';
  ordering?: SgqNormaOrdering;
}

export interface SgqNormaResumo {
  total: number;
  ativa: number;
  inativa: number;
}

export interface SgqCategoria {
  id: string;
  nome: string;
  normas: SgqAuditoriaNorma[];
  ativa: boolean;
  emissor: string;
  atualizadoPor: string;
  filial: string;
  criadoEm: string;
  atualizadoEm: string;
  /** Auditorias que usam a categoria — em uso, ela só pode ser inativada. */
  totalAuditorias: number;
}

export type SgqCategoriaPayload = Pick<SgqCategoria, 'nome' | 'ativa'> & { normaIds: string[] };

export interface SgqCategoriaSugestoes {
  /** Normas ativas da filial e, na outra unidade, as compartilhadas pela matriz. */
  normas: { id: string; nome: string; descricao: string; compartilhada?: boolean }[];
}

export type SgqCategoriaOrdering =
  | 'nome' | '-nome'
  | 'ativa' | '-ativa'
  | 'emissor' | '-emissor'
  | 'atualizado_por' | '-atualizado_por';

export interface SgqCategoriaQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  situacao?: 'ativa' | 'inativa' | '';
  ordering?: SgqCategoriaOrdering;
}

export type SgqCategoriaResumo = SgqNormaResumo;

export interface SgqTipoRespostaOpcao {
  /** O que se digita/importa como resposta (ex.: SASSMAQ 1, 0, X); vazio usa o texto. */
  codigo: string;
  texto: string;
  /** % de conformidade da opção (0 a 100); null = "não se aplica" (fora do cálculo). */
  valor: number | null;
  /** A resposta só é aceita com justificativa (ex.: SASSMAQ "X - Não aplicável"). */
  exigeJustificativa: boolean;
}

export interface SgqTipoResposta {
  id: string;
  /** Sequencial por unidade (001, 002...), gerado pelo backend. */
  codigo: string;
  nome: string;
  opcoes: SgqTipoRespostaOpcao[];
  /** Compartilhamento com a outra filial. Só a matriz (Ibiporã) pode ativar. */
  publica: boolean;
  /** Falso quando o tipo foi lançado em outra filial e chegou aqui pelo compartilhamento. */
  editavel: boolean;
  emissor: string;
  filial: string;
  criadoEm: string;
  atualizadoEm: string;
}

export type SgqTipoRespostaPayload = Pick<SgqTipoResposta, 'nome' | 'opcoes' | 'publica'>;

export type SgqTipoRespostaOrdering =
  | 'codigo' | '-codigo'
  | 'nome' | '-nome'
  | 'emissor' | '-emissor'
  | 'atualizado_em' | '-atualizado_em'
  | 'publica' | '-publica';

export interface SgqTipoRespostaQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  publica?: 'sim' | 'nao' | '';
  ordering?: SgqTipoRespostaOrdering;
}

export interface SgqTipoRespostaResumo {
  total: number;
  sim: number;
  nao: number;
}

export const SGQ_NORMA_ITEM_TIPO_OPTIONS = [
  { value: 'orientativo', label: 'Texto orientativo' },
  { value: 'pergunta', label: 'Pergunta' },
] as const;

export type SgqNormaItemTipo = (typeof SGQ_NORMA_ITEM_TIPO_OPTIONS)[number]['value'];

export interface SgqNormaItem {
  id: string;
  normaId: string;
  parentId: string | null;
  ordem: number;
  /** Código oficial na norma (ex.: 1.2.1a); vazio usa a numeração automática. */
  codigo: string;
  titulo: string;
  descricao: string;
  tipo: SgqNormaItemTipo;
  /** Tipo de resposta do cadastro (só perguntas). */
  tipoRespostaId: string | null;
  /** Sigla de uma classificação da norma (só perguntas); classificação crítica torna a pergunta obrigatória. */
  classificacao: string;
  /** Siglas das áreas da norma a que a pergunta pertence (ex.: SS, MA, Q). */
  areas: string[];
  peso: number;
  obrigatorio: boolean;
}

export type SgqNormaItemPayload = Omit<SgqNormaItem, 'id' | 'ordem'>;

/** Tipo de resposta disponível para as perguntas de uma norma (unidade da norma). */
export type SgqNormaTipoResposta = Pick<SgqTipoResposta, 'id' | 'codigo' | 'nome' | 'opcoes'> & {
  compartilhada?: boolean;
};

export type SgqRespostaDestaque = '' | 'forte' | 'fraco';

export interface SgqAuditoriaAnexo {
  id: string;
  nome: string;
  tamanho: number;
  incluidoPor: string;
  criadoEm: string;
  driveUrl?: string;
}

/** Resolução de uma pergunta na auditoria; a opção é copiada do tipo de resposta no momento da resposta. */
export interface SgqAuditoriaResposta {
  itemId: string;
  /** Vazio = ainda sem resposta (só observações/anexos). */
  opcaoCodigo: string;
  opcaoTexto: string;
  valor: number | null;
  observacoes: string;
  destaque: SgqRespostaDestaque;
  respondidoPor: string;
  atualizadoEm: string;
  anexos: SgqAuditoriaAnexo[];
  /** A evidência enviada não substituiu a que outra pessoa gravou antes. */
  conflitoObservacoes?: boolean;
  /** A cópia no Google Drive não foi feita; o anexo local foi gravado. */
  driveAviso?: string;
}

export type SgqAuditoriaRespostaPayload = Pick<SgqAuditoriaResposta, 'itemId' | 'opcaoCodigo' | 'observacoes' | 'destaque'> & {
  /** Não troca a opção já gravada por outra pessoa. */
  preservarOpcao?: boolean;
  /** Não apaga a evidência já gravada por outra pessoa. */
  preservarObservacoes?: boolean;
  /** Não troca o destaque já gravado por outra pessoa. */
  preservarDestaque?: boolean;
  /** Evidência que esta tela tinha ao começar a edição. */
  observacoesBase?: string;
};

export interface SgqEvidenciaSugestao {
  texto: string;
}

export type SgqResultadoSituacao = 'aprovada' | 'reprovada' | 'incompleta';

export interface SgqResultadoClasse {
  sigla: string;
  nome: string;
  conformidade: number | null;
  perguntas: number;
  respondidas: number;
  metaPrimeira: number;
  metaReavaliacao: number;
  atingePrimeira: boolean;
  atingeReavaliacao: boolean;
}

export interface SgqResultadoNorma {
  id: string;
  nome: string;
  primeira: SgqResultadoSituacao;
  reavaliacao: SgqResultadoSituacao;
  classes: SgqResultadoClasse[];
}

export interface SgqResultadoAuditoria {
  primeira: SgqResultadoSituacao;
  reavaliacao: SgqResultadoSituacao;
  normas: SgqResultadoNorma[];
}

export interface SgqAuditoriaExecucao {
  auditoria: SgqAuditoria;
  normas: Array<Pick<SgqNorma, 'id' | 'nome' | 'classificacoes' | 'areas'>>;
  tiposResposta: Array<Pick<SgqTipoResposta, 'id' | 'nome' | 'opcoes'>>;
  /** Itens de todas as normas da auditoria, na ordem de cada nível. */
  itens: SgqNormaItem[];
  respostas: SgqAuditoriaResposta[];
  resultado?: SgqResultadoAuditoria;
}

export interface SgqNormaItensImportParams {
  file: File;
  tipoRespostaId: string;
  substituir: boolean;
  dryRun: boolean;
  /** Papel escolhido para cada coluna (sobrepõe a sugestão do backend). */
  mapeamento?: Array<Pick<SgqNormaImportColuna, 'indice' | 'papel' | 'area'>>;
  /** Definição das siglas da planilha que ainda não existem na norma (gravadas na importação). */
  classificacoes?: SgqNormaClassificacao[];
  areas?: SgqNormaArea[];
}

export const SGQ_NORMA_IMPORT_PAPEL_OPTIONS = [
  { value: 'ignorar', label: 'Ignorar' },
  { value: 'codigo', label: 'Código do item' },
  { value: 'titulo', label: 'Pergunta / título' },
  { value: 'descricao', label: 'Orientação' },
  { value: 'classificacao', label: 'Classificação (sigla)' },
  { value: 'area', label: 'Área (marcação)' },
  { value: 'areaValor', label: 'Área (valor da célula)' },
] as const;

export type SgqNormaImportPapel = (typeof SGQ_NORMA_IMPORT_PAPEL_OPTIONS)[number]['value'];

export interface SgqNormaImportColuna {
  indice: number;
  cabecalho: string;
  papel: SgqNormaImportPapel;
  /** Sigla da área quando o papel é "Área (marcação)". */
  area: string;
  exemplos: string[];
}

export interface SgqNormaItensImportResumo {
  /** Linha do cabeçalho na planilha (1 = primeira). */
  linhaCabecalho: number;
  colunas: SgqNormaImportColuna[];
  /** Preenchida quando faltam colunas obrigatórias no mapeamento (nada foi analisado). */
  pendencia: string;
  total: number;
  requisitos: number;
  orientativos: number;
  perguntas: number;
  /** Perguntas por sigla de classificação lida da coluna "Tipo"/"Classificação". */
  porClassificacao: Record<string, number>;
  /** Siglas da planilha ainda não cadastradas na norma; precisam ser definidas para importar. */
  classificacoesNovas: string[];
  /** Perguntas por sigla de área. */
  porArea: Record<string, number>;
  /** Áreas da planilha ainda não cadastradas na norma; precisam ser definidas para importar. */
  areasNovas: string[];
  linhasIgnoradas: number[];
  avisos: string[];
  itensExistentes: number;
}

// --- Marketing — Campanhas ---

export type CampanhaStatus = 'planejamento' | 'producao' | 'veiculacao' | 'concluida' | 'cancelada';
export type CampanhaCanal = 'evento' | 'transcamila_news' | 'instagram' | 'outro' | 'email';

export interface CampanhaMarketing {
  id: string;
  titulo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  status: CampanhaStatus;
  canais: CampanhaCanal[];
  responsavel: string;
  responsavelUserId?: string | null;
  responsavelUser: UserDirectoryEntry | null;
  cor: string;
  ordemKanban: number;
  criadoPor: string;
  criadoPorUser: UserDirectoryEntry | null;
  dataCriacao: string;
  dataAtualizacao: string;
  comentariosCount: number;
  membrosCount: number;
  midiasCount: number;
  comentarios?: CampanhaComentario[];
  membros?: CampanhaMembro[];
  midias?: CampanhaMidia[];
}

export interface CampanhaComentario {
  id: string;
  texto: string;
  autor: UserDirectoryEntry | null;
  autorNome: string;
  mencoes: UserDirectoryEntry[];
  dataCriacao: string;
}

export interface CampanhaMembro {
  id: string;
  user: UserDirectoryEntry;
  adicionadoPor: UserDirectoryEntry | null;
  dataCriacao: string;
}

export type CampanhaMidiaKind = 'image' | 'video' | 'pdf' | 'folder' | 'other';

export interface CampanhaMidia {
  id: number;
  driveFileId: string;
  name: string;
  kind: CampanhaMidiaKind;
  mimeType: string;
  thumbnailUrl: string | null;
  previewUrl: string | null;
  adicionadoPor: UserDirectoryEntry | null;
  dataCriacao: string;
}

export interface GoogleDriveStatus {
  googleLinked: boolean;
  hasDriveScope: boolean;
  needsGoogleLink: boolean;
}

export interface GoogleDriveItem {
  id: string;
  name: string;
  mimeType: string;
  kind: CampanhaMidiaKind;
  modifiedTime: string | null;
  size: number | null;
  webViewLink: string | null;
  thumbnailUrl: string | null;
  attachable: boolean;
  virtual?: boolean;
  driveId?: string | null;
}

export interface GoogleDriveBrowseResponse {
  folderId: string;
  driveId?: string | null;
  items: GoogleDriveItem[];
  nextPageToken: string | null;
}

export interface GoogleDriveBreadcrumb {
  id: string;
  name: string;
  driveId?: string | null;
}

export interface GoogleDriveDefaultFolder {
  folderId: string;
  driveId: string | null;
  breadcrumbs: GoogleDriveBreadcrumb[];
}

export type CampanhaPayload = {
  titulo: string;
  descricao?: string;
  dataInicio: string;
  dataFim: string;
  status?: CampanhaStatus;
  canais?: CampanhaCanal[];
  responsavel?: string;
  responsavelUserId?: string | null;
  cor?: string;
  ordemKanban?: number;
};

export type CampanhaQuadro = Record<Exclude<CampanhaStatus, 'cancelada'>, CampanhaMarketing[]>;

export const CAMPANHA_STATUS_LABEL: Record<CampanhaStatus, string> = {
  planejamento: 'Planejamento',
  producao: 'Produção',
  veiculacao: 'Aguardando',
  concluida: 'Publicado',
  cancelada: 'Cancelado',
};

export const CAMPANHA_CANAL_LABEL: Record<CampanhaCanal, string> = {
  evento: 'Evento',
  transcamila_news: 'Transcamila News',
  instagram: 'Instagram',
  outro: 'Outro',
  email: 'E-mail marketing',
};

export const CAMPANHA_CANAL_OPTIONS = Object.entries(CAMPANHA_CANAL_LABEL) as [CampanhaCanal, string][];

export function normalizeCampanhaCanais(value: unknown): CampanhaCanal[] {
  const allowed = new Set<CampanhaCanal>(CAMPANHA_CANAL_OPTIONS.map(([key]) => key));
  const raw = Array.isArray(value) ? value : value ? [value] : [];
  const seen = new Set<CampanhaCanal>();
  const result: CampanhaCanal[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const canal = item as CampanhaCanal;
    if (!allowed.has(canal) || seen.has(canal)) continue;
    seen.add(canal);
    result.push(canal);
  }
  return result;
}

export const CAMPANHA_KANBAN_COLUMNS: { key: Exclude<CampanhaStatus, 'cancelada'>; label: string; hint: string }[] = [
  { key: 'planejamento', label: 'Planejamento', hint: 'Pauta e ideias de post' },
  { key: 'producao', label: 'Produção', hint: 'Arte, texto e vídeo' },
  { key: 'veiculacao', label: 'Aguardando', hint: 'Pronto — aguardando publicação' },
  { key: 'concluida', label: 'Publicado', hint: 'Já foi ao ar' },
];

export const CAMPANHA_COR_OPTIONS: { key: string; label: string; hex: string }[] = [
  { key: 'azul', label: 'Azul', hex: '#118CC4' },
  { key: 'azul-escuro', label: 'Azul escuro', hex: '#0D709D' },
  { key: 'verde', label: 'Verde', hex: '#16a34a' },
  { key: 'ambar', label: 'Âmbar', hex: '#d97706' },
  { key: 'roxo', label: 'Roxo', hex: '#7c3aed' },
  { key: 'grafite', label: 'Grafite', hex: '#475569' },
];

export const campanhaCorHex = (key: string) =>
  CAMPANHA_COR_OPTIONS.find((c) => c.key === key)?.hex ?? '#118CC4';

export interface OlhoVivoItem {
  comportamento: string;
  descricao: string;
  recorrencia: number;
}

export interface OlhoVivoResposta {
  ano: number;
  mes: number;
  filial: string;
  respondido: boolean;
  atualizadoEm: string | null;
  atualizadoPor: string;
  itens: OlhoVivoItem[];
}

export interface OlhoVivoMesResumo {
  mes: number;
  respondido: boolean;
  total: number;
  atualizadoEm: string | null;
  atualizadoPor: string;
}

export interface OlhoVivoAno {
  ano: number;
  filial: string;
  meses: OlhoVivoMesResumo[];
}

export interface OlhoVivoSalvarPayload {
  ano: number;
  mes: number;
  itens: { comportamento: string; recorrencia: number }[];
}

export interface MotoristaElegivel {
  id: string;
  nomeCompleto: string;
  cpf: string;
  cargo: string;
  username: string;
}

export interface UsuarioMotorista {
  id: string;
  funcionarioId: string;
  nomeCompleto: string;
  cpf: string;
  cargo: string;
  filial: string;
  dataAdmissao: string;
  username: string;
  ativo: boolean;
}

export type FaixaBonificacaoModo = 'integral' | 'proporcional' | 'percentual' | 'zero';

export interface FaixaBonificacao {
  id?: string;
  notaMin: string;
  notaMax: string;
  modo: FaixaBonificacaoModo;
  percentual: string;
}

export interface ParametroBonificacao {
  notaInicial: string;
  valorBonus: string;
  limitarPorGrupo: boolean;
  faixas: FaixaBonificacao[];
}

export interface CriterioDesempenho {
  id: string;
  grupoId: string;
  nome: string;
  descricao: string;
  pontos: string;
  zeraBonus: boolean;
  ativo: boolean;
  ordem: number;
}

export interface GrupoCriterioDesempenho {
  id: string;
  nome: string;
  pontosMaximos: string;
  ordem: number;
  ativo: boolean;
  criterios: CriterioDesempenho[];
}

export interface CriterioDesempenhoOpcao {
  id: string;
  nome: string;
  descricao: string;
  grupoNome: string;
  pontos: string;
  zeraBonus: boolean;
}

export interface ApuracaoGrupo {
  id: string;
  nome: string;
  teto: string;
  desconto: string;
  itens: {
    criterioId: string;
    nome: string;
    quantidade: number;
    pontos: string;
    desconto: string;
    zeraBonus: boolean;
  }[];
}

export interface ApuracaoResumo {
  motoristas: number;
  comBonificacao: number;
  totalPagar: string;
}

export interface ApuracaoOpcao {
  funcionarioId: string;
  nomeCompleto: string;
  cargo: string;
}

export interface ApuracaoMotorista {
  funcionarioId: string;
  nomeCompleto: string;
  cpf: string;
  cargo: string;
  ativo: boolean;
  nota: string;
  percentual: string;
  valor: string;
  zerado: boolean;
  motivoZero: string;
  emExperiencia: boolean;
  inicioBonificacao: string;
  grupos: ApuracaoGrupo[];
}

export interface ApuracaoDesempenho {
  ano: number;
  mes: number;
  notaInicial: string;
  valorBonus: string;
  count: number;
  page: number;
  pageSize: number;
  resumo: ApuracaoResumo;
  opcoes: ApuracaoOpcao[];
  motoristas: ApuracaoMotorista[];
  criterios: CriterioDesempenhoOpcao[];
}

export interface OcorrenciaDesempenho {
  id: string;
  funcionarioId: string;
  nomeCompleto: string;
  criterioId: string;
  criterioNome: string;
  descricao: string;
  grupoNome: string;
  data: string;
  quantidade: number;
  observacao: string;
  pontos: string;
  zeraBonus: boolean;
}

export type ClienteComercialTipoPessoa = 'J';
export type ClienteComercialSituacao = 'potencial' | 'cliente' | 'inativo';
export type ClienteComercialCompatibilidade =
  | 'nao_analisado'
  | 'pendente_validacao'
  | 'homologado'
  | 'reprovado';

export const CLIENTE_COMERCIAL_SITUACAO_LABEL: Record<ClienteComercialSituacao, string> = {
  potencial: 'Potencial cliente',
  cliente: 'Cliente',
  inativo: 'Inativo',
};

export const CLIENTE_COMERCIAL_COMPATIBILIDADE_LABEL: Record<ClienteComercialCompatibilidade, string> = {
  nao_analisado: 'Pendente de validação',
  pendente_validacao: 'Pendente de validação',
  homologado: 'Homologado',
  reprovado: 'Reprovado',
};

export function parseClienteComercialSituacao(value?: string | null): ClienteComercialSituacao {
  const raw = (value || '').trim();
  if (raw === 'cliente' || raw === 'inativo' || raw === 'potencial') return raw;
  return 'potencial';
}

export function parseClienteComercialCompatibilidade(value?: string | null): ClienteComercialCompatibilidade {
  const raw = (value || '').trim();
  if (raw === 'compativel') return 'homologado';
  if (raw === 'incompativel') return 'reprovado';
  if (raw === 'pendente_validacao' || raw === 'homologado' || raw === 'reprovado') return raw;
  return 'nao_analisado';
}

export type ClienteComercialClasseRisco =
  | 'nao_classificado'
  | '1' | '2' | '2.1' | '2.2' | '2.3' | '3'
  | '4.1' | '4.2' | '4.3' | '5.1' | '5.2' | '6.1' | '6.2' | '8' | '9';

export type ClienteComercialGrupoEmbalagem = 'nao_aplicavel' | 'I' | 'II' | 'III';

export const CLIENTE_COMERCIAL_CLASSE_RISCO_OPTIONS: { value: ClienteComercialClasseRisco; label: string }[] = [
  { value: 'nao_classificado', label: 'Não classificado / não perigoso' },
  { value: '1', label: '1 — Explosivos' },
  { value: '2', label: '2 — Gases' },
  { value: '2.1', label: '2.1 — Gases inflamáveis' },
  { value: '2.2', label: '2.2 — Gases não inflamáveis' },
  { value: '2.3', label: '2.3 — Gases tóxicos' },
  { value: '3', label: '3 — Líquidos inflamáveis' },
  { value: '4.1', label: '4.1 — Sólidos inflamáveis' },
  { value: '4.2', label: '4.2 — Combustão espontânea' },
  { value: '4.3', label: '4.3 — Perigosos quando molhados' },
  { value: '5.1', label: '5.1 — Oxidantes' },
  { value: '5.2', label: '5.2 — Peróxidos orgânicos' },
  { value: '6.1', label: '6.1 — Substâncias tóxicas' },
  { value: '6.2', label: '6.2 — Substâncias infectantes' },
  { value: '8', label: '8 — Corrosivos' },
  { value: '9', label: '9 — Substâncias e artigos perigosos diversos' },
];

export const CLIENTE_COMERCIAL_GRUPO_EMBALAGEM_OPTIONS: { value: ClienteComercialGrupoEmbalagem; label: string }[] = [
  { value: 'nao_aplicavel', label: 'Não se aplica' },
  { value: 'I', label: 'Grupo I' },
  { value: 'II', label: 'Grupo II' },
  { value: 'III', label: 'Grupo III' },
];

export function parseClienteComercialClasseRisco(value?: string | null): ClienteComercialClasseRisco {
  const raw = (value || '').trim();
  return CLIENTE_COMERCIAL_CLASSE_RISCO_OPTIONS.some((item) => item.value === raw)
    ? raw as ClienteComercialClasseRisco
    : 'nao_classificado';
}

export function parseClienteComercialFispq(value?: string | null): string {
  const raw = (value || '').trim();
  const legado = new Set([
    'pendente',
    'portal_fabricante',
    'arquivo_interno',
    'disponivel_embarque',
    'nao_se_aplica',
    'portal do fabricante',
    'arquivo interno',
    'disponível no embarque',
    'disponivel no embarque',
  ]);
  if (!raw || legado.has(raw.toLowerCase())) return '';
  return raw;
}

export function parseClienteComercialGrupoEmbalagem(value?: string | null): ClienteComercialGrupoEmbalagem {
  const raw = (value || '').trim();
  return CLIENTE_COMERCIAL_GRUPO_EMBALAGEM_OPTIONS.some((item) => item.value === raw)
    ? raw as ClienteComercialGrupoEmbalagem
    : 'nao_aplicavel';
}

export interface ClienteComercialProdutoConformidade {
  status: 'bloqueado' | 'carga_perigosa' | 'nao_perigoso';
  cargaPerigosa: boolean;
  alertas: string[];
}

export interface ClienteComercialProduto {
  id?: string;
  produtoId?: string;
  nome: string;
  fispq: string;
  numeroOnu: string;
  classeRisco: ClienteComercialClasseRisco;
  grupoEmbalagem: ClienteComercialGrupoEmbalagem;
  conformidade?: ClienteComercialProdutoConformidade;
}

export interface HomologacaoProdutoAlteracao {
  tipo: 'incluido' | 'removido' | 'alterado';
  id?: string;
  nome: string;
  detalhe: string;
}

export interface ClienteComercialHomologacaoResumo {
  produtosVinculados: number;
  produtosPerigosos: number;
  produtosNaoPerigosos: number;
  fispqPendente: number;
  onuIncompleta: number;
  grupoEmbalagemPendente: number;
  classesRisco: string[];
  bloqueados: number;
  temImpeditivo: boolean;
  aptoHomologar: boolean;
  pendencias: string[];
  resumoPendencia: string;
  revalidacao?: boolean;
  alteracoes?: HomologacaoProdutoAlteracao[];
}

export interface ClienteComercialValidacaoResumo {
  comProdutos: number;
  pendentes: number;
  semProdutos: number;
  comImpeditivo: number;
  homologados: number;
  reprovados: number;
}

export interface ClienteComercialCatalogoOpcao {
  value: string;
  label: string;
}

export interface ClienteComercialOnuComum {
  numeroOnu: string;
  classeRisco: ClienteComercialClasseRisco;
}

export interface ClienteComercialProdutosSugestoes {
  fispq: ClienteComercialCatalogoOpcao[];
  classesRisco: ClienteComercialCatalogoOpcao[];
  gruposEmbalagem: ClienteComercialCatalogoOpcao[];
  onuComuns: ClienteComercialOnuComum[];
  homologacao: ClienteComercialCatalogoOpcao[];
  produtos: ClienteComercialProduto[];
}

export interface ClienteComercial {
  id: string;
  tipoPessoa: ClienteComercialTipoPessoa;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  municipio: string;
  uf: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cep: string;
  telefone: string;
  email: string;
  inscricaoEstadual: string;
  responsavel: string;
  observacoes: string;
  situacao: ClienteComercialSituacao;
  compatibilidade: ClienteComercialCompatibilidade;
  homologadoPor?: string;
  homologadoEm?: string | null;
  homologacaoJustificativa?: string;
  homologacaoRevisao?: number;
  /** Data em que o cliente entrou no status de homologação atual. */
  homologacaoDesde?: string | null;
  produtosCount?: number;
  previsaoVolumes: string;
  tiposEmbalagens: string;
  quantidadeVolumes: string;
  posicoesPallets: string;
  produtos: ClienteComercialProduto[];
  homologacaoResumo?: ClienteComercialHomologacaoResumo;
  clienteDesde?: string | null;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export interface ClienteComercialPayload {
  tipoPessoa?: ClienteComercialTipoPessoa;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia?: string;
  municipio?: string;
  uf?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cep?: string;
  telefone?: string;
  email?: string;
  inscricaoEstadual?: string;
  responsavel?: string;
  observacoes?: string;
  situacao: ClienteComercialSituacao;
  compatibilidade?: ClienteComercialCompatibilidade;
  previsaoVolumes?: string;
  tiposEmbalagens?: string;
  quantidadeVolumes?: string;
  posicoesPallets?: string;
  produtos?: ClienteComercialProduto[];
}

export interface ClienteComercialQueryParams extends ListQueryParams {
  situacao?: ClienteComercialSituacao;
  homologacao?: ClienteComercialCompatibilidade | 'pendente';
  ativos?: boolean;
  fila?: 'validacao';
  comProdutos?: boolean;
  pendencia?: 'impeditivo';
  clienteId?: string;
}

export interface ProdutoComercialClienteVinculo {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  compatibilidade: ClienteComercialCompatibilidade;
}

export type ProdutoComercialTipo = 'fungicida' | 'herbicida' | 'inseticida' | 'acaricida' | 'fertilizante' | 'adjuvante' | 'pastagem' | 'outros';

export const PRODUTO_COMERCIAL_TIPO_OPTIONS: { value: ProdutoComercialTipo; label: string }[] = [
  { value: 'fungicida', label: 'Fungicidas' },
  { value: 'herbicida', label: 'Herbicidas' },
  { value: 'inseticida', label: 'Inseticidas' },
  { value: 'acaricida', label: 'Acaricidas' },
  { value: 'fertilizante', label: 'Fertilizante' },
  { value: 'adjuvante', label: 'Adjuvantes' },
  { value: 'pastagem', label: 'Pastagem' },
  { value: 'outros', label: 'Outros' },
];

export function parseProdutoComercialTipo(value: unknown): ProdutoComercialTipo {
  const raw = String(value ?? '').trim().toLowerCase();
  return PRODUTO_COMERCIAL_TIPO_OPTIONS.some((item) => item.value === raw)
    ? raw as ProdutoComercialTipo
    : 'outros';
}

export interface ProdutoComercial {
  id: string;
  nome: string;
  fispq: string;
  numeroOnu: string;
  classeRisco: ClienteComercialClasseRisco;
  grupoEmbalagem: ClienteComercialGrupoEmbalagem;
  tipoProduto: ProdutoComercialTipo;
  ativo: boolean;
  clientes: ProdutoComercialClienteVinculo[];
  clientesCount: number;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export interface ProdutoComercialPayload {
  nome: string;
  fispq?: string;
  numeroOnu?: string;
  classeRisco?: ClienteComercialClasseRisco;
  grupoEmbalagem?: ClienteComercialGrupoEmbalagem;
  tipoProduto?: ProdutoComercialTipo;
  ativo?: boolean;
  clienteIds: string[];
}

export interface ProdutoComercialLotePayload {
  clienteId: string;
  produtos: Omit<ProdutoComercialPayload, 'clienteIds'>[];
}

export interface ProdutoComercialQueryParams extends ListQueryParams {
  ativo?: boolean;
  clienteId?: string;
  tipoProduto?: ProdutoComercialTipo | '';
}

export interface HomologacaoProdutoEvento {
  id: string;
  status: string;
  justificativa: string;
  produtosSnapshot: ClienteComercialProduto[];
  usuarioNome: string;
  dataCriacao: string;
}

export type PropostaComercialTipo = 'transporte_rodoviario' | 'armazenagem';
export type PropostaComercialStatus = 'rascunho' | 'enviada' | 'aprovada' | 'recusada';

export const PROPOSTA_COMERCIAL_TIPO_LABEL: Record<PropostaComercialTipo, string> = {
  transporte_rodoviario: 'Transporte rodoviário',
  armazenagem: 'Armazenagem',
};

/** Filtro "Serviço" da listagem: operações do transporte rodoviário + armazenagem. */
export type PropostaComercialServicoFiltro =
  'transferencia' | 'distribuicao' | 'portuaria' | 'spot' | 'carga_fechada' | 'armazenagem';

export const PROPOSTA_COMERCIAL_SERVICO_FILTRO_LABEL: Record<PropostaComercialServicoFiltro, string> = {
  transferencia: 'Transferência',
  distribuicao: 'Distribuição',
  portuaria: 'Logística Retroportuária',
  spot: 'Spot',
  carga_fechada: 'Carga Fechada',
  armazenagem: 'Armazenagem',
};

export function clientePropostaKey(proposta: { clienteId?: string | null; clienteNome?: string | null }) {
  return (proposta.clienteId || '').trim() || (proposta.clienteNome || '').trim().toLowerCase();
}

/** Máximo de propostas no mesmo e-mail (mesmo cliente, quaisquer tipos/operações). */
export const MAX_PROPOSTAS_EMAIL = 4;

export function propostasEnviaveisPorEmail(propostas: { clienteId?: string | null; clienteNome?: string | null; tipo: PropostaComercialTipo }[]) {
  if (propostas.length === 0) {
    return { ok: false as const, motivo: 'Selecione ao menos uma proposta para enviar.' };
  }
  if (propostas.length > MAX_PROPOSTAS_EMAIL) {
    return {
      ok: false as const,
      motivo: `Selecione no máximo ${MAX_PROPOSTAS_EMAIL} propostas do mesmo cliente para o mesmo e-mail.`,
    };
  }
  if (propostas.length === 1) return { ok: true as const };
  const chaves = new Set(propostas.map((item) => clientePropostaKey(item)).filter(Boolean));
  if (chaves.size !== 1) {
    return {
      ok: false as const,
      motivo: 'Só é possível enviar várias propostas juntas quando forem do mesmo cliente.',
    };
  }
  return { ok: true as const };
}

export const PROPOSTA_COMERCIAL_STATUS_LABEL: Record<PropostaComercialStatus, string> = {
  rascunho: 'Rascunho',
  enviada: 'Enviada',
  aprovada: 'Aceita',
  recusada: 'Recusada',
};

/** Situação exibida na listagem (calculada no backend): status + revisão pendente + vencimento. */
export type PropostaComercialSituacao = PropostaComercialStatus | 'revisao_pendente' | 'expirada';

export const PROPOSTA_COMERCIAL_SITUACAO_LABEL: Record<PropostaComercialSituacao, string> = {
  ...PROPOSTA_COMERCIAL_STATUS_LABEL,
  revisao_pendente: 'Revisão não enviada',
  expirada: 'Expirada',
};

export interface ClienteComercialHistoricoProposta {
  id: string;
  numeroIdentificacao: string;
  tipo: PropostaComercialTipo;
  status: PropostaComercialStatus;
  dataProposta: string | null;
  dataAtualizacao?: string;
  vigencia: string;
  valorEstimado: string | null;
}

export interface ClienteComercialHistorico {
  id: string;
  razaoSocial: string;
  situacao: ClienteComercialSituacao;
  clienteDesde: string | null;
  totalPropostas: number;
  propostasAceitasCount: number;
  propostasRecusadasCount: number;
  indiceAceitacao: number | null;
  propostasAceitas: ClienteComercialHistoricoProposta[];
};

export type TipoGeneralidadeComercial = 'frete' | 'distribuicao' | 'armazenagem' | 'op_portuaria';

export const TIPOS_GENERALIDADE_COMERCIAL: Array<{ key: TipoGeneralidadeComercial; label: string }> = [
  { key: 'frete', label: 'Transferência' },
  { key: 'distribuicao', label: 'Distribuição' },
  { key: 'armazenagem', label: 'Armazenagem' },
  { key: 'op_portuaria', label: 'Logística Retroportuária' },
];

export function tiposGeneralidadeDaProposta(
  tipo: PropostaComercialTipo,
  incluiTransferencia = false,
  incluiDistribuicao = false,
  incluiArmazenagem = false,
  incluiOpPortuaria = false,
  incluiSpot = false,
  incluiCargaFechada = false,
): TipoGeneralidadeComercial[] {
  if (
    tipo === 'armazenagem'
    && !incluiTransferencia && !incluiDistribuicao && !incluiOpPortuaria && !incluiSpot && !incluiCargaFechada
  ) return ['armazenagem'];
  const tipos: TipoGeneralidadeComercial[] = [];
  if (incluiDistribuicao) tipos.push('distribuicao');
  if (incluiTransferencia || incluiSpot || incluiCargaFechada) tipos.push('frete');
  if (incluiOpPortuaria) tipos.push('op_portuaria');
  if (incluiArmazenagem || tipo === 'armazenagem') tipos.push('armazenagem');
  return tipos;
}

export function propostaIncluiArmazenagem(proposta: {
  tipo?: PropostaComercialTipo;
  incluiArmazenagem?: boolean;
}) {
  return Boolean(proposta.incluiArmazenagem) || proposta.tipo === 'armazenagem';
}

export function tipoPropostaDasOperacoes(ops: {
  incluiTransferencia: boolean;
  incluiDistribuicao: boolean;
  incluiArmazenagem: boolean;
  incluiOpPortuaria?: boolean;
  incluiSpot?: boolean;
  incluiCargaFechada?: boolean;
}): PropostaComercialTipo {
  if (
    ops.incluiArmazenagem
    && !ops.incluiTransferencia
    && !ops.incluiDistribuicao
    && !ops.incluiOpPortuaria
    && !ops.incluiSpot
    && !ops.incluiCargaFechada
  ) {
    return 'armazenagem';
  }
  return 'transporte_rodoviario';
}

export type PropostaOperacaoAba = 'transferencia' | 'distribuicao' | 'armazenagem' | 'portuaria' | 'spot' | 'carga_fechada';

export interface PropostaCondicaoComercial {
  rotulo: string;
  valor: string;
  tipo?: TipoGeneralidadeComercial;
}

export interface CatalogoGeneralidadesComercial {
  clienteId: string | null;
  tipo: TipoGeneralidadeComercial;
  origem: 'cliente' | 'padrao';
  items: PropostaCondicaoComercial[];
  clientesComCatalogo: { id: string; nome: string }[];
}

export interface PropostaFreteLinha {
  id?: string;
  ordem?: number;
  origem: string;
  entrega: string;
  veiculo: string;
  veiculoKey?: string;
  modalidade?: 'transferencia' | 'carga_fechada' | 'op_portuaria' | 'spot' | string;
  km?: string;
  devolucaoContainer: string;
  observacoes: string;
  peso: string;
  tarifaFrete: string | null;
  pedagio: string | null;
  retiradaCtnt?: string | null;
  desovaCtnt?: string | null;
  adValorem: string;
  gris: string;
  icms: string;
  prazoDias: string;
  outrosValores?: string;
  totalEstimado: string | null;
}

export interface PropostaMargemVeiculo {
  bandaKey: string;
  rotulo?: string;
  margem: string;
}

export interface PropostaHistoricoAlteracao {
  campo: string;
  de: string;
  para: string;
}

export interface PropostaHistoricoRevisao {
  tipo: string;
  revisao: string;
  data: string;
  usuario?: string;
  resumo?: string;
  enviado?: boolean;
  dataEnvio?: string;
  alteracoes?: PropostaHistoricoAlteracao[];
}

export function rotuloNumeroProposta(numero?: string | null, revisao?: string | null) {
  const identificacao = (numero || '').trim() || '—';
  const rev = (revisao || '').trim();
  return rev ? `${identificacao} Rev. ${rev}` : identificacao;
}

export interface PropostaTabelaDistribuicaoSnapshot {
  tabelaId?: string;
  nome?: string;
  codigo?: string;
  revisaoTabela?: number;
  veiculosTarifa?: PropostaMargemVeiculo[];
  faixas?: TabelaFreteFaixa[];
  grisAdvUnificado?: boolean;
}

export const CONDICOES_FRETE_PADRAO: PropostaCondicaoComercial[] = [
  { rotulo: 'Capacidade dos veículos - Carreta', valor: 'Carreta Graneleira (Até 33ton) 26 Pallets' },
  { rotulo: 'Limite por Embarque', valor: 'R$ 2.000.000,00' },
  { rotulo: 'Custo da Escolta', valor: 'Não incluso. Se necessário, mediante negociação.' },
  { rotulo: 'Cubagem', valor: '1.000 kg por palete ou 300 kg por m³' },
  { rotulo: 'ICMS / ISS', valor: 'Não incluso nos valores acima, cobrado conforme legislação vigente' },
  { rotulo: 'Ad valorem / Griss', valor: 'Cobrado sobre o valor das notas fiscais de acordo com percentual descrito na tabela' },
  { rotulo: 'Pedágios', valor: 'Conforme Legislação' },
  { rotulo: 'Serviços de Ajudantes', valor: 'Não incluso. Se necessário, mediante negociação' },
  { rotulo: 'Devolução', valor: 'Mediante a Negociação' },
  { rotulo: 'Reentrega', valor: 'Mediante a Negociação' },
  { rotulo: 'Carga e Descarga', valor: 'Não incluso (em caso de cobrança será repassado comprovante e cobrado o reembolso)' },
  { rotulo: 'Prazo de entrega', valor: 'Em dias úteis, contados à partir do dia seguinte ao carregamento' },
  { rotulo: 'Diária', valor: 'Conforme legislação ANTT' },
  { rotulo: 'Franquia de Carga e Descarga', valor: '5 horas, acima deste período segue conforme legislação ANTT' },
  { rotulo: 'Faturamento', valor: 'Semanal' },
  { rotulo: 'Prazo de Pagamento', valor: '30 DDL' },
  { rotulo: 'Validade da Proposta', valor: '30 dias' },
  { rotulo: 'Vigência', valor: '12 meses' },
  { rotulo: 'Reajuste', valor: 'Anual com base no índice INCT' },
];

export const CONSIDERACOES_DISTRIBUICAO_PADRAO: PropostaCondicaoComercial[] = [
  { rotulo: 'Limite de embarque', valor: 'R$ 2.000.000,00' },
  { rotulo: 'Capacidades dos veículos', valor: 'Truck (14 ton) 14 pallets — Carreta graneleira / sider (até 32 ton) 24, 26, 28 pallets' },
  { rotulo: 'Carga e descarga', valor: 'Tarifas livres de cargas e descargas' },
  { rotulo: 'Franquia de carga e descarga', valor: '5 horas, acima deste período segue conforme legislação ANTT' },
  { rotulo: 'Pedágios', valor: 'Conforme tabela acima' },
  { rotulo: 'Diárias', valor: 'Conforme legislação ANTT' },
  { rotulo: 'Balsa', valor: 'Não incluído nas tarifas' },
  { rotulo: 'Escolta', valor: 'Não incluído nas tarifas' },
  { rotulo: 'Prazo de coleta', valor: '48 horas após a data do recebimento da NF-e (D+2)' },
  { rotulo: 'Prazo de entrega', valor: 'Em dias úteis, contados a partir do dia seguinte ao carregamento conforme tabela' },
  { rotulo: 'Devolução e/ou reentrega', valor: 'Conforme negociação no ato da ocorrência' },
  { rotulo: 'ICMS/ISS', valor: 'Não incluso nos valores acima, cobrado conforme legislação vigente' },
  { rotulo: '+ de 1 NF mesmo CNPJ', valor: 'Emitimos no mesmo dia 1 único CT-e; datas diferentes, mais de 1 CT-e' },
  { rotulo: 'Faturamento', valor: 'Semanal' },
  { rotulo: 'Prazo de pagamento', valor: '30 DDL' },
  { rotulo: 'Vigência', valor: '12 meses' },
];

export const OBSERVACOES_ARMAZENAGEM_PADRAO: PropostaCondicaoComercial[] = [
  { rotulo: '(1)', valor: 'Faturamento mínimo considerando 50% da capacidade máxima acordada.' },
  { rotulo: '(2)', valor: 'Cobrado pela quantidade das posições palete no pico da ocupação mensal até o limite de 1.000 posições pallets.' },
  { rotulo: '(3)', valor: 'Cobrada por tonelada movimentada. Cobrado na entrada e/ou saída dos produtos no armazém. (Capacidade diária de 100 toneladas na entrada e 150 toneladas na saída).' },
  { rotulo: '(4)', valor: 'Cobrado sobre o valor da mercadoria armazenada no pico da ocupação mensal. (Propriedade Albaugh)' },
  { rotulo: '(5)', valor: 'Cobrado sobre o valor da mercadoria armazenada no pico da ocupação mensal. (Em regime de AG)' },
  { rotulo: '(6)', valor: 'Custo para um colaborador dedicado a ser cobrado apenas quando a quantidade de clientes AG for superior a 20.' },
  { rotulo: '(7)', valor: 'Custo por tonelada movimentada em horários extraordinários.' },
  { rotulo: 'a)', valor: 'A utilização acima da capacidade máxima acordada será sob disponibilidade.' },
  { rotulo: 'b)', valor: 'Os custos de carga e descarga serão cobrados dos transportadores contratados pelo cliente: R$ 25,00/ton + ISS.' },
  { rotulo: 'c)', valor: 'Essa proposta não contempla custos para reetiquetagem e montagem de kits.' },
  { rotulo: 'd)', valor: 'As notas fiscais consideradas para separação num determinado dia serão as emitidas até as 15 horas deste dia.' },
  { rotulo: 'e)', valor: 'Taxa de inventário será tratada conforme necessidade.' },
  { rotulo: 'f)', valor: 'Faturamento mensal, com prazo de pagamento de 120 DDL.' },
  { rotulo: 'g)', valor: 'ISS por conta da contratante.' },
  { rotulo: 'h)', valor: 'O reajuste nas tarifas é aplicado anualmente através de nova negociação entre as partes.' },
];

export type FormatoTarifaArmazenagem = 'moeda' | 'percentual' | 'tonelada' | 'hora' | 'quantidade';

export const FORMATOS_TARIFA_ARMAZENAGEM: { key: FormatoTarifaArmazenagem; label: string }[] = [
  { key: 'moeda', label: 'Valor (R$)' },
  { key: 'percentual', label: 'Percentual (%)' },
  { key: 'tonelada', label: 'Por tonelada (R$/ton)' },
  { key: 'hora', label: 'Valor por hora (R$/h)' },
  { key: 'quantidade', label: 'Quantidade' },
];

export interface TabelaArmazenagemItem {
  rotulo: string;
  valor: string;
  formato: FormatoTarifaArmazenagem;
}

export interface TabelaArmazenagemHoraExtra {
  periodo: string;
  valor: string;
  formato: FormatoTarifaArmazenagem;
}

export const CODIGOS_ARMAZENAGEM = ['AG', 'FILIAL'] as const;
export type CodigoArmazenagem = (typeof CODIGOS_ARMAZENAGEM)[number];

export function normalizarCodigoArmazenagem(valor?: string | null): CodigoArmazenagem {
  const texto = (valor || '').trim().toUpperCase();
  return texto === 'FILIAL' ? 'FILIAL' : 'AG';
}

export interface TabelaArmazenagem {
  codigo: string;
  local: string;
  periodoInicio: string;
  periodoFim: string;
  unidade: string;
  itens: TabelaArmazenagemItem[];
  horaExtraTitulo: string;
  horaExtra: TabelaArmazenagemHoraExtra[];
  expediente: string;
}

export const TABELA_ARMAZENAGEM_PADRAO: TabelaArmazenagem = {
  codigo: 'AG',
  local: 'RONDONÓPOLIS-MT',
  periodoInicio: '',
  periodoFim: '',
  unidade: 'MT',
  itens: [
    { rotulo: 'FATURAMENTO MÍNIMO (1)', valor: '', formato: 'moeda' },
    { rotulo: 'VALOR POR POSIÇÃO PALLET ATÉ A CAPACIDADE MÁXIMA ACORDADA (2)', valor: '', formato: 'moeda' },
    { rotulo: 'MOVIMENTAÇÃO (R$/TON) (3)', valor: '', formato: 'tonelada' },
    { rotulo: 'SEGURO (4)', valor: '', formato: 'percentual' },
    { rotulo: 'SEGURO "AG" (5)', valor: '', formato: 'percentual' },
    { rotulo: 'COLABORADOR DEDICADO (6)', valor: '', formato: 'moeda' },
    { rotulo: 'CAPACIDADE MÁXIMA ACORDADA (POSIÇÕES PALETE)', valor: '', formato: 'quantidade' },
  ],
  horaExtraTitulo: 'Hora-extra (7)',
  horaExtra: [
    { periodo: 'De segunda a sábado', valor: '', formato: 'tonelada' },
    { periodo: 'Domingos e feriados', valor: '', formato: 'tonelada' },
  ],
  expediente: 'Expediente do CD: de seg a sex das 08:00 às 17:00h',
};

export function inferirFormatoTarifaArmazenagem(
  valor: string,
  padrao: FormatoTarifaArmazenagem = 'moeda',
): FormatoTarifaArmazenagem {
  const texto = (valor || '').toLowerCase();
  if (texto.includes('%')) return 'percentual';
  if (texto.includes('/h')) return 'hora';
  if (texto.includes('ton')) return 'tonelada';
  if (texto.includes('r$')) return 'moeda';
  return padrao;
}

export function placeholderTarifaArmazenagem(formato: FormatoTarifaArmazenagem) {
  if (formato === 'percentual') return '0,00% ou -';
  if (formato === 'tonelada') return 'R$ 0,00/ton ou -';
  if (formato === 'hora') return 'R$ 0,00/h ou -';
  if (formato === 'quantidade') return '0 ou -';
  return 'R$ 0,00 ou -';
}

export function normalizarTracoTarifaArmazenagem(valor: string) {
  const texto = (valor || '').trim();
  return texto === '-' || texto === '–' || texto === '—' ? '-' : texto;
}

export function tabelaArmazenagemProntaParaSalvar(tabela?: TabelaArmazenagem | null) {
  const dados = cloneTabelaArmazenagem(tabela);
  const itensVisiveis = dados.itens.filter((item) => item.rotulo.trim() || item.valor.trim());
  if (!itensVisiveis.length) return false;
  const itensOk = itensVisiveis.every((item) => item.rotulo.trim() && item.valor.trim());
  const horaOk = dados.horaExtra.every((item) => item.periodo.trim() && item.valor.trim());
  return itensOk && horaOk;
}

export function formatarValorTarifaArmazenagem(valor: string, formato: FormatoTarifaArmazenagem) {
  const texto = normalizarTracoTarifaArmazenagem(valor);
  if (!texto || texto === '-') return texto;
  const cleaned = texto
    .replace(/R\$\s?/gi, '')
    .replace(/%/g, '')
    .replace(/\/\s*ton(?:elada)?s?/gi, '')
    .replace(/\/\s*horas?/gi, '')
    .replace(/\/\s*h\b/gi, '')
    .trim();
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned.replace(/\s/g, '');
  const amount = Number(normalized);
  if (Number.isNaN(amount)) return texto;
  if (formato === 'percentual') {
    return `${amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
  }
  if (formato === 'quantidade') {
    return amount.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
  }
  const money = amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (formato === 'tonelada') return `R$ ${money}/ton`;
  if (formato === 'hora') return `R$ ${money}/h`;
  return `R$ ${money}`;
}

export function cloneTabelaArmazenagem(tabela?: TabelaArmazenagem | null): TabelaArmazenagem {
  const fonte = tabela && Array.isArray(tabela.itens) ? tabela : TABELA_ARMAZENAGEM_PADRAO;
  return {
    codigo: normalizarCodigoArmazenagem(fonte.codigo),
    local: TABELA_ARMAZENAGEM_PADRAO.local,
    periodoInicio: '',
    periodoFim: '',
    unidade: TABELA_ARMAZENAGEM_PADRAO.unidade,
    itens: fonte.itens.map((item) => ({
      rotulo: item.rotulo,
      valor: item.valor,
      formato: item.formato || inferirFormatoTarifaArmazenagem(item.valor, 'moeda'),
    })),
    horaExtraTitulo: typeof fonte.horaExtraTitulo === 'string'
      ? fonte.horaExtraTitulo
      : TABELA_ARMAZENAGEM_PADRAO.horaExtraTitulo,
    horaExtra: (fonte.horaExtra?.length ? fonte.horaExtra : TABELA_ARMAZENAGEM_PADRAO.horaExtra)
      .map((item) => ({
        periodo: item.periodo,
        valor: item.valor,
        formato: item.formato || inferirFormatoTarifaArmazenagem(item.valor, 'tonelada'),
      })),
    expediente: fonte.expediente ?? '',
  };
}

export function catalogoGeneralidadesPadrao(tipo: TipoGeneralidadeComercial): PropostaCondicaoComercial[] {
  if (tipo === 'distribuicao') return CONSIDERACOES_DISTRIBUICAO_PADRAO;
  if (tipo === 'armazenagem') return OBSERVACOES_ARMAZENAGEM_PADRAO;
  return CONDICOES_FRETE_PADRAO;
}

export function marcarCondicoesTipo(
  items: PropostaCondicaoComercial[],
  tipo: TipoGeneralidadeComercial,
): PropostaCondicaoComercial[] {
  return items.map((item) => ({ rotulo: item.rotulo, valor: item.valor, tipo }));
}

export function condicoesDoTipo(
  items: PropostaCondicaoComercial[],
  tipo: TipoGeneralidadeComercial,
): PropostaCondicaoComercial[] {
  return items
    .filter((item) => item.tipo === tipo)
    .map((item) => ({ rotulo: item.rotulo, valor: item.valor, tipo }));
}

export function separarCondicoesProposta(
  items: PropostaCondicaoComercial[],
  tipo: TipoGeneralidadeComercial,
  catalogo: PropostaCondicaoComercial[],
  usarNaoTipadas: boolean,
): PropostaCondicaoComercial[] {
  const tipadas = condicoesDoTipo(items, tipo);
  if (tipadas.length) return tipadas;
  const semTipo = items.filter((item) => !item.tipo);
  if (!usarNaoTipadas) return [];
  if (!catalogo.length) {
    return marcarCondicoesTipo(semTipo.length ? semTipo : items, tipo);
  }
  const rotulos = new Set(catalogo.map((item) => item.rotulo));
  const filtradas = semTipo.filter((item) => rotulos.has(item.rotulo));
  return marcarCondicoesTipo(filtradas, tipo);
}

export interface PropostaEmissor {
  nome: string;
  cargo: string;
  telefone: string;
  email: string;
}

export interface PropostaComercial {
  id: string;
  numeroIdentificacao: string;
  numero?: number | null;
  ano?: number | null;
  tipo: PropostaComercialTipo;
  status: PropostaComercialStatus;
  clienteId: string | null;
  clienteNome: string;
  clienteEmail?: string;
  titulo: string;
  subtitulo: string;
  revisao: string;
  dataProposta: string | null;
  propostaReferente: string;
  responsavel: string;
  reajuste: string;
  att: string;
  validade: string;
  /** Dia em que o prazo passa a contar. Vazio quando ainda acompanha a data da proposta. */
  validadeInicio?: string | null;
  vigencia: string;
  faturamento: string;
  localEmissao: string;
  valorEstimado: string | null;
  observacoes: string;
  incluiTransferencia: boolean;
  incluiDistribuicao: boolean;
  incluiArmazenagem: boolean;
  incluiOpPortuaria?: boolean;
  incluiSpot?: boolean;
  incluiCargaFechada?: boolean;
  margensVeiculo?: PropostaMargemVeiculo[];
  tabelaDistribuicao?: PropostaTabelaDistribuicaoSnapshot | null;
  historicoRevisoes?: PropostaHistoricoRevisao[];
  /** Frete vs tabela (margem oficial) na versão inicial — não é revisão. */
  ajustesIniciais?: PropostaHistoricoAlteracao[];
  /** Usuário que emitiu a proposta — assina o PDF. */
  emissor?: PropostaEmissor | null;
  modoEnvio?: string;
  condicoes: PropostaCondicaoComercial[];
  tabelaArmazenagem?: TabelaArmazenagem;
  linhas: PropostaFreteLinha[];
  dataCriacao?: string;
  dataAtualizacao?: string;
  dataVencimento?: string | null;
  /** Data em que o cliente aceitou/recusou (situação atual). */
  dataRespostaCliente?: string | null;
  situacao?: PropostaComercialSituacao;
  avisoReprogramacaoPendente?: boolean;
}

export interface ReprogramarValidadeResult {
  dataVencimento: string;
  aviso: { enviados: number; falhas: string[] } | null;
}

export interface PropostaSituacaoEvento {
  em: string;
  situacao: PropostaComercialSituacao;
  resumo: string;
  usuario: string;
}

export interface PropostaComercialPayload {
  tipo: PropostaComercialTipo;
  status?: PropostaComercialStatus;
  clienteId?: string | null;
  clienteNome?: string;
  titulo: string;
  subtitulo?: string;
  revisao?: string;
  dataProposta?: string | null;
  propostaReferente?: string;
  responsavel?: string;
  reajuste?: string;
  att?: string;
  validade?: string;
  dataVencimento?: string | null;
  vigencia?: string;
  faturamento?: string;
  localEmissao?: string;
  valorEstimado?: string | null;
  observacoes?: string;
  incluiTransferencia?: boolean;
  incluiDistribuicao?: boolean;
  incluiArmazenagem?: boolean;
  incluiOpPortuaria?: boolean;
  incluiSpot?: boolean;
  incluiCargaFechada?: boolean;
  margensVeiculo?: PropostaMargemVeiculo[];
  tabelaDistribuicao?: PropostaTabelaDistribuicaoSnapshot | null;
  condicoes?: PropostaCondicaoComercial[];
  tabelaArmazenagem?: TabelaArmazenagem;
  modoEnvio?: string;
  linhas?: Array<Omit<PropostaFreteLinha, 'id' | 'totalEstimado'> & { totalEstimado?: string | null }>;
  /** Versão que a tela carregou; o servidor recusa (409) se outro usuário salvou depois. */
  dataAtualizacao?: string;
}

export type PropostaComercialOrdering =
  | 'data_criacao_asc'
  | 'data_criacao_desc'
  | 'vencimento_asc'
  | 'vencimento_desc';

export interface PropostaComercialQueryParams extends ListQueryParams {
  tipo?: PropostaComercialServicoFiltro;
  status?: PropostaComercialSituacao;
  ordering?: PropostaComercialOrdering;
}

export interface PropostaComercialDashboardRecente {
  id: string;
  numeroIdentificacao: string;
  clienteNome: string;
  tipo: PropostaComercialTipo;
  status: PropostaComercialStatus;
  dataProposta: string | null;
}

export interface PropostaComercialDashboardMes {
  mes: string;
  label: string;
  criadas: number;
  aceitas: number;
  recusadas: number;
}

export interface PropostaComercialDashboard {
  total: number;
  porStatus: Record<PropostaComercialStatus, number>;
  porTipo: Record<PropostaComercialTipo, number>;
  porMes: PropostaComercialDashboardMes[];
  clientesComProposta: Array<{ id: string; nome: string }>;
  recentes: PropostaComercialDashboardRecente[];
}

export interface PropostaComercialFormDraft {
  version: number;
  updatedAt: string | null;
  hasDraft: boolean;
  abaOperacao: PropostaOperacaoAba;
  form: {
    tipo: PropostaComercialTipo;
    status: PropostaComercialStatus;
    clienteId: string;
    clienteNome: string;
    titulo: string;
    subtitulo: string;
    revisao: string;
    dataProposta: string;
    propostaReferente: string;
    responsavel: string;
    reajuste: string;
    att: string;
    validade: string;
    validadeInicio?: string;
    dataVencimento?: string;
    vigencia: string;
    faturamento: string;
    localEmissao: string;
    valorEstimado: string;
    observacoes: string;
    incluiTransferencia: boolean;
    incluiDistribuicao: boolean;
    incluiArmazenagem: boolean;
    incluiOpPortuaria?: boolean;
    incluiSpot?: boolean;
    incluiCargaFechada?: boolean;
    margensVeiculo?: PropostaMargemVeiculo[];
    condicoes: PropostaCondicaoComercial[];
    condicoesTransferencia: PropostaCondicaoComercial[];
    condicoesDistribuicao: PropostaCondicaoComercial[];
    tabelaArmazenagem: TabelaArmazenagem;
    linhas: Array<{
      origem: string;
      entrega: string;
      veiculo: string;
      veiculoKey?: string;
      modalidade?: string;
      km?: string;
      devolucaoContainer: string;
      observacoes: string;
      peso: string;
      tarifaFrete: string;
      pedagio: string;
      retiradaCtnt?: string;
      desovaCtnt?: string;
      adValorem: string;
      gris: string;
      icms: string;
      prazoDias: string;
      outrosValores?: string;
    }>;
  };
}

export type TabelaFreteStatus = 'rascunho' | 'publicada' | 'expirada' | 'arquivada';

export const TABELA_FRETE_STATUS_LABEL: Record<TabelaFreteStatus, string> = {
  rascunho: 'Rascunho',
  publicada: 'Publicada',
  expirada: 'Expirada',
  arquivada: 'Arquivada',
};

export type TabelaFreteTipo = 'transferencia' | 'distribuicao';

export const TABELA_FRETE_TIPO_LABEL: Record<TabelaFreteTipo, string> = {
  transferencia: 'Transferência',
  distribuicao: 'Distribuição',
};

export interface TabelaFretePassoKm {
  ateKm: number;
  passo: number;
}

export type TabelaFreteModoTarifa = 'incremento_primeira_faixa' | 'linear_km_ate';

export type TabelaFreteBandaCalculo =
  | 'multiplicador'
  | 'divisor'
  | 'referencia'
  | 'mult_anterior'
  | 'mult_referencia'
  | 'veiculo_antt';

export interface TabelaFreteBanda {
  key: string;
  rotulo: string;
  unidade: 'ton' | 'veiculo' | string;
  fator?: string;
  calculo?: TabelaFreteBandaCalculo;
  valor?: string;
  /** Coluna criada automaticamente para um veículo do catálogo em `veiculosTarifa`. */
  veiculoAuto?: boolean;
  /** Início da faixa, em kg. A cotação usa este número, não o rótulo. */
  pesoDe?: number | null;
  /** Fim da faixa, em kg. Vazio significa sem limite. */
  pesoAte?: number | null;
  /** False quando de/até foram digitados. True quando o sistema preencheu. */
  pesoFaixaAuto?: boolean;
}

export interface TabelaFreteVeiculoTarifa {
  bandaKey: string;
  rotulo: string;
  anttFixo: string;
  anttPorKm: string;
  margem: string;
  anttConsultaBandaKey?: string;
  /** Id do tipo de veículo no catálogo (Parâmetros comerciais). */
  veiculoId?: string;
  capacidadeKg?: number | null;
}

export interface VeiculoRotuloCliente {
  clienteId: string;
  clienteNome?: string;
  rotulo: string;
}

/** Tipo de veículo do catálogo global. `codigo` é a chave da coluna na tabela de frete. */
export interface VeiculoComercial {
  id: string;
  nome: string;
  codigo: string;
  anttFixo: string;
  anttPorKm: string;
  capacidadeKg: number | null;
  ativo: boolean;
  ordem: number;
  rotulosCliente: VeiculoRotuloCliente[];
}

export type VeiculoComercialPayload = Partial<Omit<VeiculoComercial, 'id' | 'codigo' | 'rotulosCliente'>> & {
  rotulosCliente?: Array<Pick<VeiculoRotuloCliente, 'clienteId' | 'rotulo'>>;
};

export interface TabelaFretePrazoRegra {
  ateKm: number;
  dias: number;
}

export interface TabelaFreteFaixaTarifa {
  key: string;
  rotulo: string;
  unidade: string;
  valor: string;
  antt?: string;
  margem?: string;
  pesoDe?: number | null;
  pesoAte?: number | null;
}

export interface TabelaFreteFaixa {
  kmDe: number;
  kmAte: number;
  freteMinimo: string;
  tarifas: TabelaFreteFaixaTarifa[];
  pedagioTon: string;
  grisPercent: string;
  advPercent: string;
  prazoFracionado: number;
  prazoFechado: number;
  extras?: TabelaFreteFaixaExtra[];
}

export type TabelaFreteColunaCalculo =
  | 'fixo'
  | 'percentual_nf'
  | 'percentual_frete'
  | 'por_tonelada'
  | 'por_km';

export interface TabelaFreteColunaExtra {
  key: string;
  rotulo: string;
  calculo: TabelaFreteColunaCalculo;
  valor: string;
  incluirNoTotal?: boolean;
  formato?: 'moeda' | 'percentual';
}

export interface TabelaFreteFaixaExtra {
  key: string;
  rotulo: string;
  calculo?: TabelaFreteColunaCalculo;
  valor: string;
  formato?: 'moeda' | 'percentual';
  incluirNoTotal?: boolean;
}

export interface TabelaFreteConfig {
  kmInicio: number;
  kmFim: number;
  modoTarifa?: TabelaFreteModoTarifa;
  passos: TabelaFretePassoKm[];
  tarifaBase: string;
  incrementoPorKm: string;
  tarifaFixa?: string;
  tarifaPorKm?: string;
  fatorFreteMinimo?: string;
  pedagioBase: string;
  pedagioFator: string;
  grisPercent: string;
  advPercent: string;
  grisAdvPercent?: string;
  grisAdvUnificado?: boolean;
  bandas: TabelaFreteBanda[];
  prazosFracionado: TabelaFretePrazoRegra[];
  prazosFechado: TabelaFretePrazoRegra[];
  colunasExtras?: TabelaFreteColunaExtra[];
  overrides?: Record<string, Record<string, unknown>>;
  veiculosTarifa?: TabelaFreteVeiculoTarifa[];
  anttFonte?: string;
  anttFonteData?: string;
}

export interface TabelaFrete {
  id: string;
  nome: string;
  codigo: string;
  revisao: number;
  vigenciaInicio: string | null;
  vigenciaFim: string | null;
  status: TabelaFreteStatus;
  observacoes: string;
  tipo: TabelaFreteTipo;
  clienteIds: string[];
  clientesNomes: string[];
  criadoPorNome?: string;
  atualizadoPorNome?: string;
  config?: TabelaFreteConfig;
  faixas?: TabelaFreteFaixa[];
  linhas?: TabelaFreteLinha[];
  linhasCount: number;
  dataCriacao?: string;
  dataAtualizacao?: string;
}

export interface TabelaFreteSimulacaoResult {
  km: number;
  pesoKg: number;
  modalidade: string;
  faixaKm: { de: number; ate: number };
  bandaPeso: { key: string; rotulo: string };
  tarifa: { valor: string; unidade: string };
  fretePeso: string;
  freteMinimo: string;
  freteBase: string;
  pedagio: string;
  grisAdvUnificado?: boolean;
  grisAdv?: string | null;
  gris: string;
  adv: string;
  subtotal: string;
  extras?: Array<{ key: string; rotulo: string; valor: string; incluirNoTotal?: boolean }>;
  valorPorKm: string;
  total: string;
  prazoDias: number;
  icms?: TabelaFreteSimulacaoIcms | null;
}

export interface TabelaFreteSimulacaoIcms {
  ufOrigem: string;
  ufDestino: string;
  tipo: 'interno' | 'interestadual';
  aliquotaPercent: number;
  valor: string;
  totalComIcms: string;
  incluiPedagioNaBase?: boolean;
}

export const UFS_BRASIL = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT',
  'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO',
] as const;

export type RotaDistanciaModo = 'cidade' | 'endereco';

export interface EnderecoSugestao {
  label: string;
  lat: number;
  lon: number;
  uf?: string;
}

export interface GoogleMapsConfigComercial {
  enabled: boolean;
  apiKey: string | null;
}

export interface RotaDistanciaPayload {
  modo?: RotaDistanciaModo;
  cidadeOrigem?: string;
  cidadeDestino?: string;
  ufOrigem?: string;
  ufDestino?: string;
  enderecoOrigem?: string;
  enderecoDestino?: string;
  origemLat?: number;
  origemLon?: number;
  destinoLat?: number;
  destinoLon?: number;
}

export interface RotaDistanciaResult {
  modo?: RotaDistanciaModo;
  cidadeOrigem?: string;
  cidadeDestino?: string;
  enderecoOrigem?: string;
  enderecoDestino?: string;
  km: number;
  distanciaMetros: number;
  provedor?: 'google' | 'osm';
}

export type IcmsUfAliquotas = Record<string, number>;

export interface IcmsUfRegiao {
  key: string;
  label: string;
  ufs: string[];
}

export interface IcmsUfConfig {
  ufs: string[];
  regioes: IcmsUfRegiao[];
  aliquotas: IcmsUfAliquotas;
  atualizadoEm?: string;
}

export interface ParametrosComercial {
  validades: string[];
  validadePadrao: string;
  vigencias: string[];
  vigenciaPadrao: string;
  prazosFaturamento: string[];
  faturamentoPadrao: string;
  logoPdfUrl?: string | null;
  logoEmailUrl?: string | null;
  atualizadoEm?: string;
}

export type ParametrosComercialPayload = {
  validades?: string[];
  validadePadrao?: string;
  vigencias?: string[];
  vigenciaPadrao?: string;
  prazosFaturamento?: string[];
  faturamentoPadrao?: string;
  /** Data URL da imagem, ou null/'' para remover. Omitir para manter. */
  logoPdfUrl?: string | null;
  logoEmailUrl?: string | null;
};

export interface TabelaFretePayload {
  nome: string;
  codigo?: string;
  revisao?: number;
  vigenciaInicio?: string | null;
  vigenciaFim?: string | null;
  observacoes?: string;
  tipo: TabelaFreteTipo;
  clienteIds?: string[];
  config?: Partial<TabelaFreteConfig>;
}

export interface TabelaFreteLinha {
  id: string;
  tabelaId?: string;
  ordem?: number;
  origem: string;
  entrega: string;
  veiculo: string;
  tarifaFrete: string | null;
  pedagio: string | null;
  adValorem: string;
  gris: string;
  icms: string;
  prazoDias: string;
  totalEstimado: string | null;
}

export interface TabelaFreteLinhaPayload {
  tabelaId: string;
  origem?: string;
  entrega?: string;
  veiculo?: string;
  tarifaFrete?: string | null;
  pedagio?: string | null;
  adValorem?: string;
  gris?: string;
  icms?: string;
  prazoDias?: string;
  ordem?: number;
}

export interface TabelaFreteQueryParams extends ListQueryParams {
  tipo?: TabelaFreteTipo;
  cliente?: string;
  status?: TabelaFreteStatus;
  vigente?: boolean;
}

export interface TabelaFreteRevisaoHistoricoItem {
  id: string;
  revisao: number;
  status: TabelaFreteStatus;
  dataCriacao: string;
  dataAtualizacao: string;
  usuarioNome: string | null;
  atual: boolean;
}

export interface TabelaFreteRevisaoHistorico {
  tabelaAtualId: string;
  codigo: string;
  nome: string;
  revisoes: TabelaFreteRevisaoHistoricoItem[];
}

export interface CamiloEscopo {
  ambiente: string;
  parte: string;
  rotulo: string;
}

export interface CamiloParteGrupo {
  ambiente: string;
  partes: CamiloEscopo[];
}

export interface CamiloAgente {
  id: string;
  nome: string;
  instrucao: string;
  escopos: CamiloEscopo[];
  criadoEm: string;
}

export interface CamiloAgentePayload {
  nome: string;
  instrucao: string;
  escopos: { ambiente: string; parte: string }[];
}

export interface CamiloAtaDocumento {
  titulo: string;
  relacao: string;
}

export interface CamiloAta {
  titulo: string;
  data: string;
  participantes: string[];
  resumo: string;
  registro: string[];
  assuntos: string[];
  deliberacoes: string[];
  documentos: CamiloAtaDocumento[];
  consideracoes: string[];
  aviso: string;
}

export interface CamiloConsulta {
  resposta: string;
  titulo?: string;
  contextoUsado?: number;
  contextoLimite?: number;
  fontes: Array<CamiloEscopo & { resumo: string }>;
  ata?: CamiloAta;
}

export interface CamiloChatPadrao {
  nome: string;
  instrucao?: string;
  instrucaoPadrao?: string;
  nomePadrao?: string;
}

export interface CamiloChatPadraoPayload {
  nome: string;
  instrucao: string;
}

export interface CamiloTermoSecao {
  titulo: string;
  texto: string;
}

export interface CamiloTermoPublicacao {
  declaracao: string;
  secoes: CamiloTermoSecao[];
}

export interface CamiloTermoVersao {
  versao: string;
  titulo: string;
  introducao: string;
  assinatura: string;
  declaracao: string;
  secoes: CamiloTermoSecao[];
}

export interface CamiloMeuTermo extends CamiloTermoVersao {
  aceito: boolean;
  id?: string;
  nome?: string;
  username?: string;
  aceitoEm?: string;
}

export interface CamiloTermoAceite {
  id: string;
  nome: string;
  username: string;
  versao: string;
  aceitoEm: string;
}

export interface CamiloTermoAceiteLista {
  count: number;
  results: CamiloTermoAceite[];
}

export interface ArquivoAmbiente {
  id: string;
  nome: string;
  ambiente: string;
  filial: string;
  mime: string;
  tamanho: number;
  criadoEm: string;
  criadoPor: string;
}

export interface ArquivoAmbienteLista {
  configurado: boolean;
  arquivos: ArquivoAmbiente[];
}

export type SgqSipocTipoNo = 'fornecedor' | 'entrada' | 'inicio' | 'etapa' | 'fim' | 'saida' | 'cliente' | 'base';

export interface SgqSipocNo {
  id: string;
  tipo: SgqSipocTipoNo;
  texto: string;
  x: number;
  y: number;
}

export interface SgqSipocLigacao {
  id: string;
  de: string;
  para: string;
  saida?: 'n' | 'e' | 's' | 'w';
  entrada?: 'n' | 'e' | 's' | 'w';
}

export interface SgqSipocEsquema {
  nos: SgqSipocNo[];
  ligacoes: SgqSipocLigacao[];
}

export interface SgqSipocSetor {
  id: number;
  nome: string;
  totalProcedimentos: number;
}

export interface SgqSipocProcedimento {
  id: number;
  nome: string;
  descricao: string;
  setorId: number;
  setorNome: string;
  criadoPor: string;
  criadoPorFoto: string;
  atualizadoEm: string;
  esquema?: SgqSipocEsquema;
}




