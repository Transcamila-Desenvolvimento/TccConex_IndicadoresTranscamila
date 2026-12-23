# SGQ

O SGQ guarda a qualidade por filial. As telas cobrem pesquisa de satisfação, a matriz de conhecimento (documentos e ecossistema), as auditorias (visão geral, auditorias, questionário, normas, tipos de resposta e categorias) e o SIPOC. A pessoa escolhe Ibiporã ou Rondonópolis ao entrar. O indicador de satisfação só lê o que esta área registra.

Ambiente `SGQ`, código `06`. Exige filial na sessão. Filiais usadas: Ibiporã e Rondonópolis. App Django: `sgq`. Permissão: `permission_module = 'SGQ'`.

No App Service, `SGQ_AUDITORIAS_LIBERADAS` e `SGQ_SIPOC_LIBERADO` nascem falsos. Fora do App Service o padrão em `settings.py` é verdadeiro. Com o flag falso, a rotina não entra em "todas as rotinas"; o acesso depende do cadastro da rotina no usuário. SIPOC também declara `permission_aba = 'sipoc'`.

## Telas

Fonte: `ABA_ITEMS`, `GRUPOS_DE_ROTINA` e `SGQWorkspace.tsx`.

| Grupo | Menu | Caminho |
|---|---|---|
| | Home SGQ | `/sgq` |
| | Pesquisa de satisfação | `/sgq/pesquisa-satisfacao` |

Na pesquisa de satisfação, quem tem a função `iris-ocr-aprovar` vê no botão Ações a quantidade de lotes IRIS OCR pendentes da filial. Essa quantidade é consultada de novo a cada 20 segundos com a aba visível, e também ao voltar o foco para a janela. Com a aba em segundo plano a consulta periódica para. O item IRIS OCR abre os lotes pendentes. Só o indexador do lote aprova ou descarta. A aprovação grava as pesquisas selecionadas em `PesquisaSatisfacao`.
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

O relatório analítico (`sgqAuditoriaAnaliticoPdf.ts`) inclui o planejamento da auditoria, no formato data, horário e atividade, e traz uma tabela de resultado por classificação: Requisitos, Não aplicável, Sim, Não, % de conformidade e Meta de reavaliação. A ordem das linhas conhecidas é Mandatória, Industrial e Desejável. Não aplicável fica fora do percentual. O percentual do relatório trunca em uma casa decimal e só aparece como 100% ou 0% quando o valor é exatamente esse. A mesma regra vale para a legenda e para os rótulos do gráfico. O resultado da norma, usado na aprovação, também trunca o percentual, sem arredondar para cima. A meta da primeira avaliação não entra nessa tabela. No final, o mesmo relatório lista as não conformidades, com código, texto, classificação, resposta e evidência, no mesmo formato do relatório detalhado.

O indicador Satisfação dos Clientes é outra tela, em [Indicadores](indicadores.md).

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/sgq/` | [API SGQ](../api/sgq.md) |
| Tabelas | [Modelos `sgq`](../banco-de-dados/modelos.md#sgq) |
