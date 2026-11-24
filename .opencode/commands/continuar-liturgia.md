---
description: "[LEGADO/QA] Sweep dia-a-dia da liturgia do PT a partir do proxima_data. O modo atual é por faltantes (/faltantes)."
---

> ⚠️ **Este é o SWEEP dia-a-dia (legado), hoje PAUSADO.** O **modo atual** é a **expansão por
> faltantes (gap-fill por dia litúrgico)**: use **`/faltantes`** e o plano
> `docs/plans/conteudo-liturgico-faltantes.md`. Só use este comando se o dono pedir
> **explicitamente** para retomar o sweep (QA).

Retome a extração da liturgia do Pocket Terço seguindo o processo do repositório.

1. Leia `docs/liturgia/conteudo/INSTRUCOES.md` (inteiro; **atenção à §15** — modos de execução e
   checkpoint por dia) e `docs/liturgia/conteudo/PROGRESSO.md` (seção **Estado**).
2. Retome a partir do `proxima_data` do `PROGRESSO.md` (não invente outra data). Confirme os
   markers de checkpoint com:
   `npx tsx scripts/liturgia-progresso.ts --inicio <proxima_data> --texto` (direção decrescente).
3. **ANTES de começar, pergunte ao dono qual modo usar**: (A) subagentes ou (B) sessão única.
4. Processe o lote (padrão **500 dias**, direção decrescente) com **checkpoint por dia**:
   grave os `<slug>.json` do dia e, **por último**, o marker
   `docs/liturgia/conteudo/_progresso/<AAAA-MM-DD>.json`. No Modo B, atualize também
   `PROGRESSO.md`/`PENDENCIAS.md` a cada dia. Assim, se a cota/crédito acabar no meio, nada
   fica pela metade. A confiabilidade/associação dia↔conteúdo é a mesma nos dois modos.
5. Ao terminar ou parar, informe o `proxima_data` final, quantos dias processou e as pendências
   novas. **Não faça commit.**
