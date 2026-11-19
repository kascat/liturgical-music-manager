# Processo de normalização dos dados litúrgicos — registro

> Como os dados foram (e são) normalizados/validados: modelo, regras, scripts, relatórios e o que
> ficou pendente. Complementa [`regras/04-arquitetura-conteudo.md`](regras/04-arquitetura-conteudo.md)
> (a **verdade** das decisões) e [`estado-atual/HANDOFF-GAPFILL.md`](estado-atual/HANDOFF-GAPFILL.md) (estado da extração).
> Atualizado em **2026-10-17**.

---

## 1. Modelo final (resumo)

- **Canônico:** `dados/dias/<slug>.json` (498 dias) + `comuns/<slug>.json` (7
  Comuns). Fonte dos textos: HTML do Pocket Terço (`dados/fontes/pocketterco/html/`).
- **BD:** `DiaConteudo` + `DiasLiturgicos` (Comuns = dias **sintéticos**, `tipo='comum'`).
- **Item** (`DiaConteudo` / JSON): `slot`, `tipo` (classe), `ordem` (ordinal litúrgico), **`opcao`**
  (índice da opção), `variante` (**fonte**: `missal|gradual|gradual_simplex|''`), `uso`
  (`ad_libitum`…), `ciclo` (A/B/C), `ferial` (I/II), textos/referências.
- **Chave única:** `(diaSlug, ciclo, ferial, slot, variante, ordem, opcao)`.

## 2. Regras de normalização **aplicadas** (determinísticas)

1. **`variante` = fonte** (não “opção”). `sistema/scripts/normalizar-variantes.ts`: **406 itens** `"opção N"`
   → fonte + `opcao`. (Sem `opção N`.)
2. **`opcao`** separa alternativas dentro de `slot|variante|ordem` (0 = principal).
3. **`ordem`** = ordinal litúrgico (nº da leitura/salmo/oração; `0` nas antífonas; `8` na Epístola).
4. **`uso`** = `ad_libitum` (antífonas gerais do Comum Geral do Tempo Comum).
5. **Contexto “Tempo Pascal”**: hoje marcado em `variante` como `(Tempo Pascal)` (**stopgap**);
   o definitivo é um **campo de contexto/tempo** (pendência #21).
6. **Comuns como dias sintéticos** (`tipo='comum'`, fora do `Calendario`); textos em `comuns/`.
7. **`categorias`** (array de Comuns) nos dias (padrão calculado em runtime por hierarquia).
8. **Nomes de leitura** derivados do `slot` (não da `ordem`), porque a `ordem` virou índice.

## 3. Herança / merge em runtime (`sistema/server/api/dia/conteudo.get.ts` + `liturgia-motor.ts`)

- **Regra I** — féria do TC herda do **Domingo da mesma semana** o que faltar, **por `slot|variante`**
  (permite o gradual próprio da féria + o missal herdado). **Efetivada**: férias **deduplicadas**
  (`sistema/scripts/remover-duplicados-ferias.ts`, **1.500 itens** removidos).
- **Regra II** — santo/memória: próprio > **Comum** (`categorias` + hierarquia).
- **Regra III** — leituras/salmo/aclamação/evangelho **não** herdam (seguem o ciclo ferial).
- **Regra IV** — Glória/Creio por grau (cantos, em `regras-cantos-dia.ts`).
- **Regra VI** — Aleluia Pascal (a implementar; ver #21).
- Ordenação por `slot` (`ORDEM_SLOT`) + `ordem` + `variante` + `opcao`.

## 4. Scripts (vigentes)

| Script | Papel |
|---|---|
| `liturgia-faltantes.ts` | worklist de faltantes (ciclo A/B/C + ferial I/II) |
| `liturgia-validar-conteudo.ts` | validador (chaves, evidências, Creio, refs, duplicatas) |
| `importar-dia-conteudo.ts` | import canônico → `DiaConteudo` (`--dry`/`--commit`) |
| `normalizar-variantes.ts` | `opção N` → fonte + `opcao` |
| `remover-duplicados-ferias.ts` | remove da féria o que duplica o domingo (+ anota mistos) |
| `relatorio-divergencias-ferias.ts` | lista divergências féria × domingo |
| `cross-check-ferias.ts` | para cada divergência, onde mais aparece (Comuns/outros dias) |
| `liturgia-info.ts` / `liturgia-view.ts` / `liturgia-progresso.ts` / `liturgia-assemble-feria.mjs` | apoio |
| `coletar-pocketterco.ts` | coleta de dias novos do PT |

## 5. Relatórios gerados

- `FALTANTES.md/.csv`, `VALIDACAO.md/.csv`.
- `estado-atual/DUPLICADOS-FERIAS.md` — removidos + **8 casos mistos** a decidir (#20).
- `estado-atual/DIVERGENCIAS-FERIAS.md` — **306** divergências féria×domingo (#23).
- `estado-atual/CROSS-CHECK-FERIAS.md` — **267/306** com candidato a outro dia/Comum (#22).
- `estado-atual/PROGRESSO-PT.md` (sweep, pausado), `estado-atual/PENDENCIAS-PT.md` (abertas).

## 6. Estado (2026-10-17)

- BD reimportado após o dedup: **5.726 itens / 505 dias**; validador **0 erros**.
- Backups: `../banco do projeto (não incluído).bak-*`.

## 7. Pendências (anotadas)

- **#19** Vigília: `canto` já entra no roteiro lateral (feito); ordem auditada contra o PT.
- **#20** 8 casos mistos de `estado-atual/DUPLICADOS-FERIAS.md`.
- **#21** eixo **`tempo`/contexto** + **Regra VI (Aleluia Pascal)**.
- **#22** vincular Comuns/ad libitum aos dias (usar `estado-atual/CROSS-CHECK-FERIAS.md`).
- **#23** decidir as **306** divergências (legítima × deslocada).
- 2ª fonte (23 `nao-ocorre` + 6 formulários); **Fase 4** (lib) e **Fase 5** (Graduale Simplex).

## 8. Objetivo final e como continuar (próxima sessão)

**Objetivo final:** ter, por **`slug`/dia litúrgico**, **toda a liturgia** (Missal + Gradual +
Leccionário) organizada — o **próprio** de cada dia + os **Comuns** (fallback) + **heranças**
(féria→domingo; santo→comum) + **regras dinâmicas** (Aleluia Pascal; Glória/Creio) — com um
**motor** que resolve a liturgia de **qualquer data**; e os **cantos desacoplados** (referenciando
`slugs`/`semanas`/`comuns`/`tempo`). Tudo em **pt-BR**, reutilizável como **biblioteca** (Fase 4).

**Como continuar:** ler `regras/04-arquitetura-conteudo.md` **§0** → este doc → `estado-atual/HANDOFF-GAPFILL.md`
→ `estado-atual/PENDENCIAS-PT.md`. Depois, em ordem sugerida:
1. **Curadoria** (#20 os 8 mistos; #22 vincular Comuns; #23 as 306 divergências; #24 os 16 missal×gradual)
   — usando `estado-atual/DUPLICADOS-FERIAS.md`, `estado-atual/DIVERGENCIAS-FERIAS.md`, `estado-atual/CROSS-CHECK-FERIAS.md`.
2. **#21** eixo **`tempo`/contexto** (migration) + **Regra VI (Aleluia Pascal)**; e campo **`forma`**
   (`longa`/`breve`).
3. **2ª fonte** para os 23 `nao-ocorre-no-ciclo` e os 6 formulários.
4. **Fase 4** (`lib/liturgia` + adapters arquivo/BD) e **Fase 5** (Graduale Simplex).
5. Só ao final: **limpeza** final (o grosso já foi feito: v1 removido, scripts e datasets antigos fora).

## 9. Regras aprendidas (não repetir erros)

- **Nunca** usar `variante` para opção/contexto (fonte é o papel dela; opção = `opcao`).
- **Nunca** criar item por ciclo sem `ciclo` correto (a API filtra por ciclo → item some).
- **Toda alteração de associação** (Comum, deslocamento) precisa de **evidência** (outro ano/Comum);
  na dúvida, **anotar**, não inventar.
- **Fonte das decisões**: PT (texto) + Missal/Gradual (regras) — o PT é **secundário**.
- Imports são **wipe+reinsert**: sempre **backup** antes e rodar `--dry` primeiro.
