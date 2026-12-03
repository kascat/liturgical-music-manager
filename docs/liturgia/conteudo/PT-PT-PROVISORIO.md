# Conteúdo em pt-PT provisório (para ajustar com fonte pt-BR)

> **Fonte provisória:** Lecionário **pt-PT** (Liturgia.pt), em
> `docs/liturgia/curadoria-multifonte/dados/fontes/liturgia-pt-leccionarios/`.
> **Por que provisório:** o **Missal Romano (Brasil, 2023)** — fonte de verdade para
> antífonas/orações — **não contém as leituras bíblicas**. Elas vêm do Lecionário.
> Quando houver um **Lecionário pt-BR (CNBB/Paulus)** local, substituir os itens abaixo e
> remover a marcação.
>
> **Como identificar no banco:** `DiaConteudo.fonte = 'liturgia.pt'` (e
> `observacao` contém “Texto provisório pt-PT…”). Nos JSONs de trabalho
> (`data/liturgia/conteudo/dias/`), os itens têm `"fonte": "liturgia.pt"`.
>
> **Pendências:** PENDENCIAS #26 (34ª semana) e #27 (1ª semana do Advento). Atualizado em
> **2026-11-28**.

## Inventário (60 itens · 15 dias)

Todos os itens são **leituras** (`primeira_leitura`, `salmo_1`, `aclamacao`, `evangelho`) do
próprio do santo/memória; os demais textos do dia (antífonas/orações) são do Missal ou do PT-BR.

| Dia litúrgico | Itens em pt-PT |
|---|---|
| `santo-alberto-magno-bispo-e-doutor-da-igreja` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `santa-gertrudes-virgem` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `santa-margarida-da-escocia` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `dedicacao-das-basilicas-dos-santos-pedro-e-paulo-apostolos` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `santa-isabel-da-hungria-religiosa` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `santa-cecilia-virgem-e-martir` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `sao-clemente-i-papa-e-martir` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `sao-columbano-abade` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `santos-andre-dung-lac-presbitero-e-companheiros-martires` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `santa-catarina-de-alexandria-virgem-e-martir` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `santo-andre-apostolo` | — (leituras PT-BR, do PT) |
| `sao-francisco-xavier-presbitero` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `sao-joao-damasceno-presbitero-e-doutor-da-igreja` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `sao-nicolau-bispo` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `santo-ambrosio-bispo-e-doutor-da-igreja` | primeira_leitura, salmo_1, aclamacao, evangelho |
| `imaculada-conceicao` | — (leituras PT-BR, do PT) |
| `sao-joao-diego` | primeira_leitura, salmo_1, aclamacao, evangelho |

> Santo André e Imaculada Conceição têm leituras **PT-BR** (extraídas do Pocket Terço) e por
> isso não aparecem com itens `liturgia.pt`.

## Como substituir quando houver fonte pt-BR

1. Obter o Lecionário **pt-BR (CNBB/Paulus)** para o próprio dos santos (ou a leitura no site
   confiável) e conferir referência + texto.
2. Atualizar os itens nos JSONs de trabalho (`data/liturgia/conteudo/dias/<slug>.json`):
   trocar `texto`/`refrao`/`referencia`, ajustar `fonte` (ex.: `"CNBB"`/`"Paulus"`) e remover a
   `observacao` de provisório.
3. Validar e reimportar:
   ```bash
   docker exec liturgical-music-dev npm run liturgia:validar -- --dir=data/liturgia/conteudo
   docker exec liturgical-music-dev npm run liturgia:importar -- \
     --dir=data/liturgia/conteudo --only=<slugs> --apply
   ```
4. Atualizar este inventário e as PENDENCIAS #26/#27.
