# Como funciona

Esta página explica o ERP e esta central em linguagem direta. Os caminhos de tela, as rotas HTTP e as colunas continuam nas páginas de módulo, de API e de banco.

## O que é o TCCConex

O TCCConex é o ERP interno da Transcamila. A pessoa entra com usuário e senha, escolhe uma área de trabalho e usa as telas daquela área. Cada área se chama **ambiente**.

A interface é React. Os dados passam pela API Django do projeto `prothon`. Em produção os dois rodam no mesmo Azure App Service, `tccconex-erp`. O navegador pede a tela; o Django responde a API em `/api/` e entrega o build do React nas demais rotas.

## Como uma pessoa entra

1. Em `/login`, envia `username` e `password`. A API cria uma `AuthSession`, devolve um token JWT (com `jti`) e os dados do usuário. Web e app podem ficar logados juntos. Sair chama `POST /api/auth/logout/` e invalida **todas** as sessões desse usuário no servidor.
2. Conta com `status` diferente de `ativo` não entra. Se `mustChangePassword` estiver ligado, a próxima tela é `/change-password`.
3. Em `/select-environment` a pessoa escolhe o ambiente. SGQ e Frota também pedem filial. Os outros ambientes da lista atual abrem sem filial na sessão.
4. O menu mostra as rotinas liberadas para aquele usuário. Lista vazia de abas no módulo significa todas as abas daquele ambiente. A home do ambiente permanece visível. Administrador (`role_id` `1`) vê o catálogo do módulo.

O operador só abre ambiente que esteja em `environments`. Administração/Manutenção exige administrador. O detalhe de papéis, abas e filiais está em [Usuários e perfis](introducao/usuarios-e-perfis.md) e [Permissões e filiais](regras-de-negocio/permissoes-e-filiais.md).

## O que cada ambiente cobre

O [mapa](modulos/mapa.md) lista os treze ambientes. Em resumo, o código organiza o trabalho assim:

| Ambiente | O que as telas e a API implementam |
|---|---|
| Administração | Usuários, acessos e o painel administrativo do Camilo |
| Financeiro | Relatórios de pagar, receber e aging, calendário, saldos, ajustes de caixa, faturamento importado e caixinha |
| Indicadores | Painéis de leitura: fluxo de caixa, meta de faturamento, movimentação de RH, satisfação e olho vivo |
| Compras | Home. As rotinas de estoque foram para Suprimentos |
| Suprimentos | Papelaria, uniformes e cadastros de consumidores, medidas e fornecedores |
| RH | Movimentações, quadro de funcionários e matriz de documentos |
| Faturamento | Envio de NF ao cliente, notas de débito e cadastro de cliente desse ambiente |
| SGQ | Pesquisa de satisfação, lotes IRIS OCR, documentos, auditorias e SIPOC, por filial |
| Marketing | Home e Calendário editorial (em construção) |
| Logística | Configurações gerais, entre elas a meta mensal de faturamento |
| Frota | Olho vivo, desempenho e usuários motoristas, por filial |
| Comercial | Clientes, frete, propostas e validação de clientes |
| CamiloIA | Chat do agente, com termo de uso |

Auditoria, arquivos e avisos acompanham a sessão. Não são ambientes do seletor.

Duas telas com nome parecido não são a mesma rotina. **Faturamento** dentro do Financeiro (`/financeiro/billing`) importa registros de faturamento no app `financeiro`. O ambiente Faturamento (`/faturamento`) trata protocolos de envio e notas de débito. O mesmo vale para o Olho vivo: a resposta fica na Frota; o painel de leitura fica em Indicadores.

## Como uma tela chega no dado

A tela chama a API com o token e o ambiente da sessão (`Authorization: Bearer` e `X-Prothon-Environment`). SGQ e Frota enviam também `X-Prothon-Filial`. A view confere se aquele usuário pode aquele módulo. Quando a regra de filial está ligada, a consulta fica restrita à filial da sessão.

O que a tela grava ou lê está no model Django daquele app. A página do módulo aponta a API e a tabela. A página de API lista o método e o caminho. A página de modelos lista colunas e relações.

## Como ler esta central

O menu da esquerda separa a leitura em camadas:

| Bloco | Use quando quiser |
|---|---|
| Mapa e Módulos | Saber o que a área faz, quais telas existem e quem pode abri-las |
| Plataforma | Entender login, arquitetura, pastas e tecnologias |
| Referência de API | Ver o caminho HTTP de um recurso |
| Banco de dados | Ver tabela, coluna e vínculo |
| Regras de negócio | Ver permissão, filial e regra já confirmada no código |
| Publicação e desenvolvimento | Subir o sistema localmente, abrir pull request ou publicar na Azure |

Uma página de módulo começa pelo que a área faz, segue com as telas do menu e termina com o link da API e das tabelas. Ela não repete cada campo do serializer. Esse detalhe fica no código da view e, quando já foi conferido, na referência de API.

O texto desta central foi lido em `backend/`, `frontend/` e nos workflows versionados. Onde o código não confirma um comportamento, a página diz **não identificado** ou **pendente de confirmação**. Se o texto e o código divergirem, vale o código.

## O que esta central não é

Ela não é o manual operacional da empresa, nem a lista de processos oficiais, nem um site público. A pasta `docs/` fica no GitHub. O deploy da Azure empacota o ERP e não envia esta central para o App Service. Publicar a documentação num endereço próprio depende de uma decisão ainda não tomada.
