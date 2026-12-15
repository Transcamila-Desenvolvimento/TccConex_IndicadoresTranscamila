# Compras e Suprimentos

Estoque e uniforme ficam no ambiente Suprimentos: controle de papelaria, controle de uniformes e cadastros de consumidores, medidas e fornecedores. O ambiente Compras permanece no seletor, com a home. Os caminhos antigos de estoque dentro de Compras redirecionam para Suprimentos. Os dois usam o app Django `compras`. Não existe app `suprimentos`.

São dois ambientes e um app Django.

| Ambiente | Código | App | Permissão lida nas views de estoque e uniforme |
|---|---|---|---|
| Compras | `03` | `compras` | O ambiente existe. O catálogo de abas só tem a home |
| Suprimentos | `12` | `compras` | `permission_module = 'Suprimentos'` |

Não existe app Django `suprimentos`. Nenhum dos dois exige filial na sessão.

## Telas de Compras

Fonte: `ABA_ITEMS` e `ComprasWorkspace.tsx`.

| Menu | Caminho |
|---|---|
| Home Compras | `/compras` |

Os caminhos antigos de estoque e cadastro redirecionam para Suprimentos: `/compras/controle-estoque`, `/compras/controle-uniformes`, `/compras/cadastros/consumidores`, `/compras/cadastros/medidas` e `/compras/cadastros/fornecedores`.

## Telas de Suprimentos

Fonte: `ABA_ITEMS`, grupos em `GRUPOS_DE_ROTINA`, e `SuprimentosWorkspace.tsx`.

| Grupo | Menu | Caminho |
|---|---|---|
| | Home Suprimentos | `/suprimentos` |
| Estoques | Controle papelaria | `/suprimentos/controle-estoque` — layout compacto alinhado ao ERP (cabeçalho, abas, filtros, tabela e badges de status) |
| Estoques | Controle Uniformes | `/suprimentos/controle-uniformes` |
| Cadastros | Cadastro consumidores | `/suprimentos/cadastros/consumidores` |
| Cadastros | Cadastro de medidas | `/suprimentos/cadastros/medidas` |
| Cadastros | Cadastro fornecedores | `/suprimentos/cadastros/fornecedores` |

`/consulta-ca` é rota autenticada fora do menu do ambiente. A API é `/api/caepi/` (`ConsultaCaepiView`, app `compras`).

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/compras/` e `/api/caepi/` | [API Compras e Suprimentos](../api/rh-compras-faturamento.md#api-compras) |
| Tabelas | [Modelos `compras`](../banco-de-dados/modelos.md#compras) |
