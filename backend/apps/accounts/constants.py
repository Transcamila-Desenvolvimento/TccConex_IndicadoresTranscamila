"""Ambientes e filiais ERP ativos no sistema — fonte única, não duplicar em outros arquivos."""

ADMIN_ENVIRONMENT = 'Administração/Manutenção'
LEGACY_ADMIN_ENVIRONMENT = 'Administração'

AGENTE_CAMILO_ENVIRONMENT = 'CamiloIA'
LEGACY_AGENTE_CAMILO_ENVIRONMENTS = frozenset({'Agente Camilo AI', 'Só Camilo IA'})

ACTIVE_ENVIRONMENTS = frozenset({ADMIN_ENVIRONMENT, 'Financeiro', 'Indicadores', 'Compras', 'RH', 'Faturamento', 'SGQ', 'Marketing', 'Logística', 'Frota', 'Comercial', 'Suprimentos', AGENTE_CAMILO_ENVIRONMENT})

DEPRECATED_ENVIRONMENTS = frozenset()

# Filiais operacionais às quais um usuário pode ser vinculado por ambiente
# (permissões/escopo de dados). Não confundir com listas de domínio específicas,
# como as filiais de faturamento em apps/financeiro/billing_import_service.py.
ALL_BRANCHES = ['Ibiporã (Matriz)', 'Rondonópolis', 'Paranaguá']

# Filiais liberáveis por módulo. Módulos ausentes usam ALL_BRANCHES (padrão).
# SGQ e Frota operam só nas unidades Ibiporã e Rondonópolis.
# Mantém paridade com frontend/src/constants/filiais.ts.
MODULE_BRANCHES: dict[str, list[str]] = {
    'SGQ': ['Ibiporã (Matriz)', 'Rondonópolis'],
    'Frota': ['Ibiporã (Matriz)', 'Rondonópolis'],
}


def branches_for_module(module: str) -> list[str]:
    return list(MODULE_BRANCHES.get(module, ALL_BRANCHES))


# Filiais do cadastro do quadro de funcionários. Porto Alegre entra só aqui.
# Mantém paridade com frontend/src/constants/filiais.ts (FILIAIS_QUADRO).
FILIAIS_QUADRO = ['Ibiporã (Matriz)', 'Rondonópolis', 'Paranaguá', 'Porto Alegre']

# Departamentos escolhidos no quadro de funcionários.
# Mantém paridade com frontend/src/constants/filiais.ts (DEPARTAMENTOS_QUADRO).
DEPARTAMENTOS_QUADRO = ['Administrativo', 'Logística', 'Frota', 'Gerencia', 'Motoristas']

# Indicadores/abas liberáveis individualmente no ambiente Indicadores.
# Mantém paridade com frontend/src/constants/indicadores.ts.
# Lista vazia em CustomUser.indicadores = acesso a todos os indicadores.
INDICADORES_KEYS = frozenset({
    'fluxo-caixa',
    'meta-faturamento',
    'movimentacao-rh',
    'satisfacao-clientes',
    'olho-vivo',
})

# Indicadores que aceitam recorte de filiais por usuário (CustomUser.indicador_filiais).
# As filiais são as do próprio domínio do indicador (ex.: filial da folha do RH),
# não ALL_BRANCHES.
INDICADORES_COM_FILIAL = frozenset({'movimentacao-rh'})

# Abas de menu liberáveis por ambiente (Indicadores continua em INDICADORES_KEYS).
# Lista vazia em CustomUser.abas[modulo] = todas as abas daquele ambiente.
# A aba "home" é obrigatória: quem tem o ambiente sempre acessa a home.
# Mantém paridade com frontend/src/constants/abas.ts.
HOME_ABA_KEY = 'home'

ABAS_POR_AMBIENTE = {
    'Financeiro': frozenset({
        'home',
        'calendario',
        'inclusao-relatorios',
        'saldos-bancarios',
        'ajustes-caixa',
        'caixinha',
        'faturamento',
    }),
    'Faturamento': frozenset({
        'home',
        'envio-nf-cliente',
        'cadastro-clientes',
        'controle-nds',
    }),
    'Compras': frozenset({'home'}),
    'RH': frozenset({'home', 'movimentacoes', 'quadro-funcionarios', 'documentos'}),
    'SGQ': frozenset({
        'home',
        'pesquisa-satisfacao',
        'matriz',
        'matriz-ecossistema',
        'auditorias-visao-geral',
        'auditorias',
        'auditorias-minhas-acoes',
        'auditorias-normas',
        'auditorias-tipos-resposta',
        'auditorias-categorias',
        'sipoc',
    }),
    'Marketing': frozenset({'home', 'campanhas'}),
    'Logística': frozenset({'home', 'configuracoes'}),
    'Frota': frozenset({
        'home',
        'olho-vivo',
        'tccconex-motoristas-usuarios',
        'gestao-desempenho-ocorrencias',
        'gestao-desempenho-criterios',
        'gestao-desempenho-parametros',
    }),
    'Comercial': frozenset({
        'home',
        'cadastro-clientes',
        'cadastro-tabela-frete',
        'cadastro-generalidades',
        'cadastro-icms-ufs',
        'cadastro-parametros',
        'cadastro-produtos',
        'propostas-comerciais',
        'validacao-clientes',
    }),
    'Suprimentos': frozenset({
        'home',
        'controle-estoque',
        'controle-uniformes',
        'cadastro-consumidores',
        'cadastro-medidas',
        'cadastro-fornecedores',
    }),
    AGENTE_CAMILO_ENVIRONMENT: frozenset({'home'}),
}

# Funções liberáveis por ambiente para operadores (admin sempre tem todas).
# Mantém paridade com frontend/src/constants/funcoes.ts.
FUNCOES_POR_AMBIENTE = {
    'Faturamento': frozenset({
        'criar-protocolos',
        'editar-protocolos',
        'excluir-protocolos',
        'gerenciar-clientes',
    }),
    'SGQ': frozenset({
        'criar-pesquisas',
        'editar-pesquisas',
        'excluir-pesquisas',
        'importar-pesquisas',
        'gerenciar-escopos',
        'gerenciar-auditorias',
        'reabrir-auditoria',
        'reabrir-questionario',
        'executar-auditorias',
        'gerenciar-normas',
        'gerenciar-categorias',
        'gerenciar-tipos-resposta',
    }),
    'Marketing': frozenset({
        'criar-campanhas',
        'editar-campanhas',
        'excluir-campanhas',
    }),
    'Frota': frozenset({
        'responder-olho-vivo',
        'criar-usuarios-motorista',
        'excluir-usuarios-motorista',
        'registrar-ocorrencias-desempenho',
        'excluir-ocorrencias-desempenho',
        'gerenciar-criterios-desempenho',
        'alterar-parametros-desempenho',
    }),
    'Comercial': frozenset({
        'gerenciar-clientes',
        'gerenciar-propostas',
        'gerenciar-tabela-frete',
        'gerenciar-generalidades',
        'gerenciar-icms-ufs',
        'gerenciar-parametros',
        'gerenciar-produtos',
        'validar-clientes',
        'receber-email-homologacao',
        'receber-email-proposta-expirada',
    }),
    'Suprimentos': frozenset({
        'cadastrar-uniformes',
        'editar-uniformes',
        'movimentar-uniformes',
        'entregar-uniformes',
        'devolver-uniformes',
        'exportar-uniformes',
        'ocultar-observacoes-ajustes',
    }),
}


def normalize_environment(env: str) -> str:
    if env == LEGACY_ADMIN_ENVIRONMENT:
        return ADMIN_ENVIRONMENT
    if env in LEGACY_AGENTE_CAMILO_ENVIRONMENTS:
        return AGENTE_CAMILO_ENVIRONMENT
    return env


def sanitize_environments(environments: list | None) -> list[str]:
    return [
        env
        for env in (normalize_environment(e) for e in (environments or []))
        if env in ACTIVE_ENVIRONMENTS
    ]


def sanitize_filiais(filiais: dict | None) -> dict[str, list]:
    normalized = {
        normalize_environment(module): branches
        for module, branches in (filiais or {}).items()
    }
    return {
        module: [b for b in (branches or []) if b in branches_for_module(module)]
        for module, branches in normalized.items()
        if module in ACTIVE_ENVIRONMENTS
    }


def sanitize_indicadores(indicadores: list | None) -> list[str]:
    return [key for key in (indicadores or []) if key in INDICADORES_KEYS]


def sanitize_indicador_filiais(indicador_filiais: dict | None) -> dict[str, list]:
    result: dict[str, list] = {}
    for indicador, filiais in (indicador_filiais or {}).items():
        if indicador not in INDICADORES_COM_FILIAL:
            continue
        valid = list(dict.fromkeys(str(f).strip() for f in (filiais or []) if str(f).strip()))
        if valid:
            result[indicador] = valid
    return result


def sanitize_funcoes(funcoes: dict | None) -> dict[str, list]:
    result: dict[str, list] = {}
    for module, keys in (funcoes or {}).items():
        module = normalize_environment(module)
        allowed = FUNCOES_POR_AMBIENTE.get(module)
        if not allowed:
            continue
        valid = [key for key in (keys or []) if key in allowed]
        if valid:
            result[module] = valid
    return result


def sanitize_funcao_filiais(funcao_filiais: dict | None) -> dict[str, dict]:
    """Recorte de filiais por função. Lista vazia não é gravada: significa todas."""
    result: dict[str, dict] = {}
    for module, por_funcao in (funcao_filiais or {}).items():
        module = normalize_environment(module)
        allowed_funcoes = FUNCOES_POR_AMBIENTE.get(module)
        allowed_filiais = set(branches_for_module(module))
        if not allowed_funcoes or not isinstance(por_funcao, dict):
            continue
        limpas: dict[str, list] = {}
        for funcao, filiais in por_funcao.items():
            if funcao not in allowed_funcoes:
                continue
            validas = list(dict.fromkeys(
                filial for filial in (str(item).strip() for item in (filiais or []))
                if filial in allowed_filiais
            ))
            if validas and len(validas) < len(allowed_filiais):
                limpas[funcao] = validas
        if limpas:
            result[module] = limpas
    return result


def sanitize_aba_filiais(aba_filiais: dict | None) -> dict[str, dict]:
    """Recorte de filiais por rotina. Lista vazia não é gravada: significa todas."""
    result: dict[str, dict] = {}
    for module, por_aba in (aba_filiais or {}).items():
        module = normalize_environment(module)
        allowed_abas = ABAS_POR_AMBIENTE.get(module)
        allowed_filiais = set(branches_for_module(module))
        if not allowed_abas or not isinstance(por_aba, dict):
            continue
        limpas: dict[str, list] = {}
        for aba, filiais in por_aba.items():
            if aba not in allowed_abas or aba == HOME_ABA_KEY:
                continue
            validas = list(dict.fromkeys(
                filial for filial in (str(item).strip() for item in (filiais or []))
                if filial in allowed_filiais
            ))
            if validas:
                limpas[aba] = validas
        if limpas:
            result[module] = limpas
    return result


def sanitize_abas(abas: dict | None) -> dict[str, list]:
    result: dict[str, list] = {}
    for module, keys in (abas or {}).items():
        module = normalize_environment(module)
        allowed = ABAS_POR_AMBIENTE.get(module)
        if not allowed:
            continue
        seen: set[str] = set()
        valid: list[str] = []
        for key in (keys or []):
            if key in allowed and key not in seen:
                seen.add(key)
                valid.append(key)
        if HOME_ABA_KEY in allowed and valid:
            valid = [HOME_ABA_KEY, *[key for key in valid if key != HOME_ABA_KEY]]
        if valid:
            result[module] = valid
    return result


def sanitize_permissions(permissions: list | None) -> list[str]:
    return [
        perm
        for perm in (normalize_environment(p) for p in (permissions or []))
        if perm in ACTIVE_ENVIRONMENTS
    ]
