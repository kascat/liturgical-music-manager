# Revisão de textos — 3 últimas importações (resolvida)

> **Status:** ✅ resolvida (2026-12-03). Os 5 arquivos sinalizados foram corrigidos,
> os canônicos foram sincronizados com o work e a liturgia foi reimportada/validada.
> Ver §4 (resolução).
> **Escopo:** 33ª semana do TC, 34ª semana do TC e 1ª semana do Advento (incluindo dias
> paralelos e Ascensão/São José). **Origem do problema:** extração pt-PT da 34ª semana
> (Lecionário Liturgia.pt) — o texto de uma seção às vezes “puxa” a seção seguinte.
> **Regra:** a extração/importação de textos é **decisão da IA**, não cópia automática de
> script. Este relatório é uma **pista determinística**; a IA deve reler a fonte e delimitar.

## 1. Achados (varredura determinística em `docs/liturgia/conteudo/dias` e `data/.../dias`)

| Arquivo (docs e data) | Slot | Problema |
|---|---|---|
| `santa-catarina-de-alexandria-virgem-e-martir.json` | `evangelho` | **Contaminação**: após “Palavra da salvação.” vem a aclamação seguinte (`ALELUIA 2Cor 1,3b-4a — Refrão: Aleluia. Repete-se — Bendito seja Deus, Pai de misericórdia…`). |
| `santa-catarina…` | `salmo_1` | `texto` começa com `(R. cf. 7 ou Sl 141 (142), 7c)` e “Refrão: … / Ou: …” — o refrão deve ir em `refrao`; remover do `texto`. |
| `santa-catarina…` | `aclamacao` | `texto` termina em “Refrão” (marcador da fonte); o refrão deve ir em `refrao`. |
| `santa-cecilia-virgem-e-martir.json` | `salmo_1` | `(R. …)`, “Refrão: …”, “Ou: …” no `texto`; e ao fim aparece cabeçalho de página `LEITURA I / NO TEMPO PASCAL`. |
| `santa-cecilia…` | `aclamacao` | “Refrão” no `texto`. |
| `santa-cecilia…` | `evangelho` | Ao fim, cabeçalho `EVANGELHO 561` após “Palavra da salvação.”. |
| `santos-andre-dung-lac-presbitero-e-companheiros-martires.json` | `salmo_1` / `aclamacao` | `(R.5)`, “Refrão: …” no `texto`; “Refrão” no fim da aclamação. |
| `sao-clemente-i-papa-e-martir.json` | `salmo_1` / `aclamacao` | `(R. 2a)`, “Refrão: …” no `texto`; “Refrão” na aclamação. |
| `sao-columbano-abade.json` | `salmo_1` / `aclamacao` | `(R. 3)`, “Refrão: …” no `texto`; “Refrão” na aclamação. |
| `sao-columbano…` | `evangelho` | Ao fim, cabeçalho `EVANGELHO 635` após “Palavra da salvação.”. |

> Exemplo exato (Catarina, `evangelho`): depois de “Palavra da salvação.” o texto continua
> `ALELUIA 2Cor 1, 3b-4a · Refrão: Aleluia. Repete-se · Bendito seja Deus, Pai de misericórdia
> e Deus de toda a consolação… Refrão`. Isso **não** é o Evangelho.

## 2. O que a próxima sessão deve fazer (por item)

1. **Evangelho:** termina em “Palavra da salvação.” (ou “Palavra do Senhor.”/“Glória a vós,
   Senhor.” quando for o caso). Remover **tudo** depois: aclamação seguinte, `ALELUIA`,
   `Repete-se`, `Bendito seja Deus…`, `Refrão`, cabeçalhos de página (`EVANGELHO 561`,
   `LEITURA I`, `NO TEMPO PASCAL`), números.
2. **Leituras:** terminam em “Palavra do Senhor.”; remover o salmo/aclamação/cabeçalhos que
   vierem depois.
3. **Salmo:** `refrao` = refrão (ex.: “Como pássaro liberto…”; “Ide ao encontro de Cristo
   Senhor.”); `texto` = apenas as estrofes. Remover `(R. …)`, “Refrão:”, “Ou:” e cabeçalhos do
   `texto`.
4. **Aclamação:** `refrao` = “Aleluia…” (ou “Louvor e glória a ti…” na Quaresma); `texto` =
   versículo. Remover “Refrão”/“Repete-se” do `texto`.
5. **Conferir a fonte** (HTML do PT / Lecionário) e o **primeiro/último** trecho de cada item;
   se ficar em dúvida, registrar em `observacao`/`divergencias`.
6. **Corrigir nos dois lugares:** `docs/liturgia/conteudo/dias/<slug>.json` (canônico) e
   `data/liturgia/conteudo/dias/<slug>.json` (trabalho). Depois reimportar os dias afetados e
   validar.
7. **Não confiar só na varredura:** ela achou os padrões acima, mas a IA deve reler **todos** os
   itens das 3 últimas importações (33ª, 34ª, 1ª do Advento) — inclusive os que não foram
   sinalizados — para conferir delimitação, referências e limpeza.

## 3. Observações

- A varredura não sinalizou os arquivos da 33ª/1ª do Advento com esses padrões, mas **isso não
  é prova de correção**; a revisão por IA continua obrigatória.
- O problema veio da **extração pt-PT** da 34ª semana (o volume do Lecionário traz aclamações/
  cabeçalhos logo após as leituras). A 1ª do Advento usa o PT (pt-BR) para os dias e pt-PT só
  para leituras próprias dos santos; revisar também.

## 4. Resolução (2026-12-03)

1. **5 arquivos corrigidos** em `data/liturgia/conteudo/dias` e sincronizados em
   `docs/liturgia/conteudo/dias` e `docs/liturgia/curadoria-multifonte/dados/dias`:
   `santa-catarina`, `santa-cecilia`, `santos-andre-dung-lac`, `sao-clemente` e
   `sao-columbano`.
   - Salmo: refrão movido para `refrao`; `(R. …)`, “Refrão”, “Ou:” e cabeçalhos removidos do
     `texto` (o refrão alternativo ficou em `observacao`).
   - Aclamação: “Refrão” final removido do `texto`.
   - Evangelho: cabeçalhos (`EVANGELHO 561/635/481`) removidos; texto recortado em
     “Palavra da salvação.” (a aclamação de Catarina não faz parte do Evangelho).
2. **Canônicos sincronizados** com o work (que estava à frente): `santa-catarina` (6 itens de
   Missal), `santa-isabel` (leituras), `sao-clemente`/`sao-columbano` (coleta), `sao-francisco-xavier`
   (leituras), `santo-ambrosio` (leituras próprias), `santo-alberto-magno`, `santa-gertrudes`,
   `santa-margarida`, `dedicacao-das-basilicas`, `sao-joao-damasceno`, `sao-joao-diego`,
   `sao-nicolau` e `adv-s1-seg` (primeira leitura A/B/C).
   - **33ª semana (férias):** adicionadas as variantes que faltavam — `tc-s33-qui` ferial **II**
     (Ap 5,1-10 / Sl 149, do PT 2026-11-19) e `tc-s33-sex` ferial **I** (1Mc 4,36-37.52-59 /
     1Cr 29,10-12, do PT 2023-11-24). Referências de salmo completadas em `tc-s33-dom` (A),
     `tc-s33-ter` (II), `tc-s33-sex` (II), `tc-s34-sab` (II), `cristo-rei` (A) e `adv-s1-dom` (B).
3. **HTML do PT coletado e salvo** para 2026-11-19 → 2026-12-05 (17 dias) nos dois espelhos +
   manifesto atualizado (2.165 arquivos) — regra documentada em `INSTRUCOES.md` §2.1.
4. **Reimportação:** os 5 dias corrigidos foram reimportados com `--apply` (backup automático);
   `liturgia:validar`, `test:liturgia-conteudo`, `test:liturgical` e `test:regras-cantos` passaram.
5. **Cantos** das 3 semanas revisados: 33ª/CR (revisões existentes) e 1ª do Advento
   (ver `docs/plans/cadastro-automatico-cantos/dados/2026-advento-1/revisao-vinculos.md`).
