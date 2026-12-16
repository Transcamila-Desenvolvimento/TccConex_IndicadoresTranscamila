# Marketing

Ambiente de Marketing da Transcamila. O antigo Calendário Transcamila (campanhas) foi retirado da interface; a rotina ativa para desenvolvimento é o Calendário editorial.

Ambiente `Marketing`, código `07`. Não exige filial na sessão. App Django: `marketing`.

## Telas

Fonte: `ABA_ITEMS` e `MarketingWorkspace.tsx`.

| Menu | Caminho |
|---|---|
| Home Marketing | `/marketing` |
| Calendário editorial | `/marketing/calendario-editorial` — placeholder vazio (em construção). A rota antiga `/marketing/campanhas` redireciona para cá |

## API e dados

As rotas `/api/marketing/campanhas/` e Drive do app `marketing` permanecem no backend (legado), mas não há tela ativa consumindo o calendário antigo.

| Assunto | Página |
|---|---|
| Rotas `/api/marketing/` | [API Marketing](../api/comercial-frota-demais.md#api-marketing) |
| Tabelas | [Modelos `marketing`](../banco-de-dados/modelos.md#marketing) |
