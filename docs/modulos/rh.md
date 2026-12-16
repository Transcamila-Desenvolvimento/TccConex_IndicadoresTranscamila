# RH

O RH acompanha pessoas: **base viva de colaboradores** (fonte da verdade em tempo real), lotes de movimentação mensal (foto de competência para comparação e indicador), histórico de eventos e a matriz de documentos.

Ambiente `RH`, código `04`. Não exige filial na sessão. App Django: `rh`. Views lidas usam `permission_module = 'RH'`.

## Telas

Fonte: `ABA_ITEMS` e `RHWorkspace.tsx`.

| Menu | Caminho |
|---|---|
| Home RH | `/rh` |
| Colaboradores | `/rh/movimentacoes` — abas **Quadro (agora)** e **Movimentação do mês** (único item no menu) |
| Quadro de Funcionários (legado) | `/rh/quadro-funcionarios` → redireciona para `/rh/movimentacoes` |
| Matriz | `/rh/documentos` |

O quadro inclui a filial Porto Alegre em `FILIAIS_QUADRO`, além de Ibiporã, Rondonópolis e Paranaguá.

### Quadro (agora)

Lista paginada de `Colaborador` com `ativo`. Cadastro, edição, ativar/inativar em tempo real. Gera `EventoColaborador`.

### Movimentação do mês

Lotes (`LoteMovimentacaoRH` + `MovimentacaoColaborador`): import Excel (gera o snapshot mensal), Novos/Desligados/Alterações, comparar salários, PJs, desconsiderados.

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/rh/` | [API RH](../api/rh-compras-faturamento.md#api-rh) |
| Tabelas | [Modelos `rh`](../banco-de-dados/modelos.md#rh) |

A base viva (`Colaborador.ativo`) alimenta sugestões de Compras e o card **Ativos agora** do indicador. Na migração e a cada import de lote, o quadro ativo é zerado e só ficam ativos os CPFs do **último lote importado**. A série mensal do indicador continua lendo os lotes.

O indicador Movimentação de RH é outra tela, em [Indicadores](indicadores.md).
