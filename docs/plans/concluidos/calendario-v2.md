# Plano: Reescrita do Gerador do Calendário (v2)

**Status:** ✅ **concluído e consolidado em um único arquivo.**
**Objetivo:** corrigir o mapeamento data → dia litúrgico (alguns dias do ano não
pegavam o dia correto) e **centralizar** a lógica de geração do calendário.

> O motor foi **unificado** em `server/utils/liturgical-calendar.ts` (a `v2` foi
> absorvida e o arquivo `liturgical-calendar-v2.ts` **removido**). Este documento
> fica como histórico do que foi feito. Ver `docs/calendario-liturgico.md` para a
> documentação atual do motor.

---

## Contexto / Motivação

1. **Mapeamento frágil por nome**: o gerador antigo associava datas móveis via
   `findFirst({ where: { nome: { contains: especialNome.substring(0, 20) } } })`.
   Isso quebra quando nomes mudam ou quando há coincidência de celebrações.
2. **Uma data podia receber só um dia**: `findFirst` retornava apenas 1 dia mesmo
   quando a data tem solenidade fixa **e** móvel (ex.: festas fixas que caem no
   mesmo dia de uma solenidade móvel).
3. **Código duplicado**: `gerarCalendarioAno` existia duplicado em
   `server/api/calendario/index.ts` e `server/api/dia/cantos.get.ts`.

## Solução aplicada

Unificar tudo em **`server/utils/liturgical-calendar.ts`**:

- Usa a coluna **`DiasLiturgicos.identificador`** (slugs) para mapear datas móveis.
- `mapIdentificadoresPorData(ano)` calcula a data real de cada identificador no ano.
- Permite **múltiplos** dias por data (`findMany` em vez de `findFirst`).
- `gerarCalendarioAno(ano)` é o **gerador único compartilhado** (antes duplicado nas rotas).
- **Semana do Tempo Comum**: 2ª parte calculada **regressivamente** a partir de
  Cristo Rei (sempre 34ª semana) — corrige o desvio do antigo v1 (ex.: 2026).
- Novos identificadores: `MAE_DA_IGREJA` (segunda pós-Pentecostes) e
  `JESUS_SUMO_SACERDOTE` (quinta pós-Pentecostes); `MAE_DE_DEUS` mapeado para 1º/jan.

## Mudanças aplicadas (working tree)

### Schema / banco
- `prisma/schema.prisma`: campo `identificador String?` em `DiasLiturgicos` +
  `@@index([identificador])`.
- Nova migration: `prisma/migrations/20260616221123_auto/migration.sql`
  (ALTER + CREATE INDEX).

### Constantes
- `constants/liturgia.ts`: array `IDENTIFICADORES_MOVEIS` com:
  `PASCOA, DOMINGO_RAMOS, QUARTA_CINZAS, ASCENSAO, PENTECOSTES, SANTISSIMA_TRINDADE,
  CORPUS_CHRISTI, SAGRADO_CORACAO, IMACULADO_CORACAO_MARIA, CRISTO_REI, EPIFANIA,
  BATISMO_DO_SENHOR, SAGRADA_FAMILIA, MAE_DE_DEUS, MAE_DA_IGREJA,
  JESUS_SUMO_SACERDOTE, DOMINGO_PALAVRA_DE_DEUS, SAO_PEDRO_E_SAO_PAULO, ASSUNCAO,
  TODOS_OS_SANTOS`.

### Admin
- `pages/admin/dias/index.vue`: select "Identificador (datas móveis)" no form de dia.
- `server/api/admin/dias/index.ts` e `[id].ts`: persistem `identificador`.

### Rotas (arquivo único)
- `server/api/calendario/index.ts`, `server/api/dia/cantos.get.ts`,
  `server/api/calendario/mes.get.ts` → importam `obterQueryDiaLiturgico` e
  `gerarCalendarioAno` do motor único (`liturgical-calendar.ts`).

### Motor único
- `server/utils/liturgical-calendar.ts` passou a conter:
  - `QueryDiaLiturgico` (tempo, semanaNumero?, diaSemana, identificador?, dataFixaMM_DD)
  - `mapIdentificadoresPorData(ano)`
  - `obterQueryDiaLiturgico(dataStr)`
  - `gerarCalendarioAno(ano)` (gerador único, persistência na `Calendario`)
- `server/utils/liturgical-calendar-v2.ts` foi **removido** (absorvido).

## Mapeamento de identificadores (regras)

| Identificador | Data no ano |
|---|---|
| `DOMINGO_RAMOS` | Páscoa − 7 |
| `QUARTA_CINZAS` | Páscoa − 46 |
| `PASCOA` | Páscoa (computus) |
| `ASCENSAO` | Páscoa + 42 (domingo, Brasil) |
| `PENTECOSTES` | Páscoa + 49 |
| `SANTISSIMA_TRINDADE` | Pentecostes + 7 |
| `CORPUS_CHRISTI` | Pentecostes + 11 |
| `SAGRADO_CORACAO` | Pentecostes + 19 (Corpus + 8) |
| `IMACULADO_CORACAO_MARIA` | Pentecostes + 20 |
| `EPIFANIA` | Domingo entre 2 e 8/jan |
| `BATISMO_DO_SENHOR` | Domingo pós-Epifania (ou segunda se Epifania ≥ 7/jan) |
| `SAGRADA_FAMILIA` | Domingo da oitava de Natal (ou 30/dez) |
| `CRISTO_REI` | `cristoRei` (antes do Advento) |
| `MAE_DE_DEUS` | 1º/jan do ano gerado |
| `MAE_DA_IGREJA` | Pentecostes + 1 (segunda pós-Pentecostes) |
| `JESUS_SUMO_SACERDOTE` | Pentecostes + 4 (quinta pós-Pentecostes) |
| `DOMINGO_PALAVRA_DE_DEUS` | 3º domingo do Tempo Comum (reservado; sem dia próprio) |
| `SAO_PEDRO_E_SAO_PAULO` | Domingo mais próximo de 29/jun (transferência BR) |
| `ASSUNCAO` | Domingo mais próximo de 15/ago (transferência BR) |
| `TODOS_OS_SANTOS` | Domingo mais próximo de 1/nov (transferência BR) |

> ⚠️ Correção posterior: as transferências CNBB usam o **domingo mais próximo**
> (anterior se a data cair de 2ª a 4ª-feira; seguinte se de 5ª a sábado), não
> "sempre o domingo seguinte". Ex.: 29/06/2026 (2ª-feira) → 28/06/2026.

> `MAE_DE_DEUS` aponta para `criarData(ano, 0, 1)` (1º/jan do ano civil em geração,
> pois a tabela `Calendario` é por data civil).

## Análise do diretório de regras (`docs/calendario-liturgico-brasil.md`)

Fonte: "Diretório e Regras do Ano Litúrgico (Rito Romano no Brasil) — Versão Definitiva".
Confronto com o estado atual. **Todos os itens abaixo foram aplicados:**

### a) Identificadores novos (datas móveis) — ✅ aplicado
| Identificador | Data | Grau (aplicado) |
|---|---|---|
| `MAE_DA_IGREJA` | Segunda pós-Pentecostes (P + 1) | Memória obrigatória → `ordemDestaque` 40 |
| `JESUS_SUMO_SACERDOTE` | Quinta pós-Pentecostes (P + 4) | Festa do Senhor no Brasil → `ordemDestaque` 50 |

Adicionados em `IDENTIFICADORES_MOVEIS`, no `mapIdentificadoresPorData` e no seed.

### b) Seed: `dataFixa` em desacordo com as regras do Brasil — ✅ aplicado
Removidas as `dataFixa` de celebrações que no Brasil são móveis/transferidas
(agora resolvidas por `identificador`):
- `Epifania do Senhor` → `EPIFANIA` (sem `dataFixa` 01-06).
- `Santos Pedro e Paulo, apóstolos` → `SAO_PEDRO_E_SAO_PAULO`.
- `Assunção de Nossa Senhora` → `ASSUNCAO`.
- `Todos os Santos` → `TODOS_OS_SANTOS`.
- Demais móveis receberam `identificador`; `ordemDestaque` atribuído às principais.

### c) Semana do Tempo Comum — 2ª parte (regra regressiva) — ✅ aplicado
Cristo Rei é **sempre a 34ª semana**; a 2ª parte é calculada regressivamente
(semana do reinício = 34 − nº de domingos até Cristo Rei). Corrige o desvio do
antigo v1 (2026 terminava na 33ª).

### d) Precedência/transferência — ✅ sem mudança
- A tabela de precedência do diretório **coincide** com `PRIORIDADES_LITURGICAS`
  em `constants/liturgia.ts` (100 a 10).
- Regra de transferência (seção 7): solenidade de santo em domingo de Advento/
  Quaresma/Páscoa → transfere para o primeiro dia livre (segunda); **exceções**:
  São José (19/03) e Anunciação (25/03), além de Semana Santa e Oitava da Páscoa.
  Como o sistema associa **múltiplos** dias à mesma data (`findMany`), a "primazia"
  é resolvida por `ordemDestaque` na UI. Transferência *física* de associação fica
  para evolução futura.

### e) Pequenos desvios de dados no seed (baixa prioridade)
- `Santa Brígida` está cadastrada em `02-01` no seed; o diretório traz Santa Brígida
  (religiosa) em **23/07** (facultativa). Corrigir quando revisar a base de festas.
- O seed não contém todas as memórias/festas do diretório (~400 registros) — é
  proposital (só as relevantes p/ música). O restante pode ser cadastrado pelo admin
  ou num futuro seed completo.

### f) `DOMINGO_PALAVRA_DE_DEUS`
É **tema** do 3º domingo do Tempo Comum, sem dia litúrgico próprio → o identificador
fica **reservado** no mapa, e a data resolve pela semana normalmente.

## Resultado

- Motor **único** em `server/utils/liturgical-calendar.ts` (v2 removida).
- Rotas finas (sem gerador duplicado) e sem artefatos de debug.
- Seed idempotente que **atualiza identificadores** em bancos existentes
  (`npm run db:seed`).
- Testes (banco temporário) **2024–2030**: Páscoa, Epifania, transferências,
  Cristo Rei = 34ª semana e identificadores todos validados. Build OK.

## Operação no banco existente (para aplicar a correção)

1. Aplicar a migration: `npx prisma migrate deploy` (cria coluna `identificador`).
2. Rodar o seed para preencher identificadores: `npm run db:seed` (idempotente).
3. **Resetar os anos** no admin (`/admin/calendario`) para regenerar a tabela
   `Calendario` com o novo mapeamento.

## Regras de validação ao testar

- Cada dia deve pertencer a **exatamente um tempo**.
- Solenidades móveis devem cair no dia correto (ex.: Corpus Christi em quinta).
- Datas fixas que coincidem com solenidades móveis devem ter **ambos** os dias
  associados (findMany).
- Transferências brasileiras (Pedro/Paulo, Assunção, Todos os Santos) no **domingo mais próximo**.
