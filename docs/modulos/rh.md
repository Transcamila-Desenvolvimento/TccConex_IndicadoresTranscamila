# RH

Ambiente `RH`, código `04`. Não exige filial na sessão. App Django: `rh`. Views lidas usam `permission_module = 'RH'`.

## Telas

Fonte: `ABA_ITEMS` e `RHWorkspace.tsx`.

| Menu | Caminho |
|---|---|
| Home RH | `/rh` |
| Movimentações | `/rh/movimentacoes` |
| Quadro de Funcionários | `/rh/quadro-funcionarios` |
| Matriz | `/rh/documentos` |

O quadro inclui a filial Porto Alegre em `FILIAIS_QUADRO`, além de Ibiporã, Rondonópolis e Paranaguá.

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/rh/` | [API RH](../api/rh-compras-faturamento.md#api-rh) |
| Tabelas | [Modelos `rh`](../banco-de-dados/modelos.md#rh) |

O indicador Movimentação de RH é outra tela, em [Indicadores](indicadores.md).
