---
name: extrair-liturgia-pt
description: Retoma a extração da liturgia do Pocket Terço feita POR IA, dia a dia. Use quando o usuário pedir para "continuar a extração da liturgia", "retomar a extração da liturgia", "extrair a liturgia do PT", "processar o próximo lote de liturgia" ou "seguir com a liturgia do dia".
---

# Skill: Extração da liturgia do Pocket Terço por IA (SWEEP dia-a-dia — LEGADO)

> ⚠️ **MODO ATUAL = por FALTANTES (gap-fill por dia litúrgico), desde 2026-10-10.**
> Este skill é do **sweep cronológico**, hoje **PAUSADO** (reservado para **QA**).
> Se o pedido for **"faltantes"/"gap-fill"/"completar o que falta"** (ou o dono usar
> **`/faltantes`**), **NÃO use este skill**: siga o plano
> **`docs/plans/conteudo-liturgico-faltantes.md`** e a **§16** de
> `docs/liturgia/conteudo/INSTRUCOES.md`. Só continue abaixo se o dono pedir
> **explicitamente** o sweep dia-a-dia (retomar de `proxima_data`).

Ative esta skill quando o usuário pedir para **continuar/retomar o SWEEP da liturgia**
do Pocket Terço, **processar o próximo lote de datas**, ou similar.

## O que fazer (resumo)

1. **Ler as instruções e o ledger** (obrigatório, antes de qualquer coisa):
   - `docs/liturgia/conteudo/INSTRUCOES.md` — processo completo, formato canônico,
     vocabulário de `slot`, regras de associação/dimensão, armadilhas. **Atenção especial à
     §15** (modos de execução: **subagentes × sessão única**, checkpoint por dia, retomada).
   - `docs/liturgia/conteudo/PROGRESSO.md` — seção **Estado**: retome a partir de
     `proxima_data` (não invente outra data).
   - Protocolo de subagentes: `docs/liturgia/conteudo/RUNBOOK-SUBAGENTES.md`.
   - Também: `AGENTS.md` e `docs/calendario-liturgico-brasil.md` (§§4, 8, 9).

2. **PERGUNTAR ao dono qual modo seguir** (antes de começar o lote):
   - **Subagentes (Modo A):** orquestrador divide o lote em faixas de datas contíguas/disjuntas
     e dispara subagentes `general` em paralelo; cada um grava só seus `<slug>.json` + o marker
     do dia; o orquestrador agrega e atualiza o ledger. Rápido, não consome o contexto da
     sessão principal; usa várias chamadas do mesmo modelo/conta.
   - **Sessão única (Modo B):** processa dia a dia na própria sessão, com **checkpoint por
     dia** (grava os JSONs, o marker e atualiza o ledger ao fim de cada dia). Mais auditável;
     consome contexto; ideal para modelo gratuito com paradas frequentes.
   - Em **ambos**, a confiabilidade/associação dia↔conteúdo é a mesma.

3. **Processar o lote** (padrão **500 dias**, direção decrescente, a partir de `proxima_data`),
   seguindo a §6 das instruções. **Checkpoint por dia (§15):** um dia só conta quando os
   `<slug>.json` do dia estão gravados **e** o marker
   `docs/liturgia/conteudo/_progresso/<AAAA-MM-DD>.json` foi escrito (por último). Assim, se a
   sessão parar (limite de modelo gratuito, falta de crédito, queda), nada é perdido.

4. **Atualizar o ledger a cada data/dia** (o `PROGRESSO.md` é o ponto de retomada): ajustar
   `ultima_data_processada`, `proxima_data`, etapa, dias_processados e anexar ao Diário/Log
   de atenção. No Modo A, isso é responsabilidade do **orquestrador** (os subagentes **não**
   editam `PROGRESSO.md` nem `PENDENCIAS.md`).

5. **Parar ao fim do lote** e resumir o que foi feito; sugerir ao usuário (a cada 1–2 ciclos)
   se o range pode aumentar.

## Regras críticas

- **100% IA, direto do HTML.** NÃO usar `data/liturgia/conteudo/pocketterco-json/`,
  `docs/liturgia/dias-conteudo.csv` nem `dias-conteudo-textos.json` como fonte — são do
  extrator antigo e têm erros. Eles são apenas histórico.
- **Um canônico por dia litúrgico** em `docs/liturgia/conteudo/dias/<slug>.json` — **fonte única**
  (não há arquivo por data). Nada vai para o BD nesta fase (import é etapa final).
- **Nada se perde** (INSTRUCOES §1.8/§5.2): conteúdo mal vinculado é **movido** para o dia
  correto (registrar em `PENDENCIAS.md` → *Movimentações*); sem evidência, anotar em *Abertas*.
- **Não inventar.** Na dúvida, registrar em `observacao`/`divergencias` e seguir.
- A Vigília Pascal fica no `slug` `quar-s6-sab`, com os slots especiais
  (`primeira_leitura`…`setima_leitura`, `salmo_i`/`canto_i`, `oracao_i`, `epistola`).
- Ao terminar (ou se `proxima_data` < `2021-01-01`), avisar o usuário e não reaproveitar
  dados antigos.

## Comando de apoio

```bash
# contexto de uma data (dias candidatos, dimensões, estado dos arquivos)
npx tsx scripts/liturgia-info.ts --data AAAA-MM-DD --texto
```
