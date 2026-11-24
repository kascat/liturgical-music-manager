# Handoff — Gap-fill do conteúdo litúrgico (staging `dias-v2`) — 2026-10-15

> **Documento de retomada** do trabalho de extração/completação da liturgia por dia litúrgico
> feito em 2026-10-15. Self-contained: leia isto + [`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md) para continuar.
> Plano aprovado: [`estado-atual/PLANO-PT-faltantes.md`](estado-atual/PLANO-PT-faltantes.md).
> Estado geral: [`estado-atual/README.md`](estado-atual/README.md).

---

## 1. Estratégia adotada (3 camadas)

1. **Determinística (0 token):** worklist, validador e inventários acham inconsistências estruturais.
2. **IA (só no recorte):** lê o HTML do Pocket Terço (via `liturgia-view`) apenas para os gaps/ambíguos.
3. **2ª fonte:** só para desempatar/completar (nunca como fonte de verdade).

Regras de custo mantidas:
- Ler a **`liturgia-view`** (HTML sem ruído), ~**6–7× menor** que o HTML cru (medido: ~8 KB vs ~49 KB).
- **Processar por `slug`** (todas as ocorrências/anos de uma vez), não por data.
- O `pocketterco-json/` antigo (13 MB) **não** é fonte; no máximo oráculo de diff.
- Os `.ics`/`.csv` do **GCatholic** (`as datas 2025..2029.*`) **não são lidos em runtime**;
  servem só como corroboração de precedência/coexistência (teste futuro, allowlist BR-exclusivas).

---

## 2. Safeguard: staging `dias-v2`

O canônico **original `dados/dias/` NÃO foi tocado** (última alteração 2026-10-10).
Todo o trabalho foi no **clone**:

```
dados/dias/<slug>.json     (canônico de trabalho)
_progresso/*.json (marker por slug, 166)
```

- Scripts respeitam `LITURGIA_CANON_DIR` (default `dados/dias`):
  `liturgia-info.ts`, `liturgia-faltantes.ts`, `liturgia-validar-conteudo.ts`,
  `liturgia-assemble-feria.mjs`.
- **Swap CONCLUÍDO em 2026-10-17:** o `dias-v2` validado tornou-se `dados/dias/`;
  o canônico **v1 foi removido** (backup em `/tmp/opencode/dias-v1-backup-*`). Scripts usam o default
  `LITURGIA_CANON_DIR=dados/dias`.
- Comando típico:
  `npx tsx sistema/scripts/liturgia-validar-conteudo.ts` (default já aponta para o canônico)

---

## 3. Artefatos criados/alterados

| Artefato | O que é |
|---|---|
| `sistema/scripts/liturgia-faltantes.ts` (`npm run liturgia:faltantes`) | **Fase 0** — worklist determinística → `FALTANTES-<base>.md/.csv` |
| `sistema/scripts/liturgia-validar-conteudo.ts` | **Fase 2** — validador → `VALIDACAO[-<base>].md/.csv`; exit 1 se houver erro |
| `estado-atual/RUNBOOK-FALTANTES.md` | Protocolo operacional do gap-fill (Modo A) |
| `estado-atual/FALTANTES.md e estado-atual/FALTANTES.csv` | Ledger gerado (original e staging) |
| `estado-atual/VALIDACAO.md e estado-atual/VALIDACAO.csv` | Relatório do validador |
| `dados/dias/` | Canônico staging (498 arquivos) |
| `_progresso/` | Markers por slug (checkpoint) |
| `sistema/scripts/importar-dia-conteudo.ts` (`npm run db:import-conteudo`) | **Import** do canônico → `DiaConteudo` (`--dry`/`--commit`) |
| `sistema/prisma/migrations/20261015210000_dia_conteudo_unique_slot/` | Troca a chave única do `DiaConteudo` para `(diaSlug, ciclo, ferial, slot, variante)` + esvazia |
| `sistema/package.json` | scripts `liturgia:faltantes`, `db:import-conteudo` |
| `estado-atual/README.md`, `estado-atual/PENDENCIAS-PT.md`, `regras/11-chaves-canonico-v2.md`, `regras/10-processo-extracao-pt.md` §16, plano `estado-atual/PLANO-PT-faltantes.md` | Docs atualizados |

---

## 4. O que foi executado

### 4.1 Fase 0 — worklist
Compara os canônicos com a cobertura esperada (ciclo **A/B/C** nos domingos estruturais; ferial
**I/II** nas férias do Tempo Comum) e aponta **datas candidatas** (ano com a dimensão certa,
`html=sim` **e o slug sendo dia-título** = maior `ordemDestaque`). Fontes: canônicos + DB
(calendário) + HTML.

- Baseline no original: **166 gap-real** (131 de dimensão + 35 de canônico ausente).

**Bug encontrado e corrigido:** o script só calculava datas candidatas para dias que **já tinham**
canônico; dias **sem arquivo**, porém dia-título com HTML, apareciam falsamente como "sem data
candidata". Corrigido: para dias sem canônico, `faltando = "canônico ausente"` e as candidatas =
ocorrências em que o dia é **título + HTML**.

### 4.2 Fase 1 (Modo A, subagentes) — preenchimento
- **131 gaps de dimensão** (ciclo A/B/C e ferial I/II) em arquivos existentes — **aditivo**.
- **35 canônicos ausentes** criados do zero.
- Verificação estrita: **+413 itens adicionados, 0 itens removidos, 0 campos de conteúdo
  alterados**; só 20 `observacao` tiveram o rótulo obsoleto "Variante II pendente" removido.

### 4.3 Fase 2 — validador
Checa: chaves obrigatórias, ausência de `null`, `evidencias` não vazias, chave
`slot|ciclo|ferial|variante` única, **Creio fora do evangelho**, aclamação com `refrao`/`texto`,
`referencia` com "cara" de livro, resíduo de UI. Falsos positivos calibrados (`Rt`/Rute e
`credor` × `Credo`).

---

## 5. Estado final do staging (medido)

| Métrica | Valor |
|---|---|
| Dias no DB | 646 |
| Canônicos (`dias-v2`) | **498** (463 + 35) |
| **gap-real** | **0** |
| completo | 477 |
| nao-ocorre-no-ciclo | 21 |
| sem-conteudo-proprio | 142 |
| formulario-ausente | 6 |
| Validador | **0 erros**, 49 avisos (47 ref. de aclamação ausente + 2 variante vazia) |

Os **35 canônicos criados**: 6 domingos (`tc-s9-dom`, `tc-s13-dom`, `tc-s20-dom`, `tc-s28-dom`,
`tc-s31-dom`, `tc-s32-dom`), 11 férias do TC (`tc-s6-sab`, `tc-s9-qui`, `tc-s16-sab`, `tc-s20-sab`,
`tc-s24-seg`, `tc-s26-qui`, `tc-s27-ter`, `tc-s28-sab`, `tc-s30-ter`, `tc-s30-sab`, `tc-s33-sex`),
9 de Advento/Natal (`adv-s2-seg`, `adv-s2-sex`, `adv-s3-qua`, `adv-s3-qui`, `adv-s3-sex`, `adv-d21`,
`nat-antes-epif-ter/qua/qui`) e 9 fixos (`conversao-de-sao-paulo`, `santo-andre`, `santo-ambrosio`,
`sao-joao-da-cruz`, `santos-inocentes`, `sao-policarpo`, `santo-ireneu`, `santo-estanislau`,
`sao-joao-batista-de-la-salle`).

Casos em que a dimensão **não existe** no PT 2021–2026 (suprimida por solenidade):
`tc-s7-dom` B, `tc-s10-dom` C, `tc-s11-dom` C → `nao-ocorre-no-ciclo`.

---

## 6. Inconsistência estrutural identificada: campo `variante` sobrecarregado

Inventário determinístico (498 arquivos, **7.070 itens**; total **6,66 MB ≈ 1,7–2,2M tokens**):

```
"gradual": 1092   "missal": 985   "opção 2": 380   "opção 1": 14
"ad libitum": 13  "breve": 12     "longa": 12      "gradual opção 2": 7
"opção 3": 5      "Tempo Pascal": 4  "missal (Tempo Pascal)": 2  ...
```

O campo mistura 3 eixos: **fonte** (`missal`/`gradual`), **opção** (`opção 1/2/3`, `ad libitum`)
e **contexto** (`(Tempo Pascal)`, `(Comum)`) — além de `breve`/`longa` (forma de leitura).
Problema apontado pelo dono: **`"opção 2"` sozinho não diz se é do Missal ou do Gradual**
(322 itens ambíguos).

**Decisão do dono (2026-10-15): não usar `opção 1|2|3`.** Se houver **duas** entradas `missal`
(ou `gradual`), elas **são** as opções. Implicação técnica a resolver: a chave única
`slot|ciclo|ferial|variante` colidiria com duplicatas → será necessário um eixo de ordenação
(ex.: `fonte` + `indice`) ou novo índice, definido na normalização (ver §8).

**Por que não "ler tudo de uma vez":** 7.070 itens / 6,66 MB excedem a janela de contexto
(~10× 200k). O caminho é **inventário determinístico + IA só no recorte ambíguo**.

---

## 7. Diretórios de trabalho (não é fonte canônica)

- `dados/fontes/pocketterco/html/` — HTML do PT (fonte de texto).
- `dados/fontes/pocketterco/`, `api/`, `pt/`, `(dataset antigo, não incluído)`,
  `mapeamento-conteudo.json` — **histórico do extrator antigo** (não usar).
- Limpeza futura: `estado-atual/PLANO-PT-limpeza.md` (bloqueado até concluir + confirmar).

---

## 8. Pendências abertas (resolver depois)

Em [`estado-atual/PENDENCIAS-PT.md`](estado-atual/PENDENCIAS-PT.md):
- **#12** `sao-joao-batista-de-la-salle`: prioridade de memória na Quaresma (DB 40 × PT féria).
- **#13** `adv-d17..d24`: antífonas do Gradual por dia da semana × slug por data.
- **#14** `nat-antes-epif-*`: férias regidas pela data × slug por dia da semana.
- **#15** leituras ferais de memórias roteadas no slug do santo (revisar §5.2).
- **#16** `tc-s13-dom` variante de ciclo do gradual da comunhão.
- **#17** **normalização do campo `variante`** (fonte × opção × contexto; sem `opção N`).

Outras pendências maiores: **6 formulários** (Vigília/Noite/Aurora → 2ª fonte); variantes de ciclo
dos graduais (PENDENCIAS #10/#11); **import ao BD** (`DiaConteudo`) por `slug`.

---

## 9. Próximos passos (quando o dono decidir)

1. Revisar `dias-v2` → **swap** `dias-v2` → `dias` (e remover o antigo).
2. Normalizar o campo `variante` (inventário → decisão → migração determinística → IA no recorte).
3. Completar os **6 formulários** com 2ª fonte.
4. ~~**Import** ao BD (`DiaConteudo`) por `slug`, com `slot`.~~ ✅ **feito em 2026-10-15** (ver §10).
5. (Opcional) teste-golden de precedência/coexistência a partir do GCatholic + allowlist BR.
6. Limpeza final (`estado-atual/PLANO-PT-limpeza.md`), só com confirmação.

---

## 10. Import ao BD executado (2026-10-15)

- **Backup:** `../banco do projeto (não incluído).bak-pre-import-diac-conteudo-*` (antes de tudo).
- **Novo script** `sistema/scripts/importar-dia-conteudo.ts` (`npm run db:import-conteudo`), com `--dry`
  (padrão) e `--commit`. Lê `LITURGIA_CANON_DIR` (rodado com `dias-v2`). Mapeia
  `slug`→`diaSlug`+`diaId`; `video`/`melodia` (sem coluna) vão para `observacao` como
  `video=<url>`/`melodia=<url>`; `evidencias` é descartado; a chave de colisão é
  `(diaSlug,ciclo,ferial,slot,variante)`.
- **Migration** `20261015210000_dia_conteudo_unique_slot`: a chave única antiga
  `(diaSlug,ciclo,ferial,tipo,ordem,variante)` **não distinguia múltiplos `extra`** (Bênção do
  Fogo/Exulte/Introdução às Leituras na Vigília). Nova chave = `slot` (que já é a chave de
  mesclagem em runtime). A migration **esvazia** o `DiaConteudo` (o dataset antigo é descartado).
- **Resultado:** `DiaConteudo` = **7.070 linhas / 498 dias** (antes: 6.837 / 494, do import
  antigo). 710 itens com `video=`, 1.602 com `melodia=` em `observacao`.
- **Verificado:** `slot` gravado (0 vazios); API `GET /api/dia/conteudo?data=2023-10-05`
  devolve `tc-s26-qui` com `slot` correto (após regenerar o Prisma Client e reiniciar o dev).
- **Rubricas (Sexta-feira Santa `quar-s6-sex`):** os 3 itens sem conteúdo (Antífona de Entrada,
  Sobre as Oferendas, Antífona da Comunhão) passaram a ter o **texto da rubrica do PT em
  `texto`** (antes só em `observacao`, que não é exibida). Convenção registrada em `INSTRUCOES` §7.
- **Obsolescência:** o `sync-dia-conteudo.ts` antigo (lê `dias-conteudo.csv`) **não é mais
  usado**; fica para a limpeza (`estado-atual/PLANO-PT-limpeza.md`).
- **Efeito colateral corrigido:** `sistema/server/api/admin/dia-conteudo/index.ts` ainda usava a chave
  antiga (`..._tipo_ordem_variante`) e dedup por `tipo|ordem`; foi ajustado para a chave nova
  (`diaSlug_ciclo_ferial_slot_variante`) e dedup por **`slot|variante`**.
- **Pendente:** o **swap** do canônico (`dias-v2`→`dias`) ainda não foi feito; o BD já tem o
  conteúdo do `dias-v2`.

### 10.1 Correção de exibição/ordem (runtime) — 2026-10-15

Dois defeitos na API/UI (`sistema/server/api/dia/conteudo.get.ts`, `sistema/pages/dia/[data].vue`):

1. **Itens `extra` sumiam.** A dedup por `tipo|ordem|variante` colapsava todos os `extra_*`
   (todos `extra|0|`) em **um só** (ex.: Sexta-feira Santa só mostrava a Adoração da Cruz; a
   Oração Universal desaparecia). Corrigido para dedup por **`slot|variante`** — o que também
   continua colapsando corretamente as variantes de **dimensão** (ciclo A/B/C do mesmo `slot`).
2. **Ordem não seguia a Missa.** `extra` ia sempre para o fim (rank 600). Agora o `rank` usa uma
   **ordem canônica por `slot`** (`ORDEM_SLOT`), posicionando os itens na sequência da celebração:
   `extra_bencao_do_fogo`(1) · `antifona_entrada`(10) · `extra_exulte`(15) · `coleta`(20) ·
   `extra_introducao_as_leituras`(90) · leituras/salmos/cânticos/orações (100+`ordem`·10) ·
   `sequencia`(190) · `aclamacao`(200) · `evangelho`(300) · `extra_oracao_universal`(320) ·
   `extra_adoracao_da_cruz`(330) · `antifona_ofertorio`(400) · `sobre_oferendas`(410) ·
   `antifona_comunhao`(500) · `apos_comunhao`(510). Desempate por `variante` (Missal antes do
   Gradual; opção 1 antes da 2). Ordem conferida com o **PT** (na Sexta-feira Santa a Oração
   Universal vem **antes** da Adoração da Cruz).
3. **UI:** o rótulo de `extra` passou a ser o próprio `titulo` (ex.: "Adoração da Cruz") em vez de
   "Extra".

Auditoria nos 498 canônicos: a chave antiga só ocultava, indevidamente, os `extra` (2 grupos);
os demais 667 grupos são variantes de dimensão (correto colapsar).

---

## 11. Fase 1 do Módulo de Liturgia (Comuns) — 2026-10-16

Ver **[`regras/04-arquitetura-conteudo.md`](regras/04-arquitetura-conteudo.md) §10** (fonte
de verdade). Resumo do que foi feito:

- **Migration** `20261016120000_add_uso_categorias_unique_ordem`: `DiaConteudo.uso`;
  `DiasLiturgicos.categorias`; chave única `(diaSlug, ciclo, ferial, slot, variante, ordem)`.
- **7 Comuns** em `dados/comuns/<slug>.json` (43 itens), extraídos do doc-fonte;
  `comum-geral-tempo-comum` com `uso: "ad_libitum"` (7 antífonas eucarísticas, `ordem` 1–7).
- **Dias sintéticos** (`tipo='comum'`, fora do `Calendario`).
- **Import** lê `dias-v2` + `comuns/` → **BD: 7.113 itens / 505 dias**. Backup `*.bak-pre-comuns-*`.
- **`categorias`** em **14 santos-exemplo** (JSON em `dias-v2` + coluna no BD).
- **Ajustes**: admin `dia-conteudo` (chave `..._slot_variante_ordem` + `uso`); API
  `/api/dia/conteudo` (dedup `slot|variante|ordem`, devolve `uso`); validador (evidências só p/
  `fonte=pocketterco`; valida `comuns/`).
- **Deferido**: (a) normalizar os ~380 `"opção N"` em `variante`+`ordem`; (b) `categorias` de
  todos os santos; (c) dedup por herança (Fase 2).
