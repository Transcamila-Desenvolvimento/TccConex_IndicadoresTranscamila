# Faturamento

Este ambiente trata o envio de nota fiscal ao cliente, o controle de notas de débito e o cadastro de cliente usado nesses protocolos. Ele é diferente da tela Faturamento do [Financeiro](financeiro.md), que importa registros no app `financeiro`.

Ambiente `Faturamento`, código `05`. Não exige filial na sessão. App Django: `faturamento`.

Este ambiente é o de protocolos e notas de débito. A tela **Faturamento** dentro do Financeiro (`/financeiro/billing`) é outra rotina, no app `financeiro`.

## Telas

Fonte: `ABA_ITEMS`, `GRUPOS_DE_ROTINA` e `FaturamentoWorkspace.tsx`.

| Grupo | Menu | Caminho |
|---|---|---|
| | Home Faturamento | `/faturamento` |
| Envio | Envio NF Cliente | `/faturamento/protocolos` |
| Envio | Controle de NDs | `/faturamento/controle-nds` |
| Cadastros | Cadastro cliente | `/faturamento/cadastros/clientes` |

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/faturamento/` | [API Faturamento](../api/rh-compras-faturamento.md#api-faturamento) |
| Tabelas | [Modelos `faturamento`](../banco-de-dados/modelos.md#faturamento) |
