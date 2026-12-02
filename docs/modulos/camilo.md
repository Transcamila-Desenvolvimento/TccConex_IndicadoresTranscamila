# CamiloIA

O CamiloIA é o chat interno. Ao abrir o ambiente, o código mostra o termo de uso e a conversa. A configuração do agente, no código da administração, fica em [Administração](administracao.md), na rota `/admin/camilo`. Sem `GEMINI_API_KEY`, o comentário do exemplo de ambiente diz que o chat avisa que o modelo não está configurado.

Ambiente `CamiloIA`, código `11`. Não exige filial na sessão. Nomes antigos aceitos na normalização: `Agente Camilo AI` e `Só Camilo IA`. App Django: `camilo`. A tela monta `CamiloTermoUso` e o chat.

## Telas

Fonte: `ABA_ITEMS` e `AgenteCamiloWorkspace.tsx`.

| Menu | Caminho |
|---|---|
| Chat | `/agente-camilo` |

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/camilo/` | [API Camilo](../api/comercial-frota-demais.md#api-plataforma) |
| Tabelas | [Modelos `camilo`](../banco-de-dados/modelos.md#camilo) |
