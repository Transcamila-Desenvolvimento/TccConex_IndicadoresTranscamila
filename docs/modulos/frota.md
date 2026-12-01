# Frota

Ambiente `Frota`, código `09`. Exige filial na sessão. Filiais usadas: Ibiporã e Rondonópolis. App Django: `frota`. Várias views exigem também a aba.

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
