# docs/liturgia — Base do calendário litúrgico

Pasta de **dados e referência** do calendário litúrgico (Brasil), consolidada e validada
para corrigir o sistema. Fonte de verdade para a tabela `DiasLiturgicos` e as regras móveis.

## Arquivos

| Arquivo | O que é |
|---|---|
| `calendario-liturgico-geral.md` | **Documento principal**: Parte 1 (datas fixas por mês), Parte 2 (móveis com regra), Parte 3 (tempos/férias), convenções e divergências. |
| `dias-fixos.csv` | **234** celebrações de data fixa (`data,nome,grau,sigla,cor,observacoes`), nomes em **pt-BR**. |
| `dias-moveis.csv` | **21** celebrações móveis com a regra/fórmula (`regra,nome,grau,sigla,cor,observacoes`). |
| `dias-liturgicos.csv` | **Dataset canônico** (629 dias: fixos + móveis + estruturais, com `slug`/`tipo`/`grau`/`cor`/`tempo`/`regra`). Fonte do `prisma/referencia-dias-liturgicos.ts`. |
| `reconciliacao-cantos.md` | Relatório da reconciliação do banco legado (dias casados/criados/removidos e `CantoDia` preservados). |
| `verificacao-cnbb-pocketterco.md` | Conferência no site `pocketterco.com.br` (textos CNBB) do que estava em dúvida, em 2 anos por data. |
| `2025/2026/2027-pt-BR.ics` | Fontes GCatholic originais (`.ics`). |
| `2028/2029-pt-BR.{html,md,csv}` | Páginas GCatholic 2028–2029 salvas (HTML bruto + versões legível/planilha; cores extraídas das classes CSS `feast*`). |

## Status

- **234 datas fixas** validadas (231 GCatholic 2025–2029 + 3 particulares confirmadas no
  site CNBB). **21 móveis** com regra. Nomes normalizados para **pt-BR**, uma linha por
  celebração.
- Regra de transferência: **“domingo seguinte”** (São Pedro e Paulo em 2ª-feira → anterior;
  Todos os Santos em sábado → fica em 01/11).
- **Finados (02/11) = Solenidade.** **Memórias no domingo: exibir** (decisão do site CNBB).
- **Aplicado no sistema**: o dataset canônico é `dias-liturgicos.csv` (629 dias: fixos,
  móveis e estruturais, com `slug`/`tipo`/`regra`); `DiasLiturgicos` tem `slug` único e o
  motor resolve móveis por slug (`pascoa`, `domingo-de-ramos`, ...). Ver
  `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md`.

## Decisões aplicadas

- Fonte de verdade = esta pasta (corrige o resto do sistema).
- Vínculo canto↔dia: `CantoDia.diaId` + **`slug` único e estável** em `DiasLiturgicos`.
- Slug de dias de semana: `{tempo}-s{n}-{dia}` (ex.: `tc-s25-qua`).
- `tempo` = nulo nos santos; só estruturais/domingos/tempos.
- `cor` = cor própria + override de estação no motor/UI.
- **Sem `identificador`:** o `slug` é o código de resolução das datas móveis.
- No CSV canônico: `tipo` = sistema (como resolve), `grau` = conteúdo; `regra` = só
  documentação.
- Reconciliação do banco legado em `reconciliacao-cantos.md`.

## Futuro (anotado)

Capturar **antífonas, leituras, aclamação, salmo e orações** (conteúdo por dia), repetindo
em mais anos para datas que variam/omitem celebrações. Fonte definida: **API
`liturgia-diaria` v3** (estruturada; cobre 2024+ ⇒ ciclos A/B/C) + **Pocket Terço** para
aclamação/ofertório — ver `verificacao-cnbb-pocketterco.md` e o plano
[`../plans/conteudo-liturgico-por-dia.md`](../plans/conteudo-liturgico-por-dia.md).

**Dataset-base planejado:** `docs/liturgia/dias-conteudo.csv` (commitado, **sem** o campo
`texto`) com `dia_slug,ciclo,ferial,tipo,ordem,variante,referencia,titulo,refrao,fonte,observacao`,
em paridade com o `dias-liturgicos.csv`. Os **textos completos** (© CNBB) ficam **fora do
git** (`data/liturgia/conteudo/textos.json` + `.db`).

**A estrutura suporta esse conteúdo:** no experimento (hoje descartado) a tabela
`DiaConteudo` (ciclo **A/B/C**, ferial **I/II**, tipo, variante) ficava ligada ao dia por
**`diaId` (leitura/GET) + `diaSlug` (sync/paridade)** — ver §15 do plano
`docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md` e o plano de execução
`docs/plans/conteudo-liturgico-por-dia.md`. No código ativo atual (branch
`liturgia-vinculada-ao-dia` = `main` + docs), essa tabela **não existe**; a implementação
limpa deve recriá-la.

**Abordagem vigente (09/10/2026):** a extração/associação passou a ser **100% feita pela IA,
dia a dia, do HTML do Pocket Terço** (do mais recente ao mais antigo), gravando **um JSON
canônico por dia litúrgico** em `docs/liturgia/conteudo/dias/<slug>.json`, com **ledger** de
retomada. O schema ganhou **`DiaConteudo.slot`** (identificador semântico: `primeira_leitura`,
`salmo_1`, `oracao_1`…) e os tipos **`canto`** e **`oracao`** (cânticos/orações da Vigília
Pascal). **Processo completo:** [`conteudo/INSTRUCOES.md`](conteudo/INSTRUCOES.md) +
[`conteudo/PROGRESSO.md`](conteudo/PROGRESSO.md).

**Módulo de Liturgia (arquitetura alvo) — 2026-10-16:** a modelagem do conteúdo (dias +
Missal/Gradual/Leccionário + **Comuns**) e o motor que resolve a liturgia por data estão
especificados em **[`arquitetura-conteudo-liturgico.md`](arquitetura-conteudo-liturgico.md)**
(fonte de verdade das decisões; inclui §0 de retomada). Estado da extração/import:
[`conteudo/HANDOFF-GAPFILL.md`](conteudo/HANDOFF-GAPFILL.md).

**Estado do código (2026-11-05):** o código experimental do módulo de liturgia
(schema `DiaConteudo`, migrations, API, motor, pages, scripts) foi **descartado do working
tree**; a branch voltou ao código da `main` (`5b750a3`). As cópias de referência estão em
**[`referencia-codigo/`](referencia-codigo/README.md)** e o plano de reconstrução em
**[`NOTAS-REFAZER-CODIGO.md`](NOTAS-REFAZER-CODIGO.md)**. Docs/referências seguem
**untracked**; não rode `git clean -fd` antes de commitar/mover.

**Fontes brutas locais (2026-11-28):** os PDFs do Lecionário pt-PT (64), a sinopse da IGMR, os
2.148 HTMLs do Pocket Terço e o **Missal Romano (Brasil, 2023, pt-BR)** estão em
`docs/liturgia/curadoria-multifonte/dados/fontes/` — **fisicamente no projeto**, mas **ignorados
pelo git** (`.gitignore` da staging). Use-os no próprio lugar; **não** há pasta externa
necessária. O **Missal Romano é fonte de verdade** para antífonas/orações/rubricas/Comuns e
precedência (não contém as leituras bíblicas) — ver
[`curadoria-multifonte/fontes/missal-romano.md`](curadoria-multifonte/fontes/missal-romano.md).
Ver também [`curadoria-multifonte/dados/fontes/README.md`](curadoria-multifonte/dados/fontes/README.md).

**Curadoria multifonte (nova abordagem — em preparação, 2026-10-29):** staging independente para
recurar todo o conteúdo por `slug` a partir de **várias fontes**, com JSON padronizado (proveniência,
evidências, lacunas, conflitos) antes do import. Ponto de entrada:
**[`curadoria-multifonte/README.md`](curadoria-multifonte/README.md)**. Não altera o canônico
vigente até a validação/importação.
