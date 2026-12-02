# Auditoria e avisos

Auditoria, arquivos e avisos servem o restante do ERP. A auditoria registra ações. O filesystem lista e grava arquivos em `/api/fs/`. As notificações aparecem no aviso `/notificacao/:id` e no Web Push. Nenhum dos três é um ambiente do seletor: a pessoa já está autenticada quando os usa.

| App | Prefixo | Onde aparece |
|---|---|---|
| `audit` | `/api/audit/` | Log de ações |
| `filesystem` | `/api/fs/` | Listar e gravar arquivos |
| `notificacoes` | `/api/notificacoes/` | Aviso em `/notificacao/:id` e Web Push |

`filesystem` e `logistica` não têm `models.Model` neste levantamento. O log de auditoria tem.

## API e dados

| Assunto | Página |
|---|---|
| Rotas de audit, arquivos, notificações e Camilo | [API dessas áreas](../api/comercial-frota-demais.md#api-plataforma) |
| Log | [Modelos `audit`](../banco-de-dados/modelos.md#audit) |
| Avisos | [Modelos `notificacoes`](../banco-de-dados/modelos.md#notificacoes) |
