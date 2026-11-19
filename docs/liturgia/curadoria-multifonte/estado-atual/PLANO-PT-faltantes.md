# Plano — Expansão da liturgia por FALTANTES (gap-fill por dia litúrgico)

> **Status:** ✅ aprovado em 2026-10-10. **É a forma primária** de completar conteúdo a partir
> de agora. O **sweep cronológico** (data a data) fica **pausado**, reservado para **QA**.
>
> Dono aprovou: híbrido (gap-fill agora; sweep só para QA), criação do script determinístico,
> marcar memórias facultativas/artefatos como "sem conteúdo próprio", manter formulários
> ausentes como pendência, incluir validador + reconciliação, e executar a Fase 1 em **Modo A
> (subagentes)**.
>
> Documento operacional irmão: `regras/10-processo-extracao-pt.md` §16. Ledger de retomada:
> `estado-atual/FALTANTES.md` (gerado na Fase 0).
>
> **✅ Executado (2026-10-15) — ver [`estado-atual/HANDOFF-GAPFILL.md`](estado-atual/HANDOFF-GAPFILL.md).**
> Fases 0–2 concluídas **em staging** (`dias-v2`, clone; original intocado). 131 gaps de dimensão
> preenchidos + **35 canônicos ausentes criados** (bug do worklist corrigido). Staging final:
> 498 canônicos, **0 gap-real**, validador **0 erros**. Restam: swap `dias-v2`→`dias`, normalização
> do campo `variante`, 6 formulários (2ª fonte) e import ao BD.

---

## 1. Contexto e decisão

Até aqui a extração da liturgia do Pocket Terço (PT) foi feita **IA dia a dia** (leitura do
HTML → interpretação → decisão do dia litúrgico → gravação do canônico). É **confiável**, mas
**custosa**: o sweep varre **todas** as datas, inclusive centenas de dias cujo dia litúrgico
já está preenchido (só re-adiciona `evidencias` de outro ano).

Como já há **boa parte preenchida**, passamos a:

1. **Detectar o que falta** (canônico ausente, ciclo A/B/C ausente, ferial I/II ausente);
2. **Buscar só isso** na fonte HTML, nas **datas correspondentes àquele dia litúrgico** em
   outros anos;
3. **Garantir a associação** conferindo que a data escolhida realmente celebra aquele dia
   (dia-título), pulando para outro ano quando a data estiver deslocada por prioridade
   litúrgica;
4. Marcar como "sem conteúdo próprio" o que a fonte não traz (memórias facultativas,
   artefatos, formulários ausentes).

O sweep dia-a-dia **não é abandonado** como conceito: ele continua sendo a forma de **auditar**
conteúdo já gravado (reconciliação dirigida) e fica disponível para QA.

---

## 2. Princípio de fontes (CRÍTICO)

| Uso | Fonte | Observação |
|---|---|---|
| **Conteúdo (o que a IA extraiu)** | `dados/dias/<slug>.json` | Fonte de verdade do canônico. **Cobertura/faltantes são medidos aqui.** |
| **Texto litúrgico** | HTML `dados/fontes/pocketterco/html/YYYY-MM-DD.html` | Sempre o HTML do PT. |
| **Calendário** (quando o dia ocorre, `ciclo`/`ferial`, dia-título) | DB `DiasLiturgicos` + `Calendario` (motor) | Saída do motor, não é conteúdo. É o mesmo que `sistema/scripts/liturgia-info.ts` usa. |
| ~~Tabela `DiaConteudo` / `dias-conteudo.csv` / `pocketterco-json/`~~ | ❌ NÃO USAR | Conteúdo do **import antigo por script** (INSTRUCOES §1.1). Histórico apenas. |

> **Regra:** a Fase 0 **não lê `DiaConteudo`**. Analisa os canônicos (arquivos), o calendário
> (DB) e o HTML.

---

## 3. Reorganização do diretório (feita)

Os JSONs de dia foram movidos para uma subpasta, deixando os arquivos de organização no topo:

```
dados/
├── dias/<slug>.json        ← 463 canônicos (um por dia litúrgico)
├── regras/10-processo-extracao-pt.md           ← processo (§16 = modo por faltantes)
├── estado-atual/PROGRESSO-PT.md            ← ledger do sweep (pausado)
├── estado-atual/PENDENCIAS-PT.md
├── regras/11-chaves-canonico-v2.md
├── estado-atual/RUNBOOK-SUBAGENTES.md   ← protocolo do sweep (Modo A)
├── estado-atual/FALTANTES.md            ← (a criar na Fase 0) ledger do gap-fill
├── estado-atual/TEMPLATE-v2.json
└── _progresso/             ← markers do sweep (data a data)
```

Scripts ajustados: `sistema/scripts/liturgia-info.ts` (`CANON_DIR`), `sistema/scripts/liturgia-assemble-feria.mjs`
(`CANON`). Docs/AGENTS/skill atualizados para o novo caminho.

---

## 4. Diagnóstico (medido em 2026-10-10)

- **646 dias** em `DiasLiturgicos`; **463 canônicos**.
- **Fontes por ciclo/ferial** (HTML presente em 2021–2026):
  - **A**: 2023 (ferial I) · 2026 (ferial II)
  - **B**: 2021 (ferial I) · 2024 (ferial II)
  - **C**: 2022 (ferial II) · 2025 (ferial I)
  → dá para achar qualquer ciclo/ferial faltante em 2021–2024.
- **Faltantes:**
  - **26 férias/domingos estruturais** com ocorrência real (gap real) — ex.: `adv-s2-seg`,
    `tc-s9-dom`, `tc-s13-dom`, `tc-s20-dom`, `tc-s24-seg`, `tc-s27-ter`, `tc-s28-dom`,
    `tc-s30-ter`, `tc-s31-dom`, `tc-s32-dom`, `tc-s33-sex`, `adv-d21`, `nat-antes-epif-*`.
  - **9 fixos relevantes** (Festas/Memórias) — ex.: `conversao-de-sao-paulo-apostolo`,
    `santo-andre-apostolo`, `sao-joao-da-cruz-...`, `sao-policarpo-...`,
    `santos-inocentes-martires`, etc.
  - **34 domingos** sem A/B/C completo (falta sobretudo **B**).
  - **107 férias do TC** sem I/II completo.
  - **123 memórias facultativas** sem texto próprio no PT → **sem conteúdo próprio** (ignorar).
  - **19 artefatos/deslocados** nunca "dia-título" (`pas-s8-*`, `adv-s4-*`, `tc-s1-dom`,
    `tc-s34-dom`, `nat-oitava-d*`) → **sem conteúdo próprio** (ignorar/marcar).
  - **6 formulários ausentes no PT** (Vigília/Aurora do Natal, vigílias de solenidades) →
    **pendência** para 2ª fonte.
- **Alvo acionável ≈ 176 gaps** ⇒ ~250–400 leituras de HTML.
- **Sweep restante** (`2025-01-26 → 2021-01-01`) ≈ **1.486 datas**. Ou seja, o gap-fill é
  **~10–20× mais barato** com a mesma confiabilidade.

---

## 5. Fases

### Fase 0 — Worklist determinística (sem IA) — ✅ implementada (2026-10-15)

Script **`sistema/scripts/liturgia-faltantes.ts`** (`npm run liturgia:faltantes`; usa `sistema/utils/liturgia.ts`; não
depende de IA). Gera `estado-atual/FALTANTES.md` + `estado-atual/FALTANTES.csv`. Medido: 646 dias, 463
canônicos → 131 gap-real, 6 formulário-ausente, 44 nao-ocorre-no-ciclo, 142 sem-conteudo-proprio,
323 completo. A exigência de dimensão cobre domingos estruturais (A/B/C) e férias do TC (I/II);
móveis/fixos ficam para o validador (evita falso positivo).

1. Lê os canônicos `dados/dias/*.json`.
2. Lê o **calendário** no DB (`DiasLiturgicos` + `Calendario`) — **nunca `DiaConteudo`**.
3. Para cada dia, calcula a **cobertura esperada** e compara com o que existe:
   - Domingos/solemnidades móveis: leitura/salmo/2ª leitura/aclamação/evangelho por **A/B/C**;
   - Férias do TC: leitura/salmo por **I/II**;
   - resto: `*`.
4. Lista **datas candidatas** por dimensão faltante: ano com `anoLiturgico`/`anoParImpar`
   corretos, `html=sim`, **e em que o slug é o dia-título** (maior `ordemDestaque`).
5. Classifica: `completo | parcial | gap-real | nao-ocorre-no-ciclo | sem-conteudo-proprio |
   formulario-ausente`.
6. Grava **`estado-atual/FALTANTES.md`** (+ `.csv`) — passa a ser o **ledger de
   retomada**.

> A checagem de **dia-título** é o que evita "pegar o dia errado" quando a data está deslocada
> por prioridade (transferências, solenidades que vencem o domingo etc.). Se o slug **nunca**
> for título em nenhum ano, é `nao-ocorre-no-ciclo`/`sem-conteudo-proprio` (não se inventa).

### Fase 1 — Preencher gaps (IA, Modo A — subagentes)

- Orquestrador divide a worklist em **faixas disjuntas** de dias (~8–12).
- Cada subagente `general`:
  1. lê a(s) data(s) candidata(s) com `sistema/scripts/liturgia-view.ts --data AAAA-MM-DD`;
  2. **confere o `<h1>`** contra o dia-alvo (associação);
  3. extrai **apenas o que falta** e mescla no `dados/dias/<slug>.json`;
  4. acrescenta as datas que provam o item em `evidencias`;
  5. se um item hoje em `*` **divergir entre ciclos**, cria a **variante de ciclo**;
  6. dúvidas → `observacao` do item / `divergencias` do dia.
- **Checkpoint por slug:** cada subagente grava só os JSONs da sua faixa + um marker
  **`_progresso/<slug>.json`** (faixas disjuntas ⇒ sem corrida).
  Nunca edita `estado-atual/PROGRESSO-PT.md`/`estado-atual/PENDENCIAS-PT.md`.
- Orquestrador valida os JSONs (chaves, sem `null`, `evidencias` não vazias, sem chave
  `slot|ciclo|ferial|variante` duplicada) e atualiza `estado-atual/PROGRESSO-PT.md`/`estado-atual/PENDENCIAS-PT.md`/`estado-atual/FALTANTES.md`.
- Runbook: **`estado-atual/RUNBOOK-FALTANTES.md`** (a criar na Fase 1).

### Fase 2 — Validador + reconciliação dirigida

- **`sistema/scripts/liturgia-validar-conteudo.ts`** (determinístico, sem IA): checa, em todos os
  `dias/*.json`:
  - chaves obrigatórias, ausência de `null`, `evidencias` não vazias, chave
    `slot|ciclo|ferial|variante` única;
  - **`Creio`/Profissão de fé não pode estar dentro do `evangelho`**;
  - `aclamacao` com refrão (`refrao`) separado do versículo (`texto`);
  - referências com "cara" de livro bíblico; seções obrigatórias presentes.
  - Saída: `estado-atual/VALIDACAO.md`.
- **Reconciliação dirigida** das pendências abertas (inclui **#10** e **#11**: graduais/
  antífonas que variam por ciclo nas semanas 1–4, hoje gravados como `*`). O próprio gap-fill já
  corrige isso ao comparar ciclos.
- Observação: a regra de "memória no domingo" (PT não traz o texto da memória quando cai no
  domingo) é **gap conhecido** — fica pendente para 2ª fonte.

### Fase 3 — Ledger e docs

- `estado-atual/FALTANTES.md` é o **ledger de retomada**.
- `estado-atual/PROGRESSO-PT.md`: registrar que o **sweep fica pausado** (só QA) e apontar para o novo modo.
- `regras/10-processo-extracao-pt.md` §16 (feito neste plano). `regras/00-convencoes.md`/docs: ajustes mínimos, se necessário.

---

## 6. Entregáveis

- `sistema/scripts/liturgia-faltantes.ts` + `estado-atual/FALTANTES.md` (+ `.csv`).
- `sistema/scripts/liturgia-validar-conteudo.ts` + `estado-atual/VALIDACAO.md`.
- `estado-atual/RUNBOOK-FALTANTES.md`.
- `dias/<slug>.json` atualizados; `estado-atual/PROGRESSO-PT.md`/`estado-atual/PENDENCIAS-PT.md`/`regras/10-processo-extracao-pt.md` ajustados.
- **Sem commit**, a menos que o dono peça.

---

## 7. Correções/pendências que convergem para esta abordagem

- **#8** — inconsistência do PT‑2024 em `quar-s5-seg` (ano B).
- **#9** — 7ª/8ª semanas do TC sem **ferial II** / ciclos A/B.
- **#10** — gradual da comunhão da 4ª semana varia por ciclo (faltam B e a variante B/C no
  domingo).
- **#11** — antífonas/graduais das **semanas 1–4** variam por ciclo.

Todas são resolvidas/encaminhadas ao ler os ciclos/feriais faltantes e **comparar o conjunto**
(convertendo `*` incorreto em variante).

---

## 8. Como retomar em sessão nova (sem contexto) — e NÃO cair na skill do sweep

> A skill `extrair-liturgia-pt` e os comandos `/continuar-liturgia` e `/liturgia` são do
> **sweep dia-a-dia** (legado). **Para o modo por faltantes, NÃO use** a skill nem esses
> comandos.

### Opção 1 (recomendada): comando **`/faltantes`**

Digite na sessão nova:

```
/faltantes
```

Ele injeta o prompt de retomada correto (abaixo).

### Opção 2: mensagem manual

Cole exatamente:

```
Vamos seguir a **expansão da liturgia por faltantes** (gap-fill por dia litúrgico) — NÃO o sweep dia-a-dia.
Siga o plano `estado-atual/PLANO-PT-faltantes.md` e o §16 de `regras/10-processo-extracao-pt.md`.
NÃO use a skill `extrair-liturgia-pt` nem os comandos `/continuar-liturgia` / `/liturgia`.
Contexto: os canônicos estão em `dados/dias/<slug>.json`; cobertura/ faltantes são medidos nos ARQUIVOS (nunca na tabela DiaConteudo); o DB serve só para o calendário (datas/ciclo/ferial/dia-título); o texto vem do HTML do PT.
Comece pela Fase 0: criar/rodar `sistema/scripts/liturgia-faltantes.ts` e gerar `estado-atual/FALTANTES.md`.
Mostre a worklist para eu revisar ANTES de disparar a Fase 1 (Modo A).
Não faça commit.
```

### Garantias anti-skill (implementadas)

- Comando dedicado **`/faltantes`** (`.opencode/commands/faltantes.md`).
- Nota de redirecionamento no topo da skill **`extrair-liturgia-pt/SKILL.md`** e nos comandos
  do sweep, apontando que o **modo atual é o do plano de faltantes** e que a skill é legada.
- O prompt de retomada nomeia explicitamente a skill/comandos a **não** usar.

---

## 9. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Associar conteúdo ao dia errado | Conferir sempre o `<h1>`/dia-título antes de gravar; pular para outro ano se deslocado. |
| Gap sem fonte em nenhum ano | Marcar `sem-conteudo-proprio`/`formulario-ausente` (não inventar). |
| Perder o efeito de correção do sweep | Fase 2: validador determinístico + reconciliação dirigida das pendências. |
| `*` indevido (variação por ciclo) | Comparar o conjunto ao completar um ciclo e criar variantes. |
| Ledger confuso (data × slug) | Migrar explicitamente: sweep pausado; ledger = `estado-atual/FALTANTES.md`; markers de slug em `_progresso-slugs/`. |
| Custo de IA | Worklist determinística; só os ~176 gaps são lidos. |
