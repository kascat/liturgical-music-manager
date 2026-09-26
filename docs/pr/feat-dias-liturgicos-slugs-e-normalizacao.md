# feat: normalização dos dias litúrgicos (slug, dataset canônico, transferências)

## Descrição

Normaliza o calendário de dias litúrgicos do sistema, tomando como **fonte de verdade** o
diretório validado em `docs/liturgia/` (234 datas fixas + 21 móveis + estruturais de
tempos/férias/oitavas). Antes, a tabela `DiasLiturgicos` tinha uma referência antiga,
nomes com variantes pt-PT, dias mesclados no mesmo registro, `identificador` como código de
datas móveis e cores quase todas nulas.

Principais mudanças:

- **Dataset canônico:** `docs/liturgia/dias-liturgicos.csv` (**629** dias = 233 fixos +
  15 móveis + 381 estruturais), com `slug`/`tipo`/`nome`/`grau`/`cor`/`tempo`/`regra`.
  Gerado por `scripts/gerar-dados-dias-liturgicos.ts`, que também produz
  `prisma/referencia-dias-liturgicos.ts` (fonte do seed/`db:sync`).
- **Schema:** `DiasLiturgicos.slug` **único e estável** (chave e código de resolução das
  datas móveis), `tipo` (`fixo|movel|estrutural`) e `regra`; o antigo `identificador` foi
  **removido** (2 migrations).
- **Seed/sync** reescritos para **upsert por slug** (não-destrutivo; cria semanas e dias
  faltantes sem deletar, preservando vínculos de cantos).
- **Reconciliação de banco legado:** `scripts/normalizar-dias-liturgicos.ts` casa cada dia
  com o dataset (`identificador` → `dataFixa` → `semana+diaSemana` → nome/aliases), preenche
  `slug`, roda o upsert e remapeia/preserva `CantoDia`, gerando
  `docs/liturgia/reconciliacao-cantos.md`.
- **Motor:** datas móveis resolvidas por **slug** (`mapSlugsPorData`), `SLUGS_MOVEIS` em
  `constants/liturgia.ts`; **transferências corrigidas para “domingo seguinte”** (São Pedro
  e Paulo em 2ª-feira → domingo anterior; Todos os Santos em sábado → permanece em 01/11);
  removidos `JESUS_SUMO_SACERDOTE` e `DOMINGO_PALAVRA_DE_DEUS`.
- **Cores:** cor própria preenchida; override de estação (`corEfetiva`) aplica violeta a
  memórias em Advento/Quaresma; domingos estruturais ganham prioridade (60/85) para a
  memória no domingo ser exibida sem virar título.
- **Validação:** `scripts/validar-calendario.ts` regenera 2024–2030 e confere cada dia
  canônico. O banco legado de produção foi reconciliado preservando **137 `CantoDia`**.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [x] `refactor` — refatoração sem mudança de comportamento
- [x] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- **Banco/migrations:** `prisma/schema.prisma`,
  `prisma/migrations/20260925233000_dias_slug_tipo_regra/`,
  `prisma/migrations/20260925234500_dias_slug_unico_remove_identificador/`,
  `prisma/seed.ts`, `prisma/upsert-dias-referencia.ts`,
  `prisma/referencia-dias-liturgicos.ts` (gerado).
- **Dataset/scripts:** `docs/liturgia/dias-liturgicos.csv`,
  `scripts/gerar-dados-dias-liturgicos.ts`, `scripts/sync-dias-liturgicos.ts`,
  `scripts/normalizar-dias-liturgicos.ts`, `scripts/validar-calendario.ts`,
  `scripts/test-liturgical-calendar.ts`, `package.json` (`db:normalizar`).
- **Motor/constantes:** `server/utils/liturgical-calendar.ts`, `constants/liturgia.ts`,
  `server/api/dia/cantos.get.ts`, `server/api/calendario/mes.get.ts`.
- **Admin/API:** `pages/admin/dias/index.vue` (sem o campo identificador),
  `server/api/admin/dias/index.ts`, `server/api/admin/dias/[id].ts` (`slug`/`tipo`/`regra`).
- **Docs:** `AGENTS.md`, `docs/banco-de-dados.md`, `docs/calendario-liturgico.md`,
  `docs/calendario-liturgico-brasil.md`, `docs/frontend.md`, `docs/api/admin.md`,
  `docs/arquitetura.md`, `docs/operacoes.md`, `docs/estado-atual.md`, `docs/plans/roadmap.md`
  e o plano concluído `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md`
  (próxima etapa em `docs/plans/conteudo-liturgico-por-dia.md`).

## Como testar

1. Testes leves (sem build):
   ```bash
   npm run test:liturgical       # 218 verificações (inclui transferências/Epifania/Natal)
   npm run test:regras-cantos    # regra de Glória/Creio
   ```
2. Validação do calendário (dev, regenera 2024–2030):
   ```bash
   npx tsx --tsconfig .nuxt/tsconfig.json scripts/validar-calendario.ts
   ```
3. Build: `npm run build`.
4. Banco **novo**: `prisma migrate deploy` + `npm run db:seed` → 629 dias / 54 semanas.
   Banco **existente (já normalizado)**: `npm run db:sync` deve reportar 629 inalterados.
   Banco **legado** (com `identificador`): seguir `docs/operacoes.md` → “Migrar banco legado
   para o schema normalizado (one-off)” (fase 1 → `npm run db:normalizar` → fase 2).
5. Conferir datas-chave na `/dia/[data]`:
   - São Pedro e Paulo 2026-06-28 (2ª-feira → domingo anterior) e 2027-07-04 (ter → seguinte);
   - Todos os Santos 2025-11-01 (sábado → permanece) e 2029-11-04 (qui → seguinte);
   - Finados 2025-11-02 (Solenidade, roxo) e São José 2028-03-20/Anunciação 2029-04-09
     (transferências de solenidades fixas);
   - Memória no domingo: 2026-06-28 mostra Santo Ireneu como subtítulo, com o domingo/SPP
     como principal; memória em Quaresma (ex.: 2026-03-07) usa a cor do tempo.

## Checklist

- [x] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

<!-- Ex.: Closes #123 -->
