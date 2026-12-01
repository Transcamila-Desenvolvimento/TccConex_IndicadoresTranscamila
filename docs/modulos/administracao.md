# Administração

Ambiente `Administração/Manutenção`, código `00`. Não exige filial na sessão. Nome antigo aceito na normalização: `Administração`.

App Django: `accounts`. Painel do Camilo neste ambiente usa o app `camilo`.

## Telas

Fonte: `frontend/src/workspaces/Admin/AdminRouter.tsx`.

| Caminho | Tela |
|---|---|
| `/admin` | Home da administração |
| `/admin/usuarios` | Usuários |
| `/admin/camilo` | Painel Camilo da administração |

Caminho desconhecido em `/admin/*` volta para `/admin`.

Fora desse router, a sessão tem `/login`, `/change-password`, `/auth/google/callback`, `/select-environment` e `/notificacao/:id`. Essas rotas estão em [Rotas da interface](../frontend/estrutura-e-rotas.md).

## Acesso e dados

Papéis, estado da conta e o que o administrador grava no usuário: [Usuários e perfis](../introducao/usuarios-e-perfis.md).

| Assunto | Página |
|---|---|
| Login, perfil e usuários | [API de autenticação](../api/autenticacao.md) |
| Tabelas de conta | [Modelos `accounts`](../banco-de-dados/modelos.md#accounts) |
| Permissão de módulo e filial | [Permissões e filiais](../regras-de-negocio/permissoes-e-filiais.md) |
