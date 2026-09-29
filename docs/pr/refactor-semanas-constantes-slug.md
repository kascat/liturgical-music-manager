<!--
  Template de Pull Request do Canto Sacro.
-->

## Descrição

Converte as **semanas litúrgicas** de tabela para **constantes com slug** (`SEMANAS` em
`constants/liturgia.ts`) e move o vínculo canto×semana para uma **coluna JSON**
(`Canto.semanas`), no padrão de `genericoTempos`. Motivação: as semanas são um conjunto
canônico e finito; a tabela usava `id` autoincremento (frágil nos vínculos — no banco os
IDs estavam fora de ordem) e havia uma tabela intermediária desnecessária (`CantoSemana`).

A normalização dos dados **é feita na própria migration** (backfill antes de remover as
tabelas antigas), então o deploy já fica correto — o script `db:normalizar-semanas` é uma
rede de segurança idempotente que roda no entrypoint.

Também consolida anotações de backlog em `docs/plans/`: visual do calendário + form de dias
litúrgicos, carregar mais cantos por momento e conteúdo litúrgico por dia (leituras A/B/C e
ferial par/ímpar, Comum dos santos, vínculo do canto por Comum/par-ímpar, momento Preces).

## Tipo de mudança

- [ ] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [x] `refactor` — refatoração sem mudança de comportamento
- [x] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- **Prisma**: `prisma/schema.prisma`; migration
  `20260929130000_semanas_slug_e_canto_semanas` (adiciona campos, backfill e dropa
  `SemanasLiturgicas`/`CantoSemana`). `DiasLiturgicos.semanaId` → `semanaSlug` (string);
  `Canto.semanas` (JSON de slugs).
- **Constantes**: `constants/liturgia.ts` (`SEMANAS`, `SEMANA_LABELS`, `semanaSlug`,
  `semanaLabel`, `semanaTempo`).
- **Scripts/seed**: `scripts/normalizar-semanas.ts` (novo), `prisma/upsert-dias-referencia.ts`,
  `prisma/seed.ts`, `scripts/normalizar-dias-liturgicos.ts`.
- **API**: `server/api/admin/dias/**`, `server/api/admin/cantos/**`,
  `server/api/cantos/[id].ts`, `server/api/dia/cantos.get.ts`,
  `server/utils/liturgical-calendar.ts`; rota `server/api/admin/semanas/index.ts` **removida**.
- **UI admin**: `pages/admin/dias/index.vue`, `pages/admin/cantos/[id].vue`.
- **Infra**: `docker-entrypoint.sh`, `docker-compose.dev.yml`, `package.json`.
- **Docs**: `AGENTS.md`, `docs/banco-de-dados.md`, `docs/arquitetura.md`,
  `docs/calendario-liturgico.md`, `docs/api/**`, `docs/estado-atual.md`, `docs/plans/**`.

## Como testar

1. `npm run test:liturgical` e `npm run test:regras-cantos`.
2. Migração: `prisma migrate deploy` (faz o backfill dos dados legados) e
   `npm run db:normalizar-semanas` (idempotente — 0 correções em banco já migrado).
3. `npm run db:seed` (idempotente — 0 alterações).
4. No admin: o form de canto exibe o select de semanas (constantes) e salva `semanas`;
   o form de dia usa `semanaSlug`.
5. `GET /api/dia/cantos?data=YYYY-MM-DD`: os cantos de semana aparecem com a tag da semana.
6. `npm run build`.

## Checklist

- [x] Validei localmente (`npm run build` + testes leves)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

- Conclui o plano `docs/plans/concluidos/semanas-constantes.md`.
- Anotações relacionadas em `docs/plans/calendario-visual-e-form-dias.md`,
  `docs/plans/dia-carregar-mais-cantos.md` e `docs/plans/conteudo-liturgico-por-dia.md`.
