# Indicadores

Indicadores é um painel de leitura. As telas mostram fluxo de caixa, meta de faturamento, movimentação de RH, satisfação dos clientes e olho vivo na estrada. A gravação desses fatos continua nos módulos de origem: a meta mensal é gravada em Logística, o questionário do olho vivo na Frota, a pesquisa no SGQ. O envio do fluxo de caixa gerencial exige permissão do Financeiro.

Ambiente `Indicadores`, código `01`. A seleção de ambiente trata Indicadores como sessão sem filial (`GLOBAL_SESSION_ENVIRONMENTS`). As `APIView` do app declaram `permission_requires_filial = False`. Indicadores não está em `GLOBAL_ENVIRONMENTS` do backend; a isenção está na view.

O menu não usa `ABA_ITEMS`. Cada indicador é uma chave em `INDICADOR_ITEMS` (`frontend/src/constants/indicadores.ts`). Lista vazia em `user.indicadores` libera todos. `INDICADORES_COM_FILIAL` contém só `movimentacao-rh`.

## Telas

Fonte: `IndicadoresWorkspace.tsx`. O prefixo é `/indicadores/`.

| Indicador | Chave | Caminho |
|---|---|---|
| Fluxo de Caixa | `fluxo-caixa` | `/indicadores/fluxo-de-caixa` |
| Meta de Faturamento | `meta-faturamento` | `/indicadores/logistica/meta-faturamento` |
| Movimentação de RH | `movimentacao-rh` | `/indicadores/rh/movimentacao` |
| Satisfação dos Clientes | `satisfacao-clientes` | `/indicadores/gestao-qualidade/satisfacao-clientes` |
| Olho vivo na estrada | `olho-vivo` | `/indicadores/frota/olho-vivo` |

No fluxo de caixa, o gráfico de cima coloca as entradas acima de zero e as saídas abaixo de zero, no mesmo dia. O gráfico de baixo mostra o saldo projetado em barras azuis e aproxima a escala quando a variação é pequena; saldo negativo desce em vermelho, a partir do zero. A seta desse gráfico compara o último dia do período com o primeiro: verde quando sobe, vermelho quando cai. O card Caixa positivo até percorre a projeção a partir da posição até o último título ou ajuste. A data final do filtro não entra nesse cálculo.

A home é `/indicadores`. Chave não liberada redireciona para essa home.

## API e dados

A meta de faturamento é lida aqui e gravada em `PUT /api/logistica/metas-faturamento/`.

| Assunto | Página |
|---|---|
| Rotas `/api/indicadores/` | [API Indicadores](../api/indicadores.md) |
| Tabelas | [Modelos `indicadores`](../banco-de-dados/modelos.md#indicadores) |
