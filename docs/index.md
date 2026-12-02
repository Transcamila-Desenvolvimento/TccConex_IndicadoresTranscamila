# TCCConex

Central de documentação do ERP interno da Transcamila. Ela explica como o sistema está organizado, o que cada ambiente faz, quais telas existem e onde estão a API, as tabelas e a publicação.

Comece por [Como funciona](como-funciona.md). Depois abra o [Mapa do sistema](modulos/mapa.md) e entre no módulo que precisa entender.

## O que esta central responde

| Pergunta | Onde está a resposta |
|---|---|
| Como a pessoa entra e o que cada área faz? | [Como funciona](como-funciona.md) |
| Qual tela existe em cada ambiente? | [Mapa do sistema](modulos/mapa.md) |
| Quem pode abrir um ambiente ou uma filial? | [Permissões e filiais](regras-de-negocio/permissoes-e-filiais.md) |
| Qual o caminho HTTP de um recurso? | [Referência de API](api/convencoes.md) |
| Quais colunas a tabela tem? | [Modelos e tabelas](banco-de-dados/modelos.md) |
| Como subir o sistema neste computador? | [Ambiente local](desenvolvimento/ambiente-local.md) |
| O que acontece no deploy da Azure? | [Publicação na Azure](infraestrutura/publicacao-azure.md) |

## De onde vem o texto

O que está escrito foi conferido em `backend/`, `frontend/`, `.github/workflows/` e `scripts/`. Quando um comportamento não pôde ser confirmado, a página diz **não identificado** ou **pendente de confirmação**. Em divergência, prevalece o código.

A fonte é a pasta `docs/` deste repositório. Ela compila com MkDocs Material. Não há site público desta central. O deploy do ERP, no push da `main`, republica a aplicação e não coloca esta documentação no App Service.
