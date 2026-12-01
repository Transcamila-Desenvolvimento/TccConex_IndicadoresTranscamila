# CamiloIA

Ambiente `CamiloIA`, código `11`. Não exige filial na sessão. Nomes antigos aceitos na normalização: `Agente Camilo AI` e `Só Camilo IA`. App Django: `camilo`.

A tela do ambiente monta `CamiloTermoUso` e o chat. O painel administrativo do Camilo é outra rota, em [Administração](administracao.md) (`/admin/camilo`).

## Telas

Fonte: `ABA_ITEMS` e `AgenteCamiloWorkspace.tsx`.

| Menu | Caminho |
|---|---|
| Chat | `/agente-camilo` |

## API e dados

Sem `GEMINI_API_KEY`, o comentário do exemplo de ambiente diz que o chat avisa que o modelo não está configurado.

| Assunto | Página |
|---|---|
| Rotas `/api/camilo/` | [API Camilo](../api/comercial-frota-demais.md#api-plataforma) |
| Tabelas | [Modelos `camilo`](../banco-de-dados/modelos.md#camilo) |
