# `_progresso/` — markers de checkpoint por dia

Diretório de **checkpoint de retomada**. Processo completo em [`INSTRUCOES.md`](../INSTRUCOES.md) §15.

## Para que serve

Cada **data civil processada** (extração + cruzamento + gravação dos `<slug>.json` do dia,
100% concluída) gera **um** arquivo `_progresso/<AAAA-MM-DD>.json`:

```json
{
  "data": "2025-04-21",
  "h1": "2ª feira na Oitava da Páscoa",
  "slugs": ["pas-s1-seg"],
  "observacao": ""
}
```

- **Um arquivo por data** → como as faixas de datas são **disjuntas**, dois subagentes
  **nunca** gravam o mesmo marker → **não há sobrescrita**.
- Gravado **por último** (depois dos `<slug>.json` do dia): ou o dia está inteiro, ou não
  existe marker. Nunca fica "meio dia".

## Por que existe

- **Crash-safety**: se a sessão (com ou sem subagentes) parar — limite de modelo gratuito,
  fim de créditos, queda — os `<slug>.json` e os markers já gravados **persistem**.
- **Retomada determinística**: `proxima_data` = data imediatamente anterior ao **bloco
  contíguo** já concluído (ver §15.3). Não é preciso "adivinhar" pelo `PROGRESSO.md`.

## Quem escreve

- **Modo B (sessão única):** o próprio agente, ao fim de cada dia.
- **Modo A (subagentes):** cada subagente, ao fim de cada dia da sua faixa; o orquestrador
  **não** regrava markers — só agrega e atualiza `PROGRESSO.md`/`PENDENCIAS.md`.

## O que NÃO é

- Não é o canônico (esse fica em `../dias/<slug>.json`).
- Não entra no `PROGRESSO.md` automaticamente; é o orquestrador que consolida o ledger.
- A pasta `_progresso/` é ignorada por globs de canônico (nenhum script a varre).
