# TCCConex

Documentação técnica e funcional do ERP TCCConex, lida no código da `main` (`a429b12`) e nas configurações versionadas.

O que está escrito aqui foi conferido em `backend/`, `frontend/`, `.github/workflows/` e `scripts/`. Quando um comportamento não pôde ser confirmado, a página diz **não identificado** ou **pendente de confirmação**. Em divergência, prevalece o código.

## Por onde começar

| Quero… | Abra |
|---|---|
| Achar um módulo, as telas e o caminho da API | [Mapa do sistema](modulos/mapa.md) |
| Entender login, filial e permissão | [Permissões e filiais](regras-de-negocio/permissoes-e-filiais.md) |
| Ver a rota HTTP de um recurso | [Referência de API](api/convencoes.md) |
| Ver tabelas e colunas | [Modelos e tabelas](banco-de-dados/modelos.md) |
| Subir o sistema neste computador | [Ambiente local](desenvolvimento/ambiente-local.md) |
| Entender a publicação na Azure | [Publicação na Azure](infraestrutura/publicacao-azure.md) |

Cada página em **Módulos** junta o ambiente, as telas do menu, a permissão e os links da API e do banco. O detalhe de cada rota HTTP continua na referência de API.

## Onde esta documentação vive

A fonte é a pasta `docs/` neste repositório. Ela compila com MkDocs Material (`mkdocs build` na raiz). Não há site público desta central. Publicar fora do Git depende de autorização explícita.

Atualizar só a documentação não muda a funcionalidade. O workflow de deploy da aplicação ainda dispara em todo push na `main`, inclusive quando o commit mexe apenas em `docs/`. Separar esse gatilho altera a publicação existente e fica pendente de autorização.
