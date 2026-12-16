# Frota

A Frota registra o olho vivo na estrada, a gestão de desempenho (ocorrências, critérios e parâmetros) e os usuários motoristas. O motorista entra por um login próprio, separado do login do ERP. A sessão da equipe exige filial: Ibiporã ou Rondonópolis. O painel de olho vivo em [Indicadores](indicadores.md) lê o que foi respondido aqui.

Ambiente `Frota`, código `09`. Exige filial na sessão. Filiais usadas: Ibiporã e Rondonópolis. App Django: `frota`. Várias views exigem também a aba.

## Motoristas do quadro de ativos (RH)

Ocorrências/bonificação e cadastro de usuários do app puxam motoristas **ativos** do `Colaborador` (quadro vivo do RH), não do legado `FuncionarioQuadro.ativo` isolado.

| Sessão Frota | Filiais do quadro RH consideradas |
|---|---|
| Ibiporã (Matriz) | `MATRIZ` e equivalentes (ex.: Ibiporã) |
| Rondonópolis | `RONDONOPOLIS…` (ex.: `RONDONOPOLIS 05`) |

Motorista = departamento **`Motoristas`** no quadro (não depende do cargo). Exclui afastados (`situacao` com AFASTADO). O sistema espelha esses registros em `FuncionarioQuadro` (por CPF) para manter as FKs de `UsuarioMotorista` e `OcorrenciaDesempenho`.

O login do motorista é `POST /api/frota/motoristas/login/`, com `AllowAny`. Não é o `POST /api/auth/login/`. `UsuarioMotorista` guarda a senha no próprio model.

## Telas

Fonte: `ABA_ITEMS`, `GRUPOS_DE_ROTINA` e `FrotaWorkspace.tsx`.

| Grupo | Menu | Caminho |
|---|---|---|
| | Home Frota | `/frota` |
| Questionários | Olho vivo na estrada | `/frota/questionarios/olho-vivo` |
| Gestão de desempenho | Ocorrências | `/frota/gestao-desempenho/ocorrencias` |
| Gestão de desempenho | Critérios | `/frota/gestao-desempenho/criterios` |
| Gestão de desempenho | Parâmetros | `/frota/gestao-desempenho/parametros` |
| TccConex motoristas | Usuários | `/frota/tccconex-motoristas/usuarios` |

O indicador Olho vivo na estrada é outra tela, em [Indicadores](indicadores.md).

## API e dados

| Assunto | Página |
|---|---|
| Rotas `/api/frota/` | [API Frota](../api/comercial-frota-demais.md#api-frota) |
| Tabelas | [Modelos `frota`](../banco-de-dados/modelos.md#frota) |
