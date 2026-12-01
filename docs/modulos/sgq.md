# SGQ

Ambiente `SGQ`, código `06`. Exige filial na sessão. Filiais usadas: Ibiporã e Rondonópolis. App Django: `sgq`. Permissão: `permission_module = 'SGQ'`.

No App Service, `SGQ_AUDITORIAS_LIBERADAS` e `SGQ_SIPOC_LIBERADO` nascem falsos. Fora do App Service o padrão em `settings.py` é verdadeiro. Com o flag falso, a rotina não entra em "todas as rotinas"; o acesso depende do cadastro da rotina no usuário. SIPOC também declara `permission_aba = 'sipoc'`.

## Telas

Fonte: `ABA_ITEMS`, `GRUPOS_DE_ROTINA` e `SGQWorkspace.tsx`.

| Grupo | Menu | Caminho |
|---|---|---|
| | Home SGQ | `/sgq` |
| | Pesquisa de satisfação | `/sgq/pesquisa-satisfacao` |
| Matriz de conhecimento | Documentos | `/sgq/matriz/documentos` |
| Matriz de conhecimento | Ecossistema SGQ | `/sgq/matriz/ecossistema` |
| Auditorias | Visão geral | `/sgq/auditorias/visao-geral` |
| Auditorias | Auditorias | `/sgq/auditorias/auditorias` |
| Auditorias | Questionário | `/sgq/auditorias/minhas-acoes` |
| Auditorias | Normas | `/sgq/auditorias/normas` |
| Auditorias | Tipos de respostas | `/sgq/auditorias/tipos-resposta` |
| Auditorias | Categorias | `/sgq/auditorias/categorias` |
| SIPOC | SIPOC | `/sgq/sipoc` |

Rotas de detalhe no mesmo workspace: `/sgq/sipoc/:procedimentoId`, `/sgq/auditorias/minhas-acoes/:auditoriaId` e `/sgq/auditorias/normas/:normaId`. `/sgq/matriz` redireciona para `documentos`. `/sgq/auditorias/auditorias/:auditoriaId` redireciona para o questionário.

O indicador Satisfação dos Clientes é outra tela, em [Indicadores](indicadores.md).

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/sgq/` | [API SGQ](../api/sgq.md) |
| Tabelas | [Modelos `sgq`](../banco-de-dados/modelos.md#sgq) |
