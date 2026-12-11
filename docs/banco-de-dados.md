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

### Semanas litúrgicas (constantes — sem tabela)
As semanas **não são uma tabela**: são constantes em `constants/liturgia.ts`
(`SEMANAS`), com identificador estável (slug) e nome derivado. O conjunto é canônico e
finito:

| Tempo | Slugs | Nome |
|---|---|---|
| advento | `advento-1` … `advento-4` | `Nª Semana do Advento` |
| natal | `natal-antes-epifania`, `natal-depois-epifania` | `Tempo do Natal antes/depois da Epifania` |
| quaresma | `quaresma-1` … `quaresma-6` | `Nª Semana da Quaresma` (a 6ª = Semana Santa) |
| pascal | `pascal-1` … `pascal-8` | `Nª Semana do Tempo Pascal` (`pascal-1` = Oitava da Páscoa) |
| tempo_comum | `tempo-comum-1` … `tempo-comum-34` | `Nª Semana do Tempo Comum` |

Helpers: `semanaSlug(tempo, numero)`, `semanaLabel(slug)` e `semanaTempo(slug)`.
Vínculos: `DiasLiturgicos.semanaSlug` (string) e `Canto.semanas` (JSON-string de slugs).

### DiasLiturgicos
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| slug | String `@unique` | chave estável do dia **e** código de resolução das datas móveis (ex.: `pascoa`, `tc-s25-qua`, `sao-jose`). Nunca renomeie sem migrar vínculos |
| tipo | String? | `fixo` \| `movel` \| `estrutural` (como o dia é localizado) |
| nome | String | ex.: "Domingo de Ramos e da Paixão do Senhor" (sem sufixo de grau) |
| semanaSlug | String? | slug da semana (constantes). `null` = dia avulso |
| diaSemana | Int? | 0=Dom … 6=Sáb |
| tempo | String? | tempo do dia (`advento`, `natal`, `quaresma`, `pascal`, `tempo_comum`). **Pode — e deve — vir preenchido também em dias com `semanaSlug`**: a semana localiza/herda o dia e o tempo classifica/filtra e resolve dias avulsos (`semanaSlug=null`). Nos santos fica `null`. O runtime também recompõe o tempo pela data (`obterQueryDiaLiturgico`). |
| dataFixa | String? | formato `MM-DD` |
| regra | String? | documentação da regra (data-fixa, pascoa-46, ...); não consumida em runtime |
| ordemDestaque | Int | prioridade litúrgica (0 = nenhuma; ver constantes) |
| grau | String? | grau do dia (`Solenidade`, `Festa`, `Memória`, `Memória facultativa`); `null` = sem grau (férias, oitavas, Semana Santa, Cinzas). Alimenta a regra de Glória/Creio |
| cor | String? | cor própria da celebração (`branco`, `vermelho`, ...); `null` = usar a cor do tempo. O override de estação é aplicado na exibição (`corEfetiva`) |
| imagemUrl | String? | imagem do dia (home/dia) |
| categorias | String | JSON-string `string[]` de slugs de **Comuns** aplicáveis (ex.: `["comum-pastores","comum-martires"]`); vazio = nenhum |
| nomeLiturgicoCurto | String? | nome curto para substituir `(Nome)`/`(N.)` nos textos de Comum em runtime |

Relações: `cantos → CantoDia[]`, `calendario → Calendario[]`, `conteudos → DiaConteudo[]`.
Índice: `slug` único.

### Canto
| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| nome | String | |
| artistas | String | JSON-string `string[]` (default `"[]"`) |
| cifra | String? | linhas de acordes/letra; pode conter `<strong>` (negrito do usuário) — formato canônico "texto puro + `<strong>`" (`utils/cifra-html.ts`) |
| fonteBiblica | String? | |
| rascunho | Boolean | marcador interno de **Pendente** (revisão). **Não oculta** o canto em nenhuma listagem pública |
| sugestao | Boolean | marcador de **Sugestão** (a busca pública usa `sugestao=false`); pode ter cifra/letra |
| naoListar | Boolean | default `false`. **Oculta** o canto de todas as listagens públicas (busca e tela do dia). O acesso direto `/canto/:id` continua funcionando |
| ritmo | String? | |
| tempos | String | **DEPRECADO** — JSON-string `string[]`; substituído por `genericoTempos`. Mantido apenas para leitura de dados legados (a UI não edita mais) |
| momentos | String | JSON-string `string[]` (momentos da missa) |
| genericoTempos | String | JSON-string `string[]` — aparece em todos os dias do tempo |
| semanas | String | JSON-string `string[]` de **slugs** de semanas (`constants/liturgia.ts`); aparece em todos os dias da semana. Substitui a antiga `CantoSemana` |
| observacoes | String? | Observações **exibidas ao usuário final** (informação auxiliar do canto) |
| nota | String? | **Nota interna (IA/Admin)**: importação, correções e detalhes técnicos. **Não** é exibida ao usuário final (só na tela admin) |
| createdAt / updatedAt | DateTime | |

> O antigo `Canto.anos` foi **removido** (não era usado). Os anos litúrgicos agora ficam
> no vínculo canto×dia (`CantoDia.anos`).

Relações: `links`, `dias → CantoDia[]`.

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
| anos | String | JSON-string `string[]` (`A`/`B`/`C`); **vazio ou todos = todos os anos** |
| paridades | String | JSON-string `string[]` (`Par`/`Ímpar`); **vazio ou ambos = todos**. Aplicado em conjunto com `anos` (AND) |

### DiaConteudo (conteúdo litúrgico por dia/Comum)
`@@unique([diaSlug,ciclo,ferial,slot,variante,ordem,opcao,forma,contextoTempo])`; FKs para
`DiasLiturgicos` (cascade) e índices `diaId`/`diaSlug`.

| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | |
| diaId / diaSlug | Int / String | dia real **ou** Comum sintético (`DiasLiturgicos.tipo='comum'`) |
| slot | String | papel litúrgico (`antifona_entrada`, `primeira_leitura`, `salmo_1`, `oracao_1`, `extra_exulte`, …) |
| tipo | String | classe (`leitura`, `salmo`, `canto`, `evangelho`, `aclamacao`, `sequencia`, `oracao`, `antifona_*`, `coleta`, `sobre_ofertas`, `apos_comunhao`, `extra`) |
| ordem | Int | ordinal litúrgico (1..7 leituras/salmos/orações; 8 Epístola; 0 antífonas) |
| opcao | Int | alternativa dentro do `slot`/fonte/ordem (0 = principal) |
| variante | String | **fonte**: `missal` \| `gradual` \| `gradual_simplex` \| `''` |
| uso | String | `''` \| `ad_libitum` |
| forma | String | `''` \| `longa` \| `breve` |
| contextoTempo | String | `''` \| `pascal` (formulários que mudam por tempo) |
| ciclo / ferial | String | `A/B/C/*` e `I/II/*` (sentinela `*` = serve a todos) |
| referencia/titulo/refrao/texto/textoLatim | String? | conteúdo litúrgico |
| fonte/fonteId/observacao | String? | proveniência/nota |
| createdAt / updatedAt | DateTime | |

> **Mídia não fica aqui:** `video`/`melodia`/`partitura` são informações de canto e vão para
> `data/liturgia/midia/<slug>.json` (gitignored), processadas pelo pipeline de cantos.

### CantoConteudo (N:N — Canto ⇄ DiaConteudo)
`@@id([cantoId, diaConteudoId])`, cascade.

| Campo | Tipo | Obs |
|---|---|---|
| cantoId | Int | PK composta |
| diaConteudoId | Int | PK composta |
| observacao | String? | nota do vínculo (ex.: “canto desta antífona”) |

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

### Comuns (dias sintéticos)
Os 7 Comuns são registros de `DiasLiturgicos` com `tipo='comum'` (não entram no `Calendario`):
`comum-nossa-senhora`, `comum-martires`, `comum-pastores`, `comum-doutores`,
`comum-virgens`, `comum-santos-santas`, `comum-geral-tempo-comum`. O conteúdo fica em
`DiaConteudo` ligado ao dia sintético; um santo real aponta para eles via `categorias`.
O padrão é calculado em runtime pela hierarquia (`comumPadrao`).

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

### Configuracao
Registro **único** (`id = 1`) com as configurações globais do sistema.

| Campo | Tipo | Obs |
|---|---|---|
| id | Int PK | sempre `1` |
| exibirLiturgiaDia | Boolean | default true. Se false, a tela `/dia` mostra só o link do Pocket Terço no bloco de liturgia |
| driveUrl | String? | link da pasta principal do Google Drive |
| driveEmail | String? | e-mail do projeto/dono |
| createdAt / updatedAt | DateTime | |

> O antigo `data/drive-config.json` é migrado para esta tabela na primeira leitura por
> `server/utils/configuracoes.ts` (se a tabela ainda estiver sem os campos de Drive).

## Migrations

| Migration | Conteúdo |
|---|---|
| `0001_init` | Schema inicial (todas as tabelas, exceto campos posteriores) |
| `0002_add_fields` | `DiasLiturgicos.imagemUrl`; `Link.exibirVisualizacao` |
| `0003_add_sugestao` | `Canto.sugestao` |
| `0004_add_ritmo` | `Canto.ritmo` |
| `0005_add_listas` | Tabela `ListaCantos` |
| `20260616221123_auto` | `DiasLiturgicos.identificador` (TEXT) + índice — **removido** na normalização |
| `20260915220339_add_exibir_partitura` | `Link.exibirPartitura` |
| `20260917100410_anos_por_dia_remove_canto_anos` | `CantoDia.anos`; remove `Canto.anos` |
| `20260918003747_add_grau_cor_dias` | `DiasLiturgicos.grau` e `DiasLiturgicos.cor` (TEXT) |
| `20260925233000_dias_slug_tipo_regra` | `DiasLiturgicos.slug`/`tipo`/`regra` (slug único, backfill) |
| `20260925234500_dias_slug_unico_remove_identificador` | `slug` NOT NULL/único; remove `identificador` |
| `20261120000702_canto_nao_listar_e_paridades` | `Canto.naoListar` + `CantoDia.paridades` |
| `20261124170000_add_liturgia_conteudo_comuns` | `DiasLiturgicos.categorias`/`nomeLiturgicoCurto`; tabelas `DiaConteudo` e `CantoConteudo` |
| `20261128120000_add_canto_nota` | `Canto.nota` (nota interna IA/Admin) |
| `20261204120000_add_configuracoes` | Tabela `Configuracao` (flag `exibirLiturgiaDia` + Drive), registro único |

> A migration `20260616221123_auto` acompanha o trabalho v2 do gerador. Quando a v2
> for concluída, ela é aplicada via `prisma migrate deploy`.

## Dataset canônico e scripts de dias

O **dataset canônico** é `docs/liturgia/dias-liturgicos.csv` (fixos + móveis +
estruturais, com `slug`/`tipo`/`regra`). `prisma/referencia-dias-liturgicos.ts` é
**gerado** dele (`scripts/gerar-dados-dias-liturgicos.ts`) e consumido pelo
`seed`/`db:sync`.

- `npm run db:sync` — upsert **por slug** (não-destrutivo): atualiza
  nome/tipo/grau/cor/tempo/dataFixa/semana/diaSemana/ordemDestaque/regra e cria faltantes.
  **Não apaga** dias que saíram do dataset (para preservar `CantoDia`). Se um dia for
  **removido/renomeado** no dataset, o registro antigo **permanece** — para removê-lo,
  apague antes as linhas de `Calendario` que o referenciam e depois o dia (o `CantoDia`
  cai em cascade). Ex.: `pascoa-vigilia` foi descartado e precisou de remoção manual.
- `npm run db:seed` — idempotente; cria semanas e aplica o dataset (banco vazio ou existente).
- `npm run db:inferir-grau` — preenche `DiasLiturgicos.grau` a partir do sufixo do nome
  (legado; o dataset já traz o grau explícito).
- `npm run db:generico-gloria-creio` — marca `Canto.genericoTempos` com todos os tempos
  para cantos de Glória/Creio (a regra do dia filtra a exibição).
- `scripts/normalizar-dias-liturgicos.ts` — reconciliação de bancos legados: casa por
  `dataFixa`/`identificador`/`semana+diaSemana`/nome, preenche `slug`, remapeia `CantoDia`
  e gera `docs/liturgia/reconciliacao-cantos.md`.
- `scripts/validar-calendario.ts` — regenera 2024–2030 e confere cada dia canônico na data
  esperada.

## Seed (`prisma/seed.ts`)

**Idempotente.** Chama `upsertDiasReferencia`, que a partir do dataset:
cria/atualiza as **54 semanas litúrgicas** necessárias e todos os dias
(fixos, móveis e estruturais). Não deleta registros (preserva `CantoDia`).

> Para aplicar num banco existente: `prisma migrate deploy` → `npm run db:sync`
> → reset dos anos em `/admin/calendario` (repopula `Calendario`). Para bancos
> legados (com `identificador`), rodar a reconciliação descrita acima.

## Convenções de Consulta

- Arrays em JSON-string: `contains: '"valor"'`.
- Listagens: `select` mínimo.
- JSON.parse tolerante: `try { JSON.parse(x) } catch { fallback }`.
