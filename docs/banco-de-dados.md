# Banco de Dados

Provedor: **SQLite** via Prisma 5. Arquivo `data/liturgy.db` (fora do git, volume Docker).

- `DATABASE_URL="file:./data/liturgy.db"` em dev; `file:/app/data/liturgy.db` no container.
- Migrations versionadas em `prisma/migrations/`. **Nunca** edite o `.db` na mão.

## Modelos

### User
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | autoincrement |
| name | String | |
| email | String | `@unique` |
| password | String | hash bcrypt (12 rounds) |
| createdAt / updatedAt | DateTime | |

Relações: `listas → ListaCantos[]`. Sem CRUD de usuário (criação via CLI).

### SemanasLiturgicas
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| nome | String | ex.: "1ª Semana do Advento" |
| numero | Int? | número da semana dentro do tempo |
| tempo | String | slug do tempo (advento, natal, quaresma, pascal, tempo_comum) |

Relações: `dias → DiasLiturgicos[]`, `cantos → CantoSemana[]`.

### DiasLiturgicos
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| nome | String | ex.: "Domingo de Ramos" |
| semanaId | Int? | FK → SemanasLiturgicas. `null` = dia avulso |
| diaSemana | Int? | 0=Dom … 6=Sáb |
| tempo | String? | usado quando `semanaId` é null |
| dataFixa | String? | formato `MM-DD` |
| identificador | String? | slug de data móvel (ex.: `PASCOA`, `EPIFANIA`) |
| ordemDestaque | Int | prioridade litúrgica (0 = nenhuma; ver constantes) |
| grau | String? | grau do dia (`Solenidade`, `Festa`, `Memória`, `Memória facultativa`); `null` = sem grau (férias, oitavas, Semana Santa, Cinzas). Alimenta a regra de Glória/Creio |
| cor | String? | cor litúrgica do dia (`branco`, `vermelho`, `verde`, `roxo`, `rosa`, `preto`, `dourado`); `null` = usar a cor do tempo |
| imagemUrl | String? | imagem do dia (home/dia) |

Relações: `cantos → CantoDia[]`, `calendario → Calendario[]`.
Índice: `@@index([identificador])`.

### Canto
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| nome | String | |
| artistas | String | JSON-string `string[]` (default `"[]"`) |
| cifra | String? | linhas de acordes/letra; pode conter `<strong>` (negrito do usuário) — formato canônico "texto puro + `<strong>`" (`utils/cifra-html.ts`) |
| fonteBiblica | String? | |
| rascunho | Boolean | pendente de revisão (filtro admin) |
| sugestao | Boolean | canto "sugestão" (sem cifra; não vai para impressão) |
| ritmo | String? | |
| tempos | String | JSON-string `string[]` |
| momentos | String | JSON-string `string[]` (momentos da missa) |
| genericoTempos | String | JSON-string `string[]` — aparece em todos os dias do tempo |
| observacoes | String? | |
| createdAt / updatedAt | DateTime | |

> O antigo `Canto.anos` foi **removido** (não era usado). Os anos litúrgicos agora ficam
> no vínculo canto×dia (`CantoDia.anos`).

Relações: `links`, `dias → CantoDia[]`, `semanas → CantoSemana[]`.

### Link
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| cantoId | Int | FK cascade |
| url | String | |
| tipo | String | `Cifra | Partitura | Audio | Video` |
| descricao | String? | |
| exibirVisualizacao | Boolean | default false — player embed na página do canto (máx. 1 Video/Audio) |
| exibirPartitura | Boolean | default false — partitura exibida no modo Partitura (pode haver **várias** por canto) |

### CantoDia (N:N — Canto ⇄ DiasLiturgicos)
`@@id([cantoId, diaId])`, cascade nas duas FKs.

| Campo | Tipo | Obs |
|---|---|---|
| cantoId | Int | PK composta |
| diaId | Int | PK composta |
| anos | String | JSON-string `string[]` (`A`/`B`/`C`); **vazio = todos os anos** |

### CantoSemana (N:N — Canto ⇄ SemanasLiturgicas)
`@@id([cantoId, semanaId])`, cascade nas duas FKs.

### Calendario (associação data → dia litúrgico)
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| data | String | `YYYY-MM-DD` |
| ano | Int | |
| diaLiturgicoId | Int | FK → DiasLiturgicos |

- `@@unique([data, diaLiturgicoId])`, índices em `ano` e `data`.
- **Gerada pelo algoritmo (lazy)**: na primeira consulta de um ano, o gerador popula
  o ano inteiro (`server/api/dia/cantos.get.ts`).
- Para regenerar: reset do ano em `/admin/calendario`.

### ListaCantos
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| nome | String | |
| cantos | String | IDs de cantos separados por vírgula (ex.: `"1,2,3"`) |
| publica | Boolean | default false |
| userId | Int | FK → User |
| createdAt / updatedAt | DateTime | |

Índices: `userId`, `publica`.

## Migrations

| Migration | Conteúdo |
|---|---|
| `0001_init` | Schema inicial (todas as tabelas, exceto campos posteriores) |
| `0002_add_fields` | `DiasLiturgicos.imagemUrl`; `Link.exibirVisualizacao` |
| `0003_add_sugestao` | `Canto.sugestao` |
| `0004_add_ritmo` | `Canto.ritmo` |
| `0005_add_listas` | Tabela `ListaCantos` |
| `20260616221123_auto` | `DiasLiturgicos.identificador` (TEXT) + índice |
| `20260915220339_add_exibir_partitura` | `Link.exibirPartitura` |
| `20260917100410_anos_por_dia_remove_canto_anos` | `CantoDia.anos`; remove `Canto.anos` |
| `20260918003747_add_grau_cor_dias` | `DiasLiturgicos.grau` e `DiasLiturgicos.cor` (TEXT) |

> A migration `20260616221123_auto` acompanha o trabalho v2 do gerador. Quando a v2
> for concluída, ela é aplicada via `prisma migrate deploy`.

## Scripts de dias

- `npm run db:sync` — sincroniza com a referência canônica (nome/tempo/prioridade/**grau**).
- `npm run db:inferir-grau` — preenche `DiasLiturgicos.grau` a partir do **sufixo do nome**
  (`", Festa"`, `", Solenidade"`, ...) nos dias com `grau` nulo; lista os não identificados
  para edição manual em `/admin/dias`.
- `npm run db:generico-gloria-creio` — marca `Canto.genericoTempos` com **todos os tempos**
  para os cantos com momento **Glória** ou **Creio** (a regra do dia filtra a exibição).

## Seed (`prisma/seed.ts`)

**Idempotente.** Na primeira execução cria semanas + dias; em execuções seguintes
roda apenas `atualizarIdentificadores()`. Cria:

1. **54 semanas litúrgicas** (`upsert`): Advento 1–4, Natal 1–2, Quaresma 1–6,
   Páscoa 1–8, Tempo Comum 1–34.
2. **Dias litúrgicos** por tempo:
   - Advento: 7 dias × 4 semanas.
   - Natal: solenidades fixas (`Natal do Senhor` 12-25, `Maria, Mãe de Deus` 01-01)
     + móveis (`Sagrada Família`, `Epifania`, `Batismo do Senhor`, sem `dataFixa`)
     + 2ª a sábado das 2 semanas (sem domingos).
   - Quaresma: Cinzas + Quinta/Sexta/Sábado pós-Cinzas (avulsos, `tempo: 'quaresma'`),
     dias das semanas 1–5, e Semana Santa (6ª semana, 7 dias especiais).
   - Páscoa: Domingo de Páscoa (avulso), dias das 8 semanas (sem domingos nas
     semanas 7–8 — Ascensão/Pentecostes são avulsos) + `Ascensão do Senhor`,
     `Pentecostes`, `Mãe da Igreja` e `Sumo e Eterno Sacerdote` (novos, pós-Pentecostes).
   - Tempo Comum: 7 dias × 34 semanas.
   - **~70 solenidades/festas fixas** com `dataFixa` MM-DD e solenidades móveis
     (Sagrado Coração, Imaculado Coração, Santíssima Trindade, Corpus Christi, Cristo Rei).

3. **`atualizarIdentificadores()`** (sempre, idempotente): atribui `identificador`
   aos dias móveis, **remove `dataFixa`** das celebrações transferidas no Brasil
   (Epifania, Santos Pedro e Paulo, Assunção, Todos os Santos) e cria os 2 novos
   dias pós-Pentecostes (`MAE_DA_IGREJA`, `JESUS_SUMO_SACERDOTE`).

> Para aplicar num banco existente: `prisma migrate deploy` → `npm run db:seed`
> → reset dos anos em `/admin/calendario` (repopula a tabela `Calendario`).

## Convenções de Consulta

- Arrays em JSON-string: `contains: '"valor"'`.
- Listagens: `select` mínimo.
- JSON.parse tolerante: `try { JSON.parse(x) } catch { fallback }`.
