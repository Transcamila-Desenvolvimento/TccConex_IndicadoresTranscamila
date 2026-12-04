# Comercial

O Comercial monta a proposta: cadastro de clientes, tabela de frete, generalidades, ICMS por UF, parâmetros, composição de produtos, propostas e validação de clientes. Endereço e distância usam mapa. Com `GOOGLE_MAPS_API_KEY`, a API usa essa chave. O comentário do exemplo de ambiente diz que, sem a chave, o sistema usa OpenStreetMap.

Ambiente `Comercial`, código `10`. Não exige filial na sessão. Comercial está em `GLOBAL_ENVIRONMENTS`. App Django: `comercial`.

## Telas

Fonte: `ABA_ITEMS`, `GRUPOS_DE_ROTINA` e `ComercialWorkspace.tsx`.

| Grupo | Menu | Caminho |
|---|---|---|
| | Home Comercial | `/comercial` |
| Cadastros | Clientes | `/comercial/cadastros/clientes` |
| Cadastros | Tabela frete | `/comercial/cadastros/tabela-frete` |
| Cadastros | Generalidades | `/comercial/cadastros/generalidades` |
| Cadastros | ICMS por UF | `/comercial/cadastros/icms-ufs` |
| Cadastros | Parâmetros | `/comercial/parametros/prazos` |
| Cadastros | Composição de produtos | `/comercial/cadastros/produtos` |
| Propostas | Propostas comerciais | `/comercial/propostas` |
| Validação | Validação clientes | `/comercial/validacao-clientes` |

A função `receber-email-proposta-expirada`, na aba Propostas comerciais, marca quem recebe o aviso das propostas expiradas. Ela não vem marcada por padrão. O usuário precisa estar ativo no Comercial e ter e-mail Google. Com o processo no ar, o aviso sai uma vez por dia às 09:00 no horário de Brasília. Se não houver proposta expirada, ou se ninguém estiver marcado para receber, nenhum e-mail é enviado naquele dia.

`/comercial/parametros/logos` usa a mesma aba `cadastro-parametros`. `/comercial/parametros` e `/comercial/cadastros/parametros` redirecionam para `/comercial/parametros/prazos`.

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/comercial/` | [API Comercial](../api/comercial-frota-demais.md#api-comercial) |
| Tabelas | [Modelos `comercial`](../banco-de-dados/modelos.md#comercial) |
