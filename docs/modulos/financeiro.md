# Financeiro

O Financeiro opera o caixa e os relatórios importados. As telas cobrem calendário, inclusão de relatórios de contas a pagar, a receber e aging, saldos bancários, ajustes de caixa, faturamento importado e a caixinha. A leitura consolidada do fluxo de caixa fica no ambiente [Indicadores](indicadores.md). A tela **Faturamento** daqui (`/financeiro/billing`) não é o ambiente Faturamento.

Ambiente `Financeiro`, código `02`. Não exige filial na sessão. App Django: `financeiro`. Permissão das views de negócio: `permission_module = 'Financeiro'`.

## Telas

Fonte: `ABA_ITEMS` e `FinanceiroWorkspace.tsx`. O menu agrupa parte delas sob **Fluxo de caixa** em `DashboardLayout.tsx`.

| Menu | Caminho |
|---|---|
| Home Financeiro | `/financeiro/home` |
| Calendário | `/financeiro/calendar` |
| Inclusão de Relatórios | `/financeiro/reports` |
| Saldos Bancários | `/financeiro/balances` |
| Ajustes de caixa | `/financeiro/adjustments` |
| Faturamento | `/financeiro/billing` |
| Caixinha | `/financeiro/caixinha` |

A rota `/relatorios` existe em `AppRoutes.tsx` e renderiza `RelatoriosWorkspace`. Os três modelos dessa tela estão na constante `REPORT_TEMPLATES` do próprio componente. O item de menu Inclusão de Relatórios aponta para `/financeiro/reports`, não para `/relatorios`.

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/financeiro/` | [API Financeiro](../api/financeiro.md) |
| Tabelas | [Modelos `financeiro`](../banco-de-dados/modelos.md#financeiro) |

Indicadores de fluxo de caixa ficam no ambiente [Indicadores](indicadores.md), com `POST /api/indicadores/fluxo-caixa/enviar-gerencial/` ainda exigindo o módulo Financeiro.
