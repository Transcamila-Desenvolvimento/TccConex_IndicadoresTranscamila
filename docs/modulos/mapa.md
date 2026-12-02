# Mapa do sistema

Depois do login, a pessoa escolhe um ambiente. O menu daquele ambiente é a lista de telas abaixo. SGQ e Frota também exigem filial na sessão. Os demais ambientes desta lista abrem sem essa escolha.

Cada linha leva ao guia do módulo: o que a área faz, as telas, a permissão e os links da API e das tabelas. A explicação geral do fluxo está em [Como funciona](../como-funciona.md).

Fonte dos ambientes: `ACTIVE_ENVIRONMENTS` e `ENVIRONMENT_CODES` em `frontend/src/constants/environments.ts`. A sessão exige filial quando o ambiente não está em `GLOBAL_SESSION_ENVIRONMENTS`. No código atual, isso vale para SGQ e Frota.

As telas do menu estão em `ABA_ITEMS` (`frontend/src/constants/abas.ts`), com paridade declarada em `ABAS_POR_AMBIENTE` no backend. Indicadores usa `INDICADOR_ITEMS`, não `ABA_ITEMS`.

| Código | Ambiente | Filial na sessão | Guia |
|---|---|---|---|
| 00 | Administração/Manutenção | Não | [Administração](administracao.md) |
| 01 | Indicadores | Não, na seleção de ambiente | [Indicadores](indicadores.md) |
| 02 | Financeiro | Não | [Financeiro](financeiro.md) |
| 03 | Compras | Não | [Compras e Suprimentos](compras-suprimentos.md) |
| 04 | RH | Não | [RH](rh.md) |
| 05 | Faturamento | Não | [Faturamento](faturamento.md) |
| 06 | SGQ | Sim | [SGQ](sgq.md) |
| 07 | Marketing | Não | [Marketing](marketing.md) |
| 08 | Logística | Não | [Logística](logistica.md) |
| 09 | Frota | Sim | [Frota](frota.md) |
| 10 | Comercial | Não | [Comercial](comercial.md) |
| 11 | CamiloIA | Não | [CamiloIA](camilo.md) |
| 12 | Suprimentos | Não | [Compras e Suprimentos](compras-suprimentos.md) |

Auditoria, arquivos e avisos não são ambientes. Estão em [Auditoria e avisos](auditoria-notificacoes.md).

Filiais operacionais em `ALL_BRANCHES`: Ibiporã (Matriz), Rondonópolis e Paranaguá. SGQ e Frota usam só Ibiporã e Rondonópolis. O quadro de funcionários inclui também Porto Alegre (`FILIAIS_QUADRO`).

Lista vazia em `user.abas[modulo]` significa todas as abas daquele ambiente. A aba `home` permanece visível para quem tem o ambiente. O papel `roleId` `1` vê o catálogo inteiro do módulo.
