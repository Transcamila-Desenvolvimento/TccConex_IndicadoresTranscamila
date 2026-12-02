# Versões

A versão do TCCConex identifica um estado publicado da `main`. O número mais recente aparece no canto direito do cabeçalho desta central, na tela de login e na seleção de ambiente.

O histórico Git começa em 07/07/2026, no commit `Initial commit: TccConex ERP pronto para deploy na Azure`. O primeiro workflow de deploy entra no commit seguinte. Não havia tag antes da versão de partida.

## Como o número sobe

O formato é `vMAJOR.MINOR.PATCH`.

| O que entrou na `main` | Como o número muda |
|---|---|
| Correção | `v1.0.0` passa a `v1.0.1` |
| Função nova, sem mudar o que já existe | `v1.0.0` passa a `v1.1.0` |
| Mudança que quebra tela, API ou dado já usado | `v1.0.0` passa a `v2.0.0` |

Cada merge na `main` continua publicando o ERP. A tag não sai em todo push. Ela marca o marco, no mesmo pull request em que `docs/versao.txt` recebe o mesmo número.

O cabeçalho e o build do frontend leem a tag `v*` mais recente alcançável a partir do commit compilado. Se esse clone não tiver tags, usam o número de `docs/versao.txt`. Os dois precisam ser o mesmo número. A tela de login e a seleção de ambiente mostram o número que entrou no build.

## Versão de partida

`v1.0.0` é o estado publicado no commit `6aea015` (`Merge pull request #1 from Transcamila-Desenvolvimento/docs/governanca-central`). Esse commit reúne o ERP que já estava em produção e esta central.

O registro de mudanças anterior continua no `git log` da `main`. Esta página não reescreve esse histórico.
