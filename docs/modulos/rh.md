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

Lista paginada de `Colaborador`. O status da linha vem de `statusQuadro`: `desligado` quando `ativo` é falso; `afastado` quando `ativo` e a `situacao` contém `AFASTADO TEMP.`; senão `ativo`. Cadastro e edição permitem marcar `statusQuadro` como ativo, afastado ou desligado. Gera `EventoColaborador`. O departamento do quadro (`Administrativo`, `Operacional`, `Logística`, `Frota`, `Gerencia`, `Motoristas`) é preenchido à mão no cadastro, na edição ou na coluna da tabela. A importação da planilha mensal não grava `Desc. Depto.` em `Colaborador.departamento` e não sobrescreve o departamento já informado. A tela abre filtrada em Ativo. O filtro de status aceita mais de um valor ao mesmo tempo, e o filtro de departamento usa a lista oficial ou os registros sem departamento.

### Movimentação do mês

Lotes (`LoteMovimentacaoRH` + `MovimentacaoColaborador`): import Excel (gera o snapshot mensal), Novos/Desligados/Alterações, comparar salários, PJs, desconsiderados.

Na importação da relação de ativos, o modal pede a planilha e chama `POST /api/rh/lotes/preview_arquivo/`. A prévia vale para mês novo e para mês que já tem lote: lista novos, desligados e alterações do período, sem gravar. A gravação só ocorre depois de **Confirmar importação** ou **Confirmar substituição** (`POST /api/rh/lotes/importar_arquivo/`). Planilha sem CPF válido é recusada antes de criar ou trocar o lote. Novos, desligados e desconsiderados comparam o CPF só pelos dígitos, com ou sem máscara. CPF repetido na planilha fica com a última linha válida.

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/rh/` | [API RH](../api/rh-compras-faturamento.md#api-rh) |
| Tabelas | [Modelos `rh`](../banco-de-dados/modelos.md#rh) |

Afastados permanecem no quadro enquanto `ativo` é verdadeiro, e não entram em Frota, nas sugestões de Compras nem no card **Ativos agora** do indicador. A base viva (`Colaborador.ativo`, sem afastados) alimenta essas leituras. Na migração e a cada import de lote, o quadro ativo fica com os CPFs do lote de competência mais recente (`ano`/`mes`), mesmo quando o arquivo importado é de um mês anterior. A série mensal do indicador continua lendo os lotes.

O indicador Movimentação de RH é outra tela, em [Indicadores](indicadores.md).
