---
description: Retoma a expansão da liturgia por FALTANTES (gap-fill por dia litúrgico) — NÃO é o sweep dia-a-dia
---

Vamos seguir a **expansão da liturgia por faltantes** (gap-fill por dia litúrgico) — **NÃO** o
sweep dia-a-dia.

**Não use** a skill `extrair-liturgia-pt` nem os comandos `/continuar-liturgia` / `/liturgia`
(esses são do sweep cronológico legado, que está **pausado** para QA).

1. Leia o plano `docs/plans/conteudo-liturgico-faltantes.md` e a §16 de
   `docs/liturgia/conteudo/INSTRUCOES.md`.
2. **Fontes (não confundir):** conteúdo = os ARQUIVOS `docs/liturgia/conteudo/dias/<slug>.json`
   (cobertura/faltantes medidos **neles**); texto = HTML
   `data/liturgia/conteudo/pocketterco-html/AAAA-MM-DD.html`; calendário (datas, `ciclo`,
   `ferial`, dia-título) = DB `DiasLiturgicos`+`Calendario`. **Nunca** usar a tabela
   `DiaConteudo` nem `dias-conteudo.csv`/`pocketterco-json/` (import antigo por script).
3. **Comece pela Fase 0:** crie (se não existir) e rode `scripts/liturgia-faltantes.ts`, gerando
   `docs/liturgia/conteudo/FALTANTES.md` (+ `.csv`) com os faltantes e as **datas candidatas**
   (ano com ciclo/ferial correto, `html=sim` **e sendo dia-título**). Classifique cada dia em
   `completo | parcial | gap-real | nao-ocorre-no-ciclo | sem-conteudo-proprio | formulario-ausente`.
4. **Mostre a worklist ao dono ANTES da Fase 1.** Depois da aprovação, execute a Fase 1 em
   **Modo A (subagentes, faixas disjuntas)** com **checkpoint por slug** (marker em
   `docs/liturgia/conteudo/_progresso-slugs/<slug>.json`); os subagentes não editam
   `PROGRESSO.md`/`PENDENCIAS.md`.
5. Ao parar, informe o progresso e as pendências novas. **Não faça commit.**
