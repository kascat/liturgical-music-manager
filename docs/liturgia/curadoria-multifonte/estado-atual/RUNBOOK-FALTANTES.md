# RUNBOOK — gap-fill por dia litúrgico (Fase 1, Modo A)

> Protocolo operacional do **subagente** do modo por FALTANTES. Regras litúrgicas completas em
> [`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md) (§§3–8, §16). Worklist: [`estado-atual/FALTANTES.md`](estado-atual/FALTANTES.md).
> Diferente do sweep (estado-atual/RUNBOOK-SUBAGENTES.md): aqui **não** se varre data a data — preenche-se
> **só a dimensão que falta** de cada `slug`, lendo a(s) **data(s) candidata(s)**.

## ⚠️ Diretório de trabalho (staging)

Nesta rodada, o canônico **NÃO** é `dados/dias/` — é o **clone**:

```
dados/dias/<slug>.json
```

Todo subagente deve exportar `LITURGIA_CANON_DIR=dados/dias` ao rodar os
scripts (o `liturgia-info`/`liturgia-faltantes` respeitam essa variável). O `dias/` original
fica **intocado** até o swap final (com confirmação do dono). **Nunca** edite `dias/`.

## Papel de cada um

- **Orquestrador**: divide a worklist em faixas **disjuntas de slugs**, dispara os subagentes,
  valida (`liturgia-validar-conteudo.ts`) e atualiza docs. Não edita canônicos.
- **Subagente**: preenche **somente** os `slug`s da sua faixa. Grava os `<slug>.json` e o marker
  do slug. **Não** edita `estado-atual/PROGRESSO-PT.md`/`estado-atual/PENDENCIAS-PT.md`/`estado-atual/FALTANTES.md`.

> Faixas disjuntas de **slug** ⇒ nunca dois agentes gravam o mesmo arquivo ⇒ sem corrida.

## Leitura obrigatória do subagente

1. `regras/10-processo-extracao-pt.md` (§§3, 3.1, 4, 5, 5.1, 6, 7).
2. `regras/11-chaves-canonico-v2.md`.
3. `estado-atual/PENDENCIAS-PT.md` (padrões já conhecidos).

## Regra de ouro deste modo: **ADITIVO**

Cada linha da worklist diz **o que falta** (ex.: `ciclo B`, `ferial II`). Preencha **apenas a
dimensão faltante**:

- **`ferial II`** numa féria do TC → adicione APENAS `primeira_leitura` e `salmo_1` com
  `ferial:"II"` (e `ciclo:"*"`). **Não** mexa nas demais dimensões nem apague o `ferial I`.
- **`ciclo B`** (ou A/C) num domingo → adicione `primeira_leitura`, `salmo_1`, `segunda_leitura`,
  `aclamacao`, `evangelho` com `ciclo:"B"` (e `ferial:"*"`).
- **Nunca remova** itens. **Nunca** sobrescreva um `slug|ciclo|ferial|variante` já existente.
  A chave `slot|ciclo|ferial|variante` tem de continuar **única** no arquivo.

Antes de gravar, **confirme por outro ano já presente** que a leitura é daquela dimensão
(ex.: a 1ª leitura/salmo do `ferial II` deve ser estável entre os anos pares).

## Associação (não pegar o dia errado)

- A data candidata foi escolhida por o `slug` ser o **dia-título** (maior `ordemDestaque`) e
  existir HTML. Mesmo assim, **confira o `<h1>` do PT** com o nome do dia-alvo (`liturgia-view`).
- Se o `<h1>` **não** corresponder (transferência/celebração que venceu o dia), use outra data
  candidata da lista. Se **nenhuma** servir, **não invente**: registre em `observacao` do item
  ou `divergencias` do dia e reporte.
- Nas **férias do TC**, a 1ª leitura + salmo de `ferial I/II` são as **únicas** que variam; use a
  data do ano de **paridade certa** (par = II, ímpar = I).

## Ferramentas

```bash
# Contexto (dias da data, prioridade, dimensões, estado do canônico) — via Docker (Prisma):
docker exec -e LITURGIA_CANON_DIR=dados/dias liturgical-music-dev \
  ./node_modules/.bin/tsx sistema/scripts/liturgia-info.ts --data AAAA-MM-DD --texto

# Todas as ocorrências de um slug (ciclo/ferial por ano) — para validar a dimensão:
docker exec -e LITURGIA_CANON_DIR=dados/dias liturgical-music-dev \
  ./node_modules/.bin/tsx sistema/scripts/liturgia-info.ts --slug <slug> --texto

# Leitura do dia (HTML sem ruído de UI) — via Docker:
docker exec liturgical-music-dev ./node_modules/.bin/tsx sistema/scripts/liturgia-view.ts --data AAAA-MM-DD

# Validar JSON gravado:
node -e "JSON.parse(require('fs').readFileSync('dados/dias/<slug>.json','utf8'));console.log('ok')"
```

## Checkpoint por slug (obrigatório)

Ao concluir **cada** `slug`, antes de passar ao próximo:

1. Grave todos os itens novos no `dados/dias/<slug>.json` (arquivo completo).
2. Grave o marker `_progresso/<slug>.json`:

```json
{ "slug": "tc-s28-qua", "faltando": ["ferial II"], "datas": ["2024-10-16"], "observacao": "" }
```

3. Só então passe ao próximo `slug`.

Um slug só conta quando está **inteiro** (dimensão faltante preenchida + marker). Crash no meio
⇒ perde-se, no máximo, o slug em andamento.

## Relatório final do subagente (única mensagem)

- Slugs processados (nenhum pulado) + datas usadas + `<h1>` de cada.
- Achados notáveis (H1 divergente, data candidata que não servia, divergência entre anos).
- Dúvidas não resolvidas (o orquestrador leva para `estado-atual/PENDENCIAS-PT.md`).
- **Não** editar `estado-atual/PROGRESSO-PT.md`/`estado-atual/PENDENCIAS-PT.md`/`estado-atual/FALTANTES.md`.
