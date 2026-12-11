# API — Visão Geral

A API é servida pelo **Nitro** (Nuxt 3) sob o prefixo `/api`. Rotas em arquivos
Nitro (file-based routing). Toda resposta é JSON, exceto download de arquivos
(backup `.db`, áudio `.mp3`, docx).

## Convenções

- **Erros**: `createError({ statusCode, statusMessage })`, mensagens em pt-BR.
- **Datas**: strings `YYYY-MM-DD`.
- **Arrays** (artistas, tempos, momentos, genericoTempos, `CantoDia.anos`,
  `CantoDia.paridades`): JSON-string — filtros Prisma usam `contains: '"valor"'`.
- **Auth**: cookie `auth_token` (httpOnly). Rotas de escrita exigem login.
  `requireAuth(event)` em `server/utils/auth.ts`.
- **Métodos**: algumas rotas aceitam múltiplos métodos no mesmo arquivo (via `event.method`).

## Estrutura de rotas

| Prefixo | Acesso | Descrição |
|---|---|---|
| `/api/auth/*` | público (escrita de login) | login, logout, me |
| `/api/cantos/*` | público (leitura) | listagem/filtros, detalhe, artistas, download de áudio, exportar docx |
| `/api/dia/cantos` | público | rota otimizada da tela do dia (agrupada por momento) |
| `/api/dia/conteudo` | público | liturgia do dia + flag `config.exibirLiturgiaDia` |
| `/api/dias/select` | público | busca de dias para filtros multi-seleção (sem acento) |
| `/api/calendario/mes` | público | dados do mês (cores/tooltip/lista de dias) |
| `/api/destaques/proximos` | público | destaques dos próximos 30 dias (home) |
| `/api/listas/*` | leitura pública; escrita autenticada | CRUD de listas de cantos |
| `/api/admin/*` | **autenticado** (escrita) | dias, cantos, calendario, destaques, stats, backup, restore, **configuracoes**, drive-config |

> ⚠️ Algumas rotas de **leitura** em `admin/**` estão **sem autenticação**:
> `GET /api/admin/dias`, `GET /api/admin/dias/:id`, `GET /api/admin/dias/select`,
> `GET /api/admin/calendario`, `GET /api/admin/stats`.
> `GET /api/admin/backup`, `GET /api/admin/configuracoes` e `GET /api/admin/drive-config`
> exigem auth. Idealmente todas as leituras admin devem ser protegidas.
| `/api/health` | público | healthcheck |

## Referência detalhada

- [`publicas.md`](publicas.md) — rotas públicas.
- [`admin.md`](admin.md) — rotas administrativas (autenticadas).

## Notas

- O gerador lazy do ano vive no motor único `server/utils/liturgical-calendar.ts`
  (`gerarCalendarioAno`) — ver `docs/calendario-liturgico.md`.
- Algumas rotas de leitura em `admin/**` **não** exigem auth (ver tabela acima).
