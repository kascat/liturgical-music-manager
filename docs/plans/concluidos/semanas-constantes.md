# Plano: Semanas litúrgicas como constantes (enum/slug) em vez de tabela

**Status:** ✅ concluído — implementado (ver §6).
**Área:** `prisma/schema.prisma`, `constants/liturgia.ts`, `prisma/upsert-dias-referencia.ts`,
`scripts/normalizar-semanas.ts`, rotas admin/day e UI.

> Motivação: a tabela de semanas **não muda** (conjunto canônico e finito). Hoje ela tem
> `id` autoincremento, `nome`, `numero`, `tempo`. Sabemos sua composição por
> `(tempo, numero)`. Converter para um **identificador fixo** dispensa API/CRUD e reduz
> ambiguidade nos vínculos (`DiasLiturgicos.semanaId`, `CantoSemana.semanaId`).

---

## 1. Situação atual

- `SemanasLiturgicas { id Int @id @default(autoincrement()), nome, numero Int?, tempo }`
  (`prisma/schema.prisma:22`).
- Chave natural de fato: **`(tempo, numero)`** — `guarantirSemana()` faz
  `findFirst({ tempo, numero })` e cria se não existir (`prisma/upsert-dias-referencia.ts:38`).
- Vínculos:
  - `DiasLiturgicos.semanaId Int?` (muitos dias → 1 semana; `null` = dia avulso).
  - `CantoSemana { cantoId, semanaId }` (N:N canto ↔ semana).
- Consumidores do `semanaId`/tabela:
  - Rotas: `server/api/admin/semanas*`, `server/api/admin/cantos/[id].ts`,
    `server/api/admin/cantos/index.ts`, `server/api/admin/dias/index.ts`,
    `server/api/admin/dias/[id].ts`, `server/api/cantos/[id].ts`,
    `server/api/dia/cantos.get.ts`, `server/utils/liturgical-calendar.ts`.
  - UI: `pages/admin/dias/index.vue` (select de semanas via `useFetch('/api/admin/semanas')`),
    `pages/admin/cantos/[id].vue` (vínculo de cantos com semanas).
  - Scripts/seed: `prisma/upsert-dias-referencia.ts`,
    `scripts/normalizar-dias-liturgicos.ts`.
- Universo finito (definido pelo dataset): Advento (1–4), Natal (2 faixas: antes/depois da
  Epifania), Quaresma (1–6, incl. Semana Santa), Páscoa (1–8, oitava), Tempo Comum (1–34).

## 2. Opções avaliadas

### Opção A — Constantes mantendo os **mesmos inteiros** (`id`)
- Definir `SEMANAS: { id, nome, numero, tempo }[]` em `constants/liturgia.ts`, com IDs
  fixos iguais aos atuais.
- Schema **não muda** (`id`, FKs continuam `Int`); o seed passa a criar semanas com **ID
  explícito** e o select é alimentado pelas constantes (sem endpoint).
- **Prós:** migração mínima (sem mudar schema/FKs); menos arquivos tocados.
- **Contras:** **frágil** — depende de o autoincremento/ordem de criação bater com a
  constante; em banco novo (ou após recriar a tabela) os IDs podem divergir e os vínculos
  apontam para a semana errada. IDs numéricos não são autoexplicativos.

### Opção B — Converter para **slug** (recomendada ✅)
- Chave estável em texto, ex.: `advento-1`, `advento-4`, `natal-antes-epifania`,
  `natal-depois-epifania`, `quaresma-6`, `pascoa-1`…`pascoa-8`, `tempo-comum-25`.
- Elimina a tabela: `DiasLiturgicos.semanaId Int?` → `semanaSlug String?`;
  `CantoSemana.semanaId` → `semanaSlug String`. As semanas viram
  **constantes** (`SEMANAS` com `slug`/`nome`/`numero`/`tempo`) e o `nome` é derivável.
- **Prós:** estável e legível; **coerente com o padrão já adotado** em
  `DiasLiturgicos.slug` (migração anterior); dispensa endpoint/CRUD de semanas; independe de
  autoincremento. Filtros/joins por string simples no SQLite.
- **Contras:** migração maior (novo campo + script de conversão + atualizar ~10 arquivos);
  perda do FK formal (SQLite já não aplica FK por padrão — impacto baixo).
- Alternativa intermediária: **manter a tabela** mas adicionar `slug @unique` e trocar os
  vínculos para `semanaSlug`. Mesmo esforço de vínculos, porém mantém a tabela (útil se um
  dia houver CRUD). **❓** decidir se a tabela permanece ou é removida.

## 3. Recomendação

**Opção B (slug)**, seguindo a migração de `DiasLiturgicos` → `slug`. Se o custo precisar
ser menor no curto prazo, a **intermediária** (tabela + `slug`) entrega a estabilidade dos
vínculos sem eliminar o CRUD. A Opção A só se justifica se a intenção for tocar o mínimo
possível e nunca recriar a tabela — o que não é garantido.

## 4. Esforço estimado (Opção B)

1. **Schema + migration** (`semanas_slug`): `SemanasLiturgicas.slug @unique`;
   `DiasLiturgicos.semanaSlug String?`; `CantoSemana.semanaSlug String`.
2. **Script de conversão** (novo `scripts/migrar-semanas-para-slug.ts`): mapear
   `(tempo, numero)` → slug, preencher `semanaSlug` em dias e cantos, remover colunas
   antigas. Rodar antes de deploy.
3. **Constantes**: `SEMANAS` em `constants/liturgia.ts` (+ helpers
   `semanaLabel(slug)`, `semanaNome(slug)`).
4. **Seed/upsert**: `garantirSemana` deixa de criar linhas; só resolve o slug.
5. **Rotas/UI**: trocar `semanaId`→`semanaSlug` em todas as rotas/consumidores listados na
   §1; select do admin passa a usar as constantes (remover/ajustar
   `/api/admin/semanas`).
6. **Docs/tests**: `docs/banco-de-dados.md`, `docs/frontend.md`, `docs/api/**`;
   rodar `npm run build` e `test:liturgical`/`test:regras-cantos`.

> Ordem de grandeza: ~10–13 arquivos + 1 migration + 1 script. Mudança de schema sensível →
> precisa de backup do `.db` (`/admin/backup`) e de reset/regeneração do calendário.

## 5. Decisões tomadas

- **Tabela removida** (`SemanasLiturgicas` e `CantoSemana`) — semanas como constantes.
- Slug simples: `tempo_comum` → `tempo-comum-25`; Natal → `natal-antes-epifania` /
  `natal-depois-epifania`. Não depende do ano litúrgico.
- O vínculo canto×semana foi para uma **coluna JSON** `Canto.semanas` (padrão
  `genericoTempos`), não para uma tabela intermediária.

---

## 6. Implementado ✅

- `constants/liturgia.ts`: `SEMANAS`, `SEMANA_LABELS`, `semanaSlug(tempo, numero)`,
  `semanaLabel(slug)`, `semanaTempo(slug)`.
- `prisma/schema.prisma`: removidos `SemanasLiturgicas` e `CantoSemana`;
  `DiasLiturgicos.semanaSlug String?`; `Canto.semanas String @default("[]")`.
- Migration `20260929130000_semanas_slug_e_canto_semanas`: adiciona os campos, faz o
  **backfill** dos dados legados (dias e cantos) via SQL e remove as estruturas antigas
  (roda sozinha no `migrate deploy`).
- `scripts/normalizar-semanas.ts` + `npm run db:normalizar-semanas`: valida/normaliza
  `DiasLiturgicos.semanaSlug` e `Canto.semanas` (idempotente). Roda no
  `docker-entrypoint.sh` e no `docker-compose.dev.yml` após o migrate.
- Rotas: `admin/dias`, `admin/cantos`, `cantos/[id]`, `dia/cantos` ajustadas; rota
  `admin/semanas` removida. UI admin (`dias`/`cantos`) usa as constantes.
- Seed/upsert (`prisma/upsert-dias-referencia.ts`) e motor (`liturgical-calendar.ts`) usam
  `semanaSlug`. Testes (`test:liturgical`, `test:regras-cantos`) e `npm run build` OK.
- Docs atualizados: `banco-de-dados`, `arquitetura`, `calendario-liturgico`, `api/**`,
  `estado-atual`, `AGENTS.md`.
