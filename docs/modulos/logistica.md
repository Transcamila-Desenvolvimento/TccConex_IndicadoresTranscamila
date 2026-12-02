# Logística

A Logística, no código atual, tem a home e as configurações gerais. Nessas configurações entra a meta mensal de faturamento. O [Indicadores](indicadores.md) lê essa meta e o realizado; a gravação da meta fica aqui.

Ambiente `Logística`, código `08`. Não exige filial na sessão. App Django: `logistica`. As views lidas usam `permission_module = 'Logística'`. `MetaFaturamentoConfigView` declara `permission_requires_filial = False`.

O app não tem `models.Model` neste levantamento. A meta mensal gravada por este módulo está documentada na API e no model citado por ela.

## Telas

Fonte: `ABA_ITEMS` e `LogisticaWorkspace.tsx`.

| Menu | Caminho |
|---|---|
| Home Logística | `/logistica` |
| Configurações gerais | `/logistica/configuracoes` |

## API e dados

A leitura da meta no painel de indicadores é `GET /api/indicadores/logistica/meta-faturamento/`. A gravação é `PUT /api/logistica/metas-faturamento/`.

| Assunto | Página |
|---|---|
| Rotas `/api/logistica/` | [API Logística](../api/comercial-frota-demais.md#api-logistica) |
| Indicador | [Indicadores](indicadores.md) |
