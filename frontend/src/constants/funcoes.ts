import type { User } from '../types/domain';

/**
 * Funções extras liberáveis por ambiente para operadores (admin sempre tem todas).
 * Mantém paridade com backend/apps/accounts/constants.py (FUNCOES_POR_AMBIENTE).
 */
export const FUNCAO_ITEMS = [
  {
    module: 'Faturamento',
    aba: 'envio-nf-cliente',
    key: 'criar-protocolos',
    label: 'Criar protocolos',
    description: 'Permite registrar novos protocolos de envio de NF.',
  },
  {
    module: 'Faturamento',
    aba: 'envio-nf-cliente',
    key: 'editar-protocolos',
    label: 'Editar protocolos',
    description: 'Permite alterar protocolos já registrados.',
  },
  {
    module: 'Faturamento',
    aba: 'envio-nf-cliente',
    key: 'excluir-protocolos',
    label: 'Excluir protocolos',
    description: 'Permite excluir protocolos de envio de NF (individual e em lote).',
  },
  {
    module: 'Faturamento',
    aba: 'cadastro-clientes',
    key: 'gerenciar-clientes',
    label: 'Cadastrar e editar',
    description: 'Permite cadastrar, editar e excluir clientes de protocolo e suas filiais.',
  },
  {
    module: 'SGQ',
    aba: 'pesquisa-satisfacao',
    key: 'criar-pesquisas',
    label: 'Criar',
    description: 'Permite registrar novas pesquisas de satisfação (formulário e inclusão em tabela).',
  },
  {
    module: 'SGQ',
    aba: 'pesquisa-satisfacao',
    key: 'editar-pesquisas',
    label: 'Editar',
    description: 'Permite alterar pesquisas de satisfação já registradas.',
  },
  {
    module: 'SGQ',
    aba: 'pesquisa-satisfacao',
    key: 'excluir-pesquisas',
    label: 'Excluir',
    description: 'Permite excluir pesquisas de satisfação.',
  },
  {
    module: 'SGQ',
    aba: 'pesquisa-satisfacao',
    key: 'importar-pesquisas',
    label: 'Importar planilha',
    description: 'Permite importar pesquisas de satisfação a partir de planilha Excel.',
  },
  {
    module: 'SGQ',
    aba: 'pesquisa-satisfacao',
    key: 'gerenciar-escopos',
    label: 'Gerenciar escopos',
    description: 'Permite cadastrar, editar, ocultar e excluir escopos e opções da análise nas pesquisas de satisfação.',
  },
  {
    module: 'SGQ',
    aba: 'pesquisa-satisfacao',
    key: 'iris-ocr-acesso',
    label: 'Permitir acesso',
    description: 'Permite entrar no IRIS OCR e fazer a leitura pelo scanner.',
    group: 'IRIS OCR',
  },
  {
    module: 'SGQ',
    aba: 'pesquisa-satisfacao',
    key: 'iris-ocr-aprovar',
    label: 'Aprovar Lotes',
    description: 'Permite abrir os lotes pendentes do IRIS OCR. Somente o indexador aprova ou descarta o próprio lote.',
    group: 'IRIS OCR',
  },
  {
    module: 'SGQ',
    aba: 'auditorias',
    key: 'gerenciar-auditorias',
    label: 'Cadastrar e editar',
    description: 'Permite criar, editar e excluir auditorias. Uma auditoria concluída fica somente para consulta.',
  },
  {
    module: 'SGQ',
    aba: 'auditorias',
    key: 'reabrir-auditoria',
    label: 'Reabrir auditoria',
    description: 'Permite devolver uma auditoria concluída para em execução. O questionário continua fechado.',
    optIn: true,
  },
  {
    module: 'SGQ',
    aba: 'auditorias-minhas-acoes',
    key: 'executar-auditorias',
    label: 'Responder',
    description: 'Permite responder o questionário da norma nas auditorias, com observações, anexos e pontos fortes/fracos.',
  },
  {
    module: 'SGQ',
    aba: 'auditorias-minhas-acoes',
    key: 'reabrir-questionario',
    label: 'Reabrir questionário',
    description: 'Permite reabrir o questionário concluído. Se a auditoria estiver concluída, ela volta para em execução e pode ser editada de novo.',
    optIn: true,
  },
  {
    module: 'SGQ',
    aba: 'auditorias-normas',
    key: 'gerenciar-normas',
    label: 'Cadastrar e editar',
    description: 'Permite criar, editar e excluir normas das auditorias.',
  },
  {
    module: 'SGQ',
    aba: 'auditorias-categorias',
    key: 'gerenciar-categorias',
    label: 'Cadastrar e editar',
    description: 'Permite criar, editar, inativar e excluir categorias das auditorias.',
  },
  {
    module: 'SGQ',
    aba: 'auditorias-tipos-resposta',
    key: 'gerenciar-tipos-resposta',
    label: 'Cadastrar e editar',
    description: 'Permite criar, editar e excluir tipos de resposta das auditorias.',
  },
  {
    module: 'Frota',
    aba: 'olho-vivo',
    key: 'responder-olho-vivo',
    label: 'Responder',
    description: 'Permite registrar a recorrência de cada mês do Olho vivo na estrada.',
  },
  {
    module: 'Frota',
    aba: 'tccconex-motoristas-usuarios',
    key: 'criar-usuarios-motorista',
    label: 'Criar e redefinir senha',
    description: 'Permite criar o acesso do motorista ao aplicativo e redefinir a senha.',
  },
  {
    module: 'Frota',
    aba: 'tccconex-motoristas-usuarios',
    key: 'excluir-usuarios-motorista',
    label: 'Excluir usuários',
    description: 'Permite excluir o acesso do motorista ao aplicativo. O colaborador permanece no quadro.',
  },
  {
    module: 'Frota',
    aba: 'gestao-desempenho-ocorrencias',
    key: 'registrar-ocorrencias-desempenho',
    label: 'Registrar',
    description: 'Permite lançar ocorrências de pontuação dos motoristas.',
  },
  {
    module: 'Frota',
    aba: 'gestao-desempenho-ocorrencias',
    key: 'excluir-ocorrencias-desempenho',
    label: 'Excluir',
    description: 'Permite excluir uma ocorrência lançada no mês.',
  },
  {
    module: 'Frota',
    aba: 'gestao-desempenho-criterios',
    key: 'gerenciar-criterios-desempenho',
    label: 'Cadastrar e editar',
    description: 'Permite criar, editar e excluir grupos e critérios da bonificação.',
  },
  {
    module: 'Frota',
    aba: 'gestao-desempenho-parametros',
    key: 'alterar-parametros-desempenho',
    label: 'Alterar',
    description: 'Permite alterar a nota inicial, o valor do bônus e as faixas.',
  },
  {
    module: 'Suprimentos',
    aba: 'controle-uniformes',
    key: 'cadastrar-uniformes',
    label: 'Cadastrar itens',
    description: 'Permite cadastrar itens e novos tamanhos no controle de uniformes.',
  },
  {
    module: 'Suprimentos',
    aba: 'controle-uniformes',
    key: 'editar-uniformes',
    label: 'Editar itens',
    description: 'Permite alterar o cadastro de um tamanho e excluir o que nunca teve movimentação.',
  },
  {
    module: 'Suprimentos',
    aba: 'controle-uniformes',
    key: 'movimentar-uniformes',
    label: 'Movimentar estoque',
    description: 'Permite registrar entrada, ajuste e descarte de peças.',
  },
  {
    module: 'Suprimentos',
    aba: 'controle-uniformes',
    key: 'entregar-uniformes',
    label: 'Entregar',
    description: 'Permite registrar a entrega de uniformes a colaboradores.',
  },
  {
    module: 'Suprimentos',
    aba: 'controle-uniformes',
    key: 'devolver-uniformes',
    label: 'Receber devolução',
    description: 'Permite registrar devolução parcial ou total dos uniformes.',
  },
  {
    module: 'Suprimentos',
    aba: 'controle-uniformes',
    key: 'exportar-uniformes',
    label: 'Exportar estoque',
    description: 'Permite baixar a planilha de estoque e das peças com colaboradores.',
  },
  {
    module: 'Suprimentos',
    aba: 'controle-uniformes',
    key: 'ocultar-observacoes-ajustes',
    label: 'Ocultar observações e ajustes',
    description: 'Esconde a coluna Observação e os eventos de ajuste no histórico de uniformes.',
    optIn: true,
  },
  {
    module: 'Comercial',
    aba: 'cadastro-clientes',
    key: 'gerenciar-clientes',
    label: 'Cadastrar e editar',
    description: 'Permite cadastrar, editar e excluir clientes do ambiente Comercial.',
  },
  {
    module: 'Comercial',
    aba: 'propostas-comerciais',
    key: 'gerenciar-propostas',
    label: 'Cadastrar e editar',
    description: 'Permite cadastrar, editar e excluir propostas de frete e armazenagem.',
  },
  {
    module: 'Comercial',
    aba: 'cadastro-tabela-frete',
    key: 'gerenciar-tabela-frete',
    label: 'Cadastrar e editar',
    description: 'Permite cadastrar, editar e excluir linhas da tabela de frete.',
  },
  {
    module: 'Comercial',
    aba: 'cadastro-generalidades',
    key: 'gerenciar-generalidades',
    label: 'Cadastrar e editar',
    description: 'Permite cadastrar generalidades por cliente e tipo de serviço (transferência, distribuição ou armazenagem).',
  },
  {
    module: 'Comercial',
    aba: 'cadastro-icms-ufs',
    key: 'gerenciar-icms-ufs',
    label: 'Cadastrar e editar',
    description: 'Permite configurar a matriz de alíquotas ICMS por UF de origem e destino.',
  },
  {
    module: 'Comercial',
    aba: 'cadastro-parametros',
    key: 'gerenciar-parametros',
    label: 'Cadastrar e editar',
    description: 'Permite configurar logos da proposta, validades, vigências e prazos de faturamento.',
  },
  {
    module: 'Comercial',
    aba: 'cadastro-produtos',
    key: 'gerenciar-produtos',
    label: 'Cadastrar e editar',
    description: 'Permite cadastrar produtos, classificar ONU/FISPQ e vincular a um cliente.',
  },
  {
    module: 'Comercial',
    aba: 'validacao-clientes',
    key: 'validar-clientes',
    label: 'Homologar produtos',
    description: 'Permite aprovar ou reprovar a homologação de produtos dos clientes.',
  },
  {
    module: 'Comercial',
    aba: 'propostas-comerciais',
    key: 'receber-email-proposta-expirada',
    label: 'Receber e-mail de proposta expirada',
    description: 'Recebe o aviso diário das propostas comerciais com validade vencida.',
    optIn: true,
  },
  {
    module: 'Comercial',
    aba: 'validacao-clientes',
    key: 'receber-email-homologacao',
    label: 'Receber e-mail de pendência',
    description: 'Envia e-mail quando um cliente entra em pendente de homologação de produtos.',
    optIn: true,
  },
] as const;

export type FuncaoKey = (typeof FUNCAO_ITEMS)[number]['key'];
export type FuncaoItem = (typeof FUNCAO_ITEMS)[number];

export function isFuncaoOptIn(item: FuncaoItem): boolean {
  return 'optIn' in item && item.optIn === true;
}

export function funcoesDoModulo(module: string) {
  return FUNCAO_ITEMS.filter((item) => item.module === module);
}

export function funcoesDaAba(module: string, aba: string) {
  return FUNCAO_ITEMS.filter((item) => item.module === module && item.aba === aba);
}

export function grupoDaFuncao(item: FuncaoItem): string {
  return 'group' in item ? item.group : '';
}

export function userHasFuncao(user: User | null, module: string, key: FuncaoKey): boolean {
  if (user?.roleId === '1') return true;
  return (user?.funcoes?.[module] ?? []).includes(key);
}

/** Restrição explícita: vale para administrador e operador quando a caixa está marcada. */
export function userOcultaObservacoesAjustesUniformes(user: User | null): boolean {
  return (user?.funcoes?.Suprimentos ?? []).includes('ocultar-observacoes-ajustes');
}
