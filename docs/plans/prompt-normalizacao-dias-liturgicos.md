# PROMPT para nova sessão — Normalizar dias litúrgicos (slugs), regras e cantos

> Copie o bloco abaixo e cole como primeira mensagem na nova sessão.
> Ele é autossuficiente: aponta os arquivos que contêm todo o contexto e o plano.

---

**Tarefa:** desenvolver e normalizar todo o calendário de dias litúrgicos do sistema
(slugs, regras de datas móveis, cores/tempos) e preservar as associações de cantos.

**Leia primeiro, nesta ordem (fonte de contexto):**
1. `AGENTS.md`
2. `docs/liturgia/README.md`
3. `docs/liturgia/calendario-liturgico-geral.md`
4. `docs/liturgia/dias-fixos.csv` (234 datas fixas) e `docs/liturgia/dias-moveis.csv` (21 móveis)
5. `docs/liturgia/verificacao-cnbb-pocketterco.md`
6. `docs/plans/dias-liturgicos-slugs-e-normalizacao.md` → **execute as seções 1 a 13**
   deste plano. A **§14** é só o **contexto/handoff** (o que existe, decisões, ordem) e a
   **§15** é **design futuro** (conteúdo litúrgico) — **não implementar a §15 agora**.

**Base de verdade:** `docs/liturgia/` (corrige o restante do sistema).

**Decisões travadas (não reabrir sem motivo):**
- Vínculo canto↔dia: manter `CantoDia.diaId` + **`slug` único e estável** em `DiasLiturgicos` (opção A).
- Slug de dias de semana: `{tempo}-s{n}-{dia}` (ex.: `tc-s25-qua`).
- `tempo` = nulo nos santos; só em estruturais/domingos/tempos.
- `cor` = cor própria + override de estação no motor/UI.
- Memórias no domingo: **exibir** (sem omissão).
- Finados (02/11) = **Solenidade**.
- Nomes **pt-BR, separados** (um registro por celebração, como no `.ics`).
- **Sem coluna `identificador`**: o `slug` é o código de resolução das datas móveis.
- `tipo` = sistema (`fixo|movel|estrutural`); `grau` = conteúdo; `regra` = documentação.

**Entregáveis:**
- `docs/liturgia/dias-liturgicos.csv` (dataset canônico: fixos + móveis + estruturais, com slug/regra).
- Migration: `DiasLiturgicos.slug @unique` (+ `tipo`, `regra`), remoção de `identificador`.
- Seed/sync (`prisma/upsert-dias-referencia.ts`) lendo o CSV, não-destrutivo, por slug.
- Script de reconciliação (`scripts/normalizar-dias-liturgicos.ts`) + relatório
  `docs/liturgia/reconciliacao-cantos.md`.
- Motor corrigido (`server/utils/liturgical-calendar.ts`) e `constants/liturgia.ts`
  (`SLUGS_MOVEIS`).
- Validacão: regerar 2025–2029 e comparar com `docs/liturgia`; `npm run test:liturgical`,
  `npm run test:regras-cantos`, `npm run build`.

**Ordem de execução (checklist):**
1. Gerar `docs/liturgia/dias-liturgicos.csv` (fixos + móveis + estruturais, com slug/regra).
2. Backup de `data/liturgy.db`; migration `slug @unique` (+ `tipo`/`regra`), remover `identificador`.
3. Reescrever `prisma/upsert-dias-referencia.ts` para ler o CSV (upsert por slug, não-destrutivo).
4. Rodar `scripts/normalizar-dias-liturgicos.ts` (reconciliar os 596 dias + 136 `CantoDia`)
   e gerar `docs/liturgia/reconciliacao-cantos.md`.
5. Corrigir o motor (`mapSlugsPorData`, transferências) e `constants/liturgia.ts` (`SLUGS_MOVEIS`).
6. Preencher `cor`/`grau`/`tempo` e ajustar UI (override de estação).
7. Regerar 2025–2029 e comparar com `docs/liturgia`; rodar testes e `npm run build`.

**Restrições:**
- **Não** alterar nada em `docs/planejamento-sistema-escalas/`.
- **Backup** de `data/liturgy.db` antes de qualquer migration destrutiva.
- Rotas de escrita continuam exigindo `requireAuth`.

**Ao concluir:** atualizar `docs/estado-atual.md` e, se o plano for totalmente concluído,
marcá-lo como ✅ e movê-lo para `docs/plans/concluidos/`.

**Importante (não esquecer):** o modelo final deve **suportar** guardar leituras, salmos,
antífonas e orações de cada dia por **ciclo A/B/C** e **ferial I/II** (e por
solenidade/festa). O design já está no **§15** do plano (`DiaConteudo`) — mantenha a
possibilidade (dia ano-independente + tabela de conteúdo por ciclo) mesmo que a
implementação do conteúdo fique para depois.

---

> Fora de escopo (anotado, futuro): crawl completo do `pocketterco` para antífonas/leituras.
