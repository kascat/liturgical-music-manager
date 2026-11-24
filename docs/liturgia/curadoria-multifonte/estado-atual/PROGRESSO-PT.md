# PROGRESSO — extração da liturgia do Pocket Terço por IA

> ⚠️ **MODO ATUAL (desde 2026-10-10): por FALTANTES (gap-fill por dia litúrgico).** O **sweep
> cronológico dia-a-dia está PAUSADO** (reservado para QA). O ledger de retomada agora é
> [`estado-atual/FALTANTES.md`](estado-atual/FALTANTES.md); o plano é
> [`estado-atual/PLANO-PT-faltantes.md`](estado-atual/PLANO-PT-faltantes.md)
> e a §16 de [`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md). **Retome com `/faltantes`** — **NÃO** use a skill
> `extrair-liturgia-pt` nem `/continuar-liturgia`/`/liturgia` (são do sweep legado).
>
> A seção **Estado** abaixo é do **sweep** (pausado). Uma nova sessão do sweep leria a seção
> **Estado** e continuaria de `proxima_data`; os itens abaixo ficam como histórico/QA.

> Ledger do processo descrito em [`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md). **Este é o ponto de
> retomada:** uma nova sessão lê a seção **Estado** e continua a partir de `proxima_data`.
> Atualize a seção **Estado** e o **Diário** a cada data processada.
>
> **Como retomar (sweep, sessão nova):** ler `regras/10-processo-extracao-pt.md` + `regras/11-chaves-canonico-v2.md` + este arquivo;
> começar em `proxima_data`, processando **500 dias** (ou até parar); a **fonte única** é
> `dados/dias/<slug>.json` (sem arquivo por data). Skill: `extrair-liturgia-pt`.
> **Atalho:** digite **`/continuar-liturgia`** (ou **`/liturgia`**) na sessão nova — custom
> command que injeta o prompt de retomada (lê o `proxima_data`, pergunta o modo e exige
> **checkpoint por dia**, §15).

## Estado

- ultima_data_processada: 2025-01-27
- proxima_data: 2025-01-26
- etapa: 1
- dias_processados: 613
- atualizado_em: 2026-10-10
- obs: **Modo B (sessão única)** — retomada dia a dia a partir de 2025-04-20 (Páscoa de 2025), com checkpoint por dia (`_progresso/<data>.json`). 2025: até o Advento = ciclo C; dez/2025 = ciclo A.
- direcao: decrescente (2026-09-29 → 2021-01-01)

## Diário (data ou faixa processada)

> Em lotes grandes, registrar **faixas** + datas notáveis; o essencial é `proxima_data`/`dias_processados`.

| data / faixa | slugs atingidos | observação |
|---|---|---|
| 2025-01-27 | tc-s3-seg | Segunda-feira da 3ª Semana do TC: **canônico criado do zero**. Ferial I (Hb 9 / Sl 97 / Mc 3,22-30); gradual da entrada com variante C (Sl 96). Pendência #11. Modo B. |
| 2025-01-28 | sao-tomas-de-aquino-presbitero-e-doutor-da-igreja + tc-s3-ter | São Tomás de Aquino (Memória): antífonas/orações próprias no slug do santo; leituras ferais I (Hb 10 / Sl 39 / Mc 3) na féria. Modo B. |
| 2025-01-29 | tc-s3-qua | Quarta-feira da 3ª Semana do TC: adicionada variante **ferial I** (Hb 10,11-18 / Sl 109) + evidência 2025. 15 itens. Modo B. |
| 2025-01-30 | tc-s3-qui | Quinta-feira da 3ª Semana do TC: adicionada variante **ferial I** (Hb 10,19-25 / Sl 23) + evidência 2025. 15 itens. Modo B. |
| 2025-01-31 | sao-joao-bosco-presbitero + tc-s3-sex | São João Bosco (Memória): antífonas/orações próprias no slug do santo; leituras ferais I (Hb 10 / Sl 36 / Mc 4) na féria. Modo B. |
| 2025-02-01 | tc-s3-sab | Sábado da 3ª Semana do TC: adicionada variante **ferial I** (Hb 11 / Lc 1) + evidência 2025; gradual da entrada varia por ciclo (criada variante C, Sl 96). Pendência #11. Modo B. |
| 2025-02-02 | apresentacao-do-senhor | Apresentação do Senhor (Festa): já consolidada; em 2025 caiu num domingo (Hb 2 como 2ª leitura). Evidência 2025 adicionada; suprime tc-s4-dom. Modo B. |
| 2025-02-03 | tc-s4-seg | Segunda-feira da 4ª Semana do TC: **canônico criado do zero** (em 2026 suprimido pela Apresentação). Ferial I (Hb 11 / Sl 30 / Mc 5). **Correção:** gradual da comunhão das férias da 4ª semana varia por ciclo (A: Mt 5; B/C: Sl 30) — separado em ciclo A/C em ter/qua/qui/sex/sab. Pendência #10. Modo B. |
| 2025-02-04 | tc-s4-ter | Terça-feira da 4ª Semana do TC: adicionada variante **ferial I** (Hb 12,1-4 / Sl 21) + evidência 2025. 15 itens. Modo B. |
| 2025-02-05 | santa-agueda-virgem-e-martir + tc-s4-qua | Santa Águeda (Memória): antífonas/orações próprias no slug do santo; leituras ferais I (Hb 12 / Sl 102 / Mc 6) na féria. Modo B. |
| 2025-02-06 | santos-paulo-miki-e-companheiros-martires + tc-s4-qui | Ss. Paulo Miki e comp. (Memória): antífonas/orações próprias no slug do santo; leituras ferais I (Hb 12 / Sl 47 / Mc 6) na féria. Modo B. |
| 2025-02-07 | tc-s4-sex | Sexta-feira da 4ª Semana do TC: adicionada variante **ferial I** (Hb 13,1-8 / Sl 26) + evidência 2025. 15 itens. Modo B. |
| 2025-02-08 | tc-s4-sab | Sábado da 4ª Semana do TC: adicionada variante **ferial I** (Hb 13 / Sl 22) + evidência 2025. 15 itens. Modo B. |
| 2025-02-09 | tc-s5-dom | 5º Domingo do TC: adicionado o **ciclo C** (Is 6 / Sl 137 / 1Cor 15 / Lc 5) + evidência 2025; falta o ciclo B. Modo B. |
| 2025-02-10 | santa-escolastica-virgem + tc-s5-seg | Santa Escolástica (Memória): antífonas/orações próprias no slug do santo; leituras ferais I (Gn 1 / Sl 103 / Mc 6) na féria. Modo B. |
| 2025-02-11 | tc-s5-ter | Terça-feira da 5ª Semana do TC: adicionada variante **ferial I** (Gn 1,20-2,4a / Sl 8) + evidência 2025; memória facultativa N. Sra. de Lourdes. 15 itens. Modo B. |
| 2025-02-12 | tc-s5-qua | Quarta-feira da 5ª Semana do TC: adicionada variante **ferial I** (Gn 2,4b-9.15-17 / Sl 103) + evidência 2025. 15 itens. Modo B. |
| 2025-02-13 | tc-s5-qui | Quinta-feira da 5ª Semana do TC: adicionada variante **ferial I** (Gn 2,18-25 / Sl 127) + evidência 2025. 15 itens. Modo B. |
| 2025-02-14 | santos-cirilo-monge-e-metodio-bispo + tc-s5-sex | Ss. Cirilo e Metódio (Memória): antífonas próprias no slug do santo; leituras ferais I (Gn 3 / Sl 31 / Mc 7) na féria. Modo B. |
| 2025-02-15 | tc-s5-sab | Sábado da 5ª Semana do TC: adicionada variante **ferial I** (Gn 3 / Sl 89) + evidência 2025. 15 itens. Modo B. |
| 2025-02-16 | tc-s6-dom | 6º Domingo do TC: adicionado o **ciclo C** (Jr 17 / Sl 1 / 1Cor 15 / Lc 6) + evidência 2025; falta o ciclo B. Modo B. |
| 2025-02-17 | tc-s6-seg | Segunda-feira da 6ª Semana do TC: adicionada variante **ferial I** (Gn 4 / Sl 49) + evidência 2025. 15 itens. Modo B. |
| 2025-02-18 | tc-s6-ter | Terça-feira da 6ª Semana do TC: adicionada variante **ferial I** (Gn 6 / Sl 28) + evidência 2025; corrigida ref. da aclamação (Jo 14,2→14,23). 15 itens. Modo B. |
| 2025-02-19 | tc-s6-qua | Quarta-feira da 6ª Semana do TC: **canônico criado do zero** (em 2026 caiu na Quaresma). Ferial I (Gn 8 / Sl 115); falta o ferial II. Modo B. |
| 2025-02-20 | tc-s6-qui | Quinta-feira da 6ª Semana do TC: **canônico criado do zero** (em 2026 caiu na Quaresma). Ferial I (Gn 9 / Sl 101); falta o ferial II. Modo B. |
| 2025-02-21 | tc-s6-sex | Sexta-feira da 6ª Semana do TC: **canônico criado do zero** (em 2026 caiu na Quaresma). Ferial I (Gn 11 / Sl 32); gradual da comunhão próprio da féria; falta o ferial II. Modo B. |
| 2025-02-22 | catedra-de-sao-pedro-apostolo | Cátedra de São Pedro (Festa): **canônico criado do zero** (em 2026 caiu no 1º Domingo da Quaresma); suprime tc-s6-sab em 2025. Modo B. |
| 2025-02-23 | tc-s7-dom | 7º Domingo do TC: **canônico criado do zero** (em 2026 a 7ª semana suprimida). Ciclo C (1Sm 26 / Sl 102 / 1Cor 15 / Lc 6); faltam A e B. Modo B. |
| 2025-02-24 | tc-s7-seg | Segunda-feira da 7ª Semana do TC: **canônico criado do zero** (em 2026 suprimido pela Quaresma). Ferial I (Eclo 1 / Sl 92); falta o ferial II. Modo B. |
| 2025-02-25 | tc-s7-ter | Terça-feira da 7ª Semana do TC: **canônico criado do zero** (em 2026 suprimido pela Quaresma). Ferial I (Eclo 2 / Sl 36); falta o ferial II. Modo B. |
| 2025-02-26 | tc-s7-qua | Quarta-feira da 7ª Semana do TC: **canônico criado do zero** (em 2026 suprimido pela Quaresma). Ferial I (Eclo 4 / Sl 118); falta o ferial II. Modo B. |
| 2025-02-27 | tc-s7-qui | Quinta-feira da 7ª Semana do TC: **canônico criado do zero** (em 2026 suprimido pela Quaresma). Ferial I (Eclo 5 / Sl 1); falta o ferial II. Modo B. |
| 2025-02-28 | tc-s7-sex | Sexta-feira da 7ª Semana do TC: **canônico criado do zero** (em 2026 suprimido pela Quaresma). Ferial I (Eclo 6 / Sl 118); falta o ferial II. Modo B. |
| 2025-03-01 | tc-s7-sab | Sábado da 7ª Semana do TC: **canônico criado do zero** (em 2026 suprimido pela Quaresma). Ferial I (Eclo 17 / Sl 102); falta o ferial II. Modo B. |
| 2025-03-02 | tc-s8-dom | 8º Domingo do TC: **canônico criado do zero** (em 2026 a 8ª semana foi suprimida pela Quaresma). Ciclo C (Eclo 27 / Sl 91 / 1Cor 15 / Lc 6); faltam A e B. Modo B. |
| 2025-03-03 | tc-s8-seg | Segunda-feira da 8ª Semana do TC: **canônico criado do zero** (ferial I: Eclo 17 / Sl 31); falta o ferial II. Modo B. |
| 2025-03-04 | tc-s8-ter | Terça-feira da 8ª Semana do TC: **ferial I** adicionada (Eclo 35 / Sl 49) + evidência 2025 nos comuns; memória facultativa São Casimiro. Modo B. |
| 2025-03-05 | quarta-feira-de-cinzas | Quarta-feira de Cinzas: já consolidada a partir de 2026-02-18; evidência 2025 confirmada; antífona de entrada (gradual) enriquecida com o verso do salmo de 2025. Modo B. |
| 2025-03-06 | quar-pos-cinzas-qui | Quinta-feira depois das Cinzas: já consolidado a partir de 2026-02-19; evidência 2025 confirmada. Modo B. |
| 2025-03-07 | quar-pos-cinzas-sex | Sexta-feira depois das Cinzas: já consolidado a partir de 2026-02-20; evidência 2025 confirmada (diferenças menores). Modo B. |
| 2025-03-08 | quar-pos-cinzas-sab | Sábado depois das Cinzas: já consolidado a partir de 2026-02-21; evidência 2025 confirmada (diferenças menores). Modo B. |
| 2025-03-09 | quar-s1-dom | 1º Domingo da Quaresma (ciclo C): já totalmente consolidado (A/B/C; evidências 2024/2025/2026); conferido o ciclo C de 2025. Modo B. |
| 2025-03-10 | quar-s1-seg | Segunda-feira da 1ª Semana da Quaresma: já consolidado a partir de 2026-02-23; evidência 2025 confirmada; typo na coleta de 2025. Modo B. |
| 2025-03-11 | quar-s1-ter | Terça-feira da 1ª Semana da Quaresma: já consolidado a partir de 2026-02-24; evidência 2025 confirmada. Modo B. |
| 2025-03-12 | quar-s1-qua | Quarta-feira da 1ª Semana da Quaresma: já consolidado a partir de 2026-02-25; evidência 2025 confirmada; coleta de 2025 agramatical (mantida a de 2026). Modo B. |
| 2025-03-13 | quar-s1-qui | Quinta-feira da 1ª Semana da Quaresma: já consolidado a partir de 2026-02-26; evidência 2025 confirmada (texto idêntico). Modo B. |
| 2025-03-14 | quar-s1-sex | Sexta-feira da 1ª Semana da Quaresma: já consolidado a partir de 2026-02-27; evidência 2025 confirmada. Modo B. |
| 2025-03-15 | quar-s1-sab | Sábado da 1ª Semana da Quaresma: já consolidado a partir de 2026-02-28; evidência 2025 confirmada (texto idêntico). Modo B. |
| 2025-03-16 | quar-s2-dom | 2º Domingo da Quaresma (ciclo C): já totalmente consolidado (A/B/C; evidências 2024/2025/2026); conferido o ciclo C de 2025. Modo B. |
| 2025-03-17 | quar-s2-seg | Segunda-feira da 2ª Semana da Quaresma: já consolidado a partir de 2026-03-02; evidência 2025 confirmada; memória facultativa São Patrício. Modo B. |
| 2025-03-18 | quar-s2-ter | Terça-feira da 2ª Semana da Quaresma: já consolidado a partir de 2026-03-03; evidência 2025 confirmada; memória facultativa São Cirilo sem textos próprios. Modo B. |
| 2025-03-19 | sao-jose | São José (Solenidade): já consolidada a partir de 2026-03-19; conteúdo idêntico; suprime quar-s2-qua em 2025. Modo B. |
| 2025-03-20 | quar-s2-qui | Quinta-feira da 2ª Semana da Quaresma: já consolidado a partir de 2026-03-05; evidência 2025 confirmada; divergência na coleta (“sejamos” × “sejam”). Modo B. |
| 2025-03-21 | quar-s2-sex | Sexta-feira da 2ª Semana da Quaresma: já consolidado a partir de 2026-03-06; evidência 2025 confirmada (só pontuação). Modo B. |
| 2025-03-22 | quar-s2-sab | Sábado da 2ª Semana da Quaresma: já consolidado a partir de 2026-03-07; evidência 2025 confirmada (diferenças menores). Modo B. |
| 2025-03-23 | quar-s3-dom | 3º Domingo da Quaresma (ciclo C): já totalmente consolidado (A/B/C; evidências 2024/2025/2026); conferido o ciclo C de 2025. Modo B. |
| 2025-03-24 | quar-s3-seg | Segunda-feira da 3ª Semana da Quaresma: já consolidado a partir de 2026-03-09; evidência 2025 confirmada (diferenças menores). Modo B. |
| 2025-03-25 | anunciacao-do-senhor | Anunciação do Senhor (Solenidade): já consolidada (evidências 2021/2025/2026); em 2025 caiu na terça e suprimiu a féria quar-s3-ter. Modo B. |
| 2025-03-26 | quar-s3-qua | Quarta-feira da 3ª Semana da Quaresma: já consolidado a partir de 2026-03-11; evidência 2025 confirmada (texto idêntico). Modo B. |
| 2025-03-27 | quar-s3-qui | Quinta-feira da 3ª Semana da Quaresma: já consolidado a partir de 2026-03-12; evidência 2025 confirmada. Modo B. |
| 2025-03-28 | quar-s3-sex | Sexta-feira da 3ª Semana da Quaresma: já consolidado a partir de 2026-03-13; evidência 2025 confirmada (só pontuação). Modo B. |
| 2025-03-29 | quar-s3-sab | Sábado da 3ª Semana da Quaresma: já consolidado a partir de 2026-03-14; evidência 2025 confirmada; PT-2025 com coleta duplicada (erro), mantida a de 2026. Modo B. |
| 2025-03-30 | quar-s4-dom | 4º Domingo da Quaresma “Laetare” (ciclo C): adicionadas variantes C (Js 5 / Sl 33 / 2Cor 5 / Lc 15 — filho pródigo / ofertório Sl 12 / comunhão Lc 15,32); **ofertório e comunhão também variam por ciclo**; falta o ciclo B. Modo B. |
| 2025-03-31 | quar-s4-seg | Segunda-feira da 4ª Semana da Quaresma: já consolidado a partir de 2026-03-16; evidência 2025 confirmada (texto idêntico). Modo B. |
| 2025-04-01 | quar-s4-ter | Terça-feira da 4ª Semana da Quaresma: já consolidado a partir de 2026-03-17; evidência 2025 confirmada (diferenças menores). Modo B. |
| 2025-04-02 | quar-s4-qua | Quarta-feira da 4ª Semana da Quaresma: já consolidado a partir de 2026-03-18; evidência 2025 confirmada; memória facultativa São Francisco de Paula sem textos próprios. Modo B. |
| 2025-04-03 | quar-s4-qui | Quinta-feira da 4ª Semana da Quaresma: **canônico criado do zero** (em 2026 a data caiu em São José). 12 itens. Modo B. |
| 2025-04-04 | quar-s4-sex | Sexta-feira da 4ª Semana da Quaresma: já consolidado a partir de 2026-03-20; evidência 2025 confirmada; memória facultativa Santo Isidoro sem textos próprios. Modo B. |
| 2025-04-05 | quar-s4-sab | Sábado da 4ª Semana da Quaresma: já consolidado a partir de 2026-03-21; evidência 2025-04-05 confirmada; memória facultativa S. Vicente Ferrer sem textos próprios. Modo B. |
| 2025-04-06 | quar-s5-dom | 5º Domingo da Quaresma (ciclo C): adicionadas as variantes C (Is 43 / Sl 125 / Fl 3 / Jo 8,1-11 / comunhão da adúltera) e evidência 2025 nos itens comuns; falta o ciclo B. Modo B. |
| 2025-04-07 | quar-s5-seg | 2ª feira da 5ª Semana da Quaresma: **feria variável por ciclo** — corrigido (2025 = ciclo C → Jo 8,12-20); criadas variantes A/B/C de evangelho e antífonas de comunhão; adicionada 1ª leitura forma breve (Dn 13,41c-62). Pendência #8 (inconsistência do PT‑2024). Modo B. |
| 2025-04-08 | quar-s5-ter | Terça-feira da 5ª Semana da Quaresma: já consolidado a partir de 2026-03-24; evidência 2025-04-08 confirmada (texto idêntico). Modo B. |
| 2025-04-09 | quar-s5-qua | Quarta-feira da 5ª Semana da Quaresma: **canônico criado do zero** (em 2026 a data caiu na Anunciação do Senhor). 12 itens. Modo B. |
| 2025-04-10 | quar-s5-qui | Quinta-feira da 5ª Semana da Quaresma: conteúdo já consolidado a partir de 2026-03-26; evidência 2025-04-10 confirmada (texto idêntico). Modo B. |
| 2025-04-11 | quar-s5-sex | Sexta-feira da 5ª Semana da Quaresma: conteúdo já consolidado a partir de 2026-03-27; evidência 2025-04-11 confirmada; memória facultativa Santo Estanislau sem textos próprios. Modo B. |
| 2025-04-12 | quar-s5-sab | Sábado da 5ª Semana da Quaresma: conteúdo já consolidado a partir de 2026-03-28 (mesmo dia litúrgico); evidência 2025-04-12 confirmada; divergência de redação do Missal na 1ª leitura anotada. Modo B. |
| 2025-04-13 | domingo-de-ramos | Ramos (ciclo C): merge no fixo; adicionados `evangelho_procissao` C (Lc 19,28-40) e Paixão breve C (Lc 23,1-49). Modo B. |
| 2025-04-14 | quar-s6-seg | Segunda-feira Santa: conteúdo fixo; merge em `quar-s6-seg.json`. Modo B. |
| 2025-04-15 | quar-s6-ter | Terça-feira Santa: conteúdo fixo; merge em `quar-s6-ter.json`. Modo B. |
| 2025-04-16 | quar-s6-qua | Quarta-feira Santa: conteúdo fixo; merge em `quar-s6-qua.json`. Modo B. |
| 2025-04-17 | quar-s6-qui | Quinta-feira Santa (Ceia do Senhor): conteúdo fixo; merge em `quar-s6-qui.json`. Modo B. |
| 2025-04-18 | quar-s6-sex | Sexta-feira Santa: conteúdo fixo; merge em `quar-s6-sex.json` (evidência 2025). Modo B. |
| 2025-04-19 | quar-s6-sab | **Vigília Pascal 2025** (ciclo C): merge em `quar-s6-sab.json`; adicionado **evangelho ciclo C** (Lc 24,1-12); 7 leituras fixas confirmadas. Modo B. |
| 2025-04-20 | pascoa | Páscoa de 2025 (ciclo C): merge em `pascoa.json` (evidência 2025); **Coleta corrigida** ("Concede"→"Concedei", typo do PT 2026); opção 2 do Evangelho (Lc 24) **não** apareceu em 2025. Modo B. |
| **2026-09-02 → 2025-04-21 (500 dias)** | todo o recorte | **LOTE DE 500 DIAS CONCLUÍDO** (446 canônicos, 5.856 itens; ver faixas abaixo). Próximo lote: `proxima_data` = 2025-04-20. |
| 2025-08-31 → 2025-04-21 (133 dias) | TC (semanas 12–22), Tempo Pascal, solenidades e memórias | **Lote grande**. 2025 = ciclo C / ferial I. Ver *Log de atenção*. |
| 2025-06-19 | corpus-christi | Solenidade (C); suprime féria |
| 2025-06-15 | santissima-trindade | Solenidade (C) |
| 2025-06-01 | ascensao | Transferida ao domingo; completa B/C |
| 2025-05-31 | visitacao-de-nossa-senhora | Festa (nova); féria suprimida |
| 2025-05-03 | santos-filipe-e-tiago-apostolos | Festa (nova) |
| 2025-04-25 | pas-s1-sex | São Marcos suprimido pela Oitava |
| 2025-04-24 → 2025-04-21 | pas-s1-qui/qua/ter/seg | Oitava da Páscoa (fim do lote) |
| 2025-12-31 → 2025-09-01 (122 dias) | Advento/Natal/TC (C e A), solenidades e memórias | **Lote grande**. 2026-10..12 não existe (fora do sweep) → criação do zero. Ver *Log de atenção*. |
| 2025-12-24 | adv-d24 + natal-noite | Natal (Noite + féria do Advento); `natal-vigilia`/`natal-aurora` sem conteúdo no PT |
| 2025-12-25 | natal-do-senhor | Solenidade; evangelho longa/breve (Jo 1) |
| 2025-12-08 | imaculada-conceicao | Solenidade; suprime féria |
| 2025-12-07 | adv-s2-dom | 2º Domingo Advento com **ciclos A/B/C completos** |
| 2025-11-23 | cristo-rei | Solenidade (C); suprime o 34º Domingo |
| 2025-11-02 | finados | Solenidade; suprime o 31º Domingo |
| 2025-11-01 | todos-os-santos | Solenidade; suprime o 30º Domingo; sem Vigília no PT |
| 2025-11-09 | dedicacao-da-basilica-de-latrao | Festa; suprime o 32º Domingo |
| 2025-10-12 | nossa-senhora-da-conceicao-aparecida | Solenidade; `tc-s28-dom` suprimido |
| 2025-09-15 | nossa-senhora-das-dores | Férial suprimida; **resolveu a pendência #1** (texto de "Depois da Comunhão" obtido em 2025-09-14) |
| 2025-09-14 | exaltacao-da-santa-cruz | Festa (65) presume o 24º Domingo |
| 2025-09-08 | natividade-de-nossa-senhora | Festa; suprime féria |
| 2026-03-31 → 2026-01-01 (90 dias) | Quaresma (férias/domingos, semanas 1–6), Semana Santa, Natal, TC (semanas 1–6) | **Lote grande** processado. Ver *Log de atenção*. |
| 2026-03-29 | domingo-de-ramos | Ramos + Paixão (2 evangelhos; slot novo `evangelho_procissao`; Paixão forma longa/breve) |
| 2026-03-25 | anunciacao-do-senhor | Solenidade; féria `quar-s5-qua` suprimida |
| 2026-03-19 | sao-jose | Solenidade; suprime `quar-s4-qui`; 2 evangelhos e 2 comunhão gradual |
| 2026-03-15 | quar-s4-dom | Domingo 4º Quaresma (A); evangelho longa/breve |
| 2026-03-01/08/22 | quar-s2-dom/quar-s3-dom/quar-s1-dom | Domingos 1–3 da Quaresma com **ciclos A/B/C completos** |
| 2026-02-18 | quarta-feira-de-cinzas | Início da Quaresma |
| 2026-02-15 | tc-s6-dom | Domingo 6 TC |
| 2026-02-02 | apresentacao-do-senhor | Festa; féria `tc-s4-seg` suprimida |
| 2026-01-11 | batismo-do-senhor | Fim do Tempo do Natal |
| 2026-01-04 | epifania | Epifania transferida ao domingo |
| 2026-01-01 | santa-maria-mae-de-deus | Solenidade (Oitava do Natal) |
| 2026-05-31 → 2026-04-01 (61 dias) | Tempo Pascal (férias/domingos), Tríduo, solenidades | **Lote grande** processado. Ver *Log de atenção*. |
| 2026-05-31 | santissima-trindade | Solenidade; `tc-s9-dom` e Visitação suprimidos |
| 2026-05-25 | mae-da-igreja | Memória c/ liturgia própria; féria suprimida |
| 2026-05-24 | pentecostes | Solenidade; 2ª leitura/evangelho repetem ciclo A nos anos B/C (divergência) |
| 2026-05-23 | pas-s7-sab + pentecostes-vigilia | Vigília só como "Ou:" no PT (sem antífonas próprias) |
| 2026-05-17 | ascensao | Transferida p/ o domingo; suprime o 7º Domingo da Páscoa |
| 2026-05-14 | sao-matias-apostolo | Festa; féria suprimida |
| 2026-05-10 | pas-s6-dom | PT trouxe 2ª opção = leituras do 7º Domingo (transferência da Ascensão) |
| 2026-04-25 | sao-marcos-evangelista | Festa; féria suprimida |
| 2026-04-05 | pascoa | Solenidade; 2ª leitura/evangelho como opções (`opção 2`), não ciclos |
| 2026-04-04 | quar-s6-sab | **Vigília Pascal** (39 itens): extras (bênção do fogo, Exulte breve), 7 leituras + orações + salmos/cânticos, epístola (Rm 6), evangelho A/B/C |
| 2026-04-03 | quar-s6-sex | Sexta-feira da Paixão (sem Missa); Oração Universal e Adoração da Cruz como `extra_*` |
| 2026-04-02 | quar-s6-qui | Quinta-feira Santa (Ceia do Senhor) |
| 2026-04-01 | quar-s6-qua | Quarta-feira Santa |
| 2026-09-02 → 2026-06-01 (94 dias) | férias do TC (semanas 6–22), domingos (6–22), e celebrações próprias | **Lote grande** processado (2026-09-02…2026-06-01). Ver *Log de atenção* e relatórios; datas notáveis abaixo. |
| 2026-09-02 | tc-s22-qua | Férial quarta (II); comunhão gradual **própria da féria** (`-feria-4-custom-2`, Lc 6) |
| 2026-09-01 | tc-s22-ter | Férial terça (II); 1Cor 2,10b-16 / Sl 144 |
| 2026-08-31 | tc-s22-seg | Férial segunda (II); comunhão gradual própria (`-feria-2-custom-2`, Lc 4,22) |
| 2026-08-29 | martirio-de-sao-joao-batista | Memória c/ leituras próprias fixas; féria `tc-s21-sab` suprimida |
| 2026-08-28 | santo-agostinho-bispo-e-doutor-da-igreja + tc-s21-sex | Leituras ferais → féria |
| 2026-08-27 | santa-monica + tc-s21-qui | Leituras ferais → féria |
| 2026-08-24 | sao-bartolomeu-apostolo | Festa; féria `tc-s21-seg` suprimida |
| 2026-08-23 | tc-s21-dom | Domingo 21 TC (A) |
| 2026-08-16 | assuncao | Solenidade transferida do dia 15 (sáb) p/ domingo; `tc-s20-dom` suprimido; `assuncao-vigilia` sem formulação no PT |
| 2026-08-10 | sao-lourenco-diacono-e-martir | Festa; féria suprimida; 2 opções de entrada/ofertório |
| 2026-08-06 | transfiguracao-do-senhor | Festa; evangelho varia por ciclo (A/B/C registrados) |
| 2026-07-25 | sao-tiago-apostolo | Festa |
| 2026-07-22 | santa-maria-madalena | Festa; 2 opções de 1ª leitura |
| 2026-07-16 | nossa-senhora-do-carmo | Festa |
| 2026-07-11 | sao-bento-abade | Memória c/ próprias + leituras ferais |
| 2026-07-03 | sao-tome-apostolo | Festa |
| 2026-06-28 | santos-pedro-e-sao-paulo | **Solenidade transferida de 29/06 (seg) para o domingo 28/06**; suprime o 13º Domingo |
| 2026-06-24 | natividade-de-sao-joao-batista | Solenidade; féria suprimida |
| 2026-06-12 | sagrado-coracao | Solenidade; leituras por ciclo (A registrado) |
| 2026-06-11 | sao-barnabe-apostolo | Memória c/ liturgia própria |
| 2026-06-04 | corpus-christi | Solenidade; leituras por ciclo (A registrado; B/C pendentes) |
| 2026-06-01 | sao-justino-martir + tc-s9-seg | Leituras ferais → féria |
| 2026-09-29 | santos-miguel-gabriel-e-rafael-arcanjos | Festa domina; féria `tc-s26-ter` suprimida; 1ª leitura com 2 opções; antífona gradual com 2 refs |
| 2026-09-28 | tc-s26-seg | Férial (II na 1ª leitura/salmo); memórias facultativas São Venceslau/São Lourenço Ruiz não têm liturgia própria no PT; comunhão ferial com 2 opções |
| 2026-09-27 | tc-s26-dom | Domingo 26 TC (ciclo A); memória São Vicente de Paulo comemorada sem texto; 2ª leitura com forma breve; antífonas fixas |
| 2026-09-26 | tc-s25-sab | Férial sábado (II); antífonas/orações = extensão do 25º Domingo; memórias facultativas Santa Maria no Sábado / Cosme e Damião |
| 2026-09-25 | tc-s25-sex | Férial sexta (II); cross-check 2025-09-26 (ano I) confirmou I/II; bloco de UI "Abstinência de carne" ignorado |
| 2026-09-24 | tc-s25-qui | Férial quinta (II); 1ª leitura Ecl 1 e Sl 89; antífonas = extensão |
| 2026-09-23 | sao-pio-de-pietrelcina-presbitero + tc-s25-qua | Memória assume o dia: **antífonas/orações próprias do santo**; **leituras ferais** (Pr 30/Sl 118/Lc 9,1-6) → féria. Confirmado por 2024-09-25 (féria pura) |
| 2026-09-22 | tc-s25-ter | Férial terça (II); 1ª leitura Pr 21 e Sl 118 |
| 2026-09-21 | sao-mateus-apostolo-e-evangelista | Festa (ordem 45) assume o dia; féria `tc-s25-seg` suprimida; leituras próprias (Ef 4/Sl 18/Mt 9) |
| 2026-09-20 | tc-s25-dom | Domingo 25 TC (ciclo A); memória André Kim comemorada sem texto; antífonas = base da extensão |
| 2026-09-19 | tc-s24-sab | Férial sábado (II); antífonas = extensão do 24º Domingo; memórias facultativas Santa Maria no Sábado / São Januário |
| 2026-09-18 | tc-s24-sex | Férial sexta (II); 1ª leitura 1Cor 15,12-20 e Sl 16 |
| 2026-09-17 | tc-s24-qui | Férial quinta (II); 1Cor 15,1-11 e Sl 117; memórias facultativas Roberto Belarmino / Hildegarda |
| 2026-09-16 | santos-cornelio-papa-e-cipriano-bispo-martires + tc-s24-qua | Memória com antífonas/orações próprias (2 opções em entrada/comunhão); **leituras ferais** → féria (confirmado por 2024-09-18). 1ª leitura rotulada "Segunda Leitura" no PT |
| 2026-09-15 | nossa-senhora-das-dores | Memória com **liturgia própria** (Hb 5 / Sl 30 / **sequência Stabat Mater** / **2 opções de Evangelho**); féria tc-s24-ter sem conteúdo |
| 2026-09-14 | exaltacao-da-santa-cruz | Festa com leituras próprias (Nm 21 / Sl 77 / Fl 2 / Jo 3); féria tc-s24-seg suprimida; **PT sem texto no "Depois da Comunhão"** (pendência) |
| 2026-09-13 | tc-s24-dom | Domingo 24 TC (ciclo A); memória João Crisóstomo comemorada sem texto; antífonas = base da extensão |
| 2026-09-12 | tc-s23-sab | Férial sábado (II); extensão do 23º Domingo; memórias facultativas Santa Maria no Sábado / Santíssimo Nome de Maria |
| 2026-09-11 | tc-s23-sex | Férial sexta (II); 1Cor 9 e Sl 83 |
| 2026-09-10 | tc-s23-qui | Férial quinta (II); 1Cor 8 e Sl 138 |
| 2026-09-09 | tc-s23-qua | Férial quarta (II); 1Cor 7 e Sl 44; memória facultativa São Pedro Claver |
| 2026-09-08 | natividade-de-nossa-senhora | Festa (ordem 45) assume o dia; féria tc-s23-ter suprimida; **2 opções de 1ª leitura** e **2 opções de Sobre as Oferendas**; Evangelho com forma longa/breve |
| 2026-09-07 | tc-s23-seg | Férial segunda (II); 1Cor 5 e Sl 5; extensão do 23º Domingo |
| 2026-09-06 | tc-s23-dom | Domingo 23 TC (ciclo A); base da extensão |
| 2026-08-30 | tc-s22-dom | Domingo 22 TC (ciclo A); processado como base da extensão da semana 22 (fora de ordem) |
| 2026-09-05 | tc-s22-sab | Férial sábado (II); extensão do 22º Domingo; 1Cor 4,6b-15 e Sl 144 |
| 2026-09-04 | tc-s22-sex | Férial sexta (II); 1Cor 4,1-5 e Sl 36 |
| 2026-09-03 | sao-gregorio-magno-papa-e-doutor-da-igreja + tc-s22-qui | Memória com antífonas/orações próprias; **leituras ferais** (1Cor 3,18-23 / Sl 23 / Lc 5,1-11) → féria |

## Log de atenção (pontos importantes das etapas)

> Dúvidas em aberto e erros/nuances da fonte ficam em [`estado-atual/PENDENCIAS-PT.md`](estado-atual/PENDENCIAS-PT.md).

- **2026-09-28**: féria `tc-s26-seg` com memórias facultativas — **resolvido**: os links de
  melodia apontam para as antífonas do **26º Domingo do TC** → regra da **extensão**
  (antífonas da féria = domingo anterior), NÃO próprias dos mártires. Ver
  [`estado-atual/PENDENCIAS-PT.md`](estado-atual/PENDENCIAS-PT.md).
- **Chaves novas (2026-10-09)**: `video` (salmo) e `melodia` (antífona) no canônico. Mapeamento
  em [`regras/11-chaves-canonico-v2.md`](regras/11-chaves-canonico-v2.md). Aclamação: refrão em `refrao`, versículo em `texto`.
- **2026-09-29**: Festa (ordemDestaque 45) suprime a féria `tc-s26-ter` (ordem 10) → a féria
  fica sem canônico neste ano (preencher com outros anos). 1ª leitura da Festa com **2 opções**
  (Dn 7 / Ap 12) → `variante` `opção 1`/`opção 2`. Antífona de entrada **gradual** com 2
  referências (`Cf. MR: Sl 102, 20` e `Cf. LH: Sl 102, 1`) — as duas preservadas.

- **Convenção de variante para opções**: quando um slot traz alternativas (ex.: 2ª opção da
  antífona da comunhão), usar `variante` = `opção 2` (a 1ª fica `missal`/`''`/`opção 1`).

- **Regra da extensão confirmada (férias)**: as **antífonas/coleta/sobre-oferendas/depois-da-comunhão**
  das férias de uma semana são **as do domingo anterior** (ex.: `tc-s25-sex` e `tc-s25-sab` idênticas
  = 25º Domingo; melodia aponta para o domingo). Por isso podem repetir entre férias.
- **Domingo — 2ª leitura com forma breve**: parte do texto vem **entre colchetes** = trecho omitido
  na forma breve; preservar os colchetes e anotar em `observacao`.
- **Ruído de UI novo**: nas **sextas-feiras** o PT injeta um bloco catequético **"Abstinência de
  carne"** antes das antífonas — ignorar (não é liturgia).
- **Evangelho da féria é fixo** (igual em anos diferentes); a **aclamação** pode coincidir entre
  dias próximos (ex.: `Mc 10, 45` em 25/09 e 28/09) — não é erro.
- **Ferial I pendente** em `tc-s25-sex`/`tc-s25-sab`: preencher ao processar 2025-09-26 (ano I:
  Ag 1, 15b–2,9 / Sl 42). Registrado em `observacao` dos itens.
- **Memória (23/09, São Pio) — padrão confirmado**: a memória assume o dia com **antífonas e
  orações próprias**, mas as **leituras (1ª leitura/salmo/evangelho/aclamação) são FERAIS** →
  vão para o `slug` da féria (`tc-s25-qua`), não para o santo. Provado por **2024-09-25** (féria
  pura, mesmas leituras). **Regra:** ao encontrar memória, sempre checar se as leituras batem com
  a féria correspondente em outro ano; se sim, atribuí-las à féria.
- **Sl 89 repetido** em `tc-s25-qui` (24/09) e `tc-s25-sab` (26/09) do mesmo ano — registrado;
  pode ser do lecionário (semana lê Ecl/Pr) ou repetição de exibição do PT. Conferir depois.
- **Memórias — dois padrões observados** (sempre cruzar a féria em outro ano antes de decidir):
  1. **Só antífonas/orações próprias + leituras ferais** → leituras vão para a féria
     (ex.: Cornélio/Cipriano 16/09).
  2. **Liturgia totalmente própria** (leituras, salmo, sequência, 2 opções de Evangelho) → tudo
     no `slug` do santo; féria sem conteúdo (ex.: N. Sra. das Dores 15/09).
- **Sequência** existe na fonte como tipo próprio (`sequencia`), com forma **longa/breve** por
  colchetes (ex.: Stabat Mater, 15/09).
- **PT pode vir com seção vazia**: 14/09 (Exaltação) sem texto em "Depois da Comunhão" →
  pendência #1.
- **23º/24º Domingos**: antífonas/coleta/oferendas/comunhão das férias = do domingo (extensão);
  as férias de uma mesma semana repetem esses itens.

- **Ferial I pendente (classe)**: várias férias do TC têm só o `ferial: II` (anos pares
  processados até agora). A **variante I** será preenchida naturalmente quando o sweep alcançar
  as datas de ano ímpar do mesmo dia litúrgico (ver §5.1). Anotado em `observacao` dos itens.

- _(usar para: H1 do PT divergente do dia-título; provável Comum; divergência de texto entre
  anos; data que atingiu mais de um slug; dias com formulários (Vigília/Noite/Aurora/Dia);
  lacunas.)_

### Lote 2026-09-02 → 2026-06-01
- **Translações de solenidade (2026)**: São Pedro e Paulo **transferidos de 29/06 (seg) para
  o domingo 28/06**; Assunção transferida de 15/08 (sáb) para o domingo 16/08; Ascensão
  transferida para o domingo 17/05 (suprime o 7º Domingo da Páscoa). Conferir sempre no `liturgia-info`.
- **Antífona da comunhão (Gradual) das férias**: pode ter **variante própria da féria**
  (`...-comunhao-feria-N-custom-*`, ex.: feria-2/3/4/5/6/sabbato). Quando existe, registrar como
  item `gradual` da féria; senão é a do domingo (extensão).
- **"Ad libitum"** (antífona da comunhão do Gradual, ex.: 21º Domingo) modelado como
  `variante: "ad libitum"` (item autônomo) — decidir na curadoria.
- **Férias do TC — leituras I/II**: 2026 (par) preencheu só `ferial: II`; `ferial: I` fica
  registrado em `observacao` como "Variante I pendente" e é preenchido ao varrer os anos ímpares.

### Lote 2026-05-31 → 2026-04-01 (Tempo Pascal)
- **Triduum**: Vigília Pascal em `quar-s6-sab` (39 itens; extras + 7 leituras + orações +
  salmos/cânticos + epístola + evangelho A/B/C). Sexta-feira Santa (`quar-s6-sex`) sem Missa:
  Oração Universal e Adoração da Cruz como `extra_*`. Páscoa com 2ª leitura/evangelho como
  **opções** (`variante: "opção 2"`), não ciclos.
- **Férias do Tempo Pascal** têm antífonas/leituras **próprias** (NÃO extensão do domingo).
- **Pentecostes**: o PT repete 2ª leitura/evangelho do ciclo A nos anos B/C (divergência registrada).

### Lote 2026-03-31 → 2026-01-01
- **Quaresma**: férias têm antífonas/leituras próprias (não extensão); domingos 1º–3º foram
  preenchidos com **A/B/C completos**. Domingo de Ramos tem 2 evangelhos (`evangelho_procissao`
  + `evangelho`, Paixão longa/breve).
- **Slots novos criados**: `evangelho_procissao` (Ramos). Registrar em regras/11-chaves-canonico-v2.md se consolidado.

### Lote 2025-12-31 → 2025-09-01
- **Ciclo**: `2025` civil = **C** até o Advento; **dez/2025 (Advento) = A**. Sempre usar
  `liturgia-info` (não presumir pelo ano civil).
- **Férias do Advento** são fixas (`ferial: "*"`), não I/II. As antífonas das férias 17–24/12
  são próprias (férias privilegiadas). Sem canônico de 2026 para out–dez → criação do zero.
- **"Antes/depois da Epifania" (batismo)**: férias "antes" são regidas pela **DATA** (variam
  a cada ano); "depois" são estáveis por dia da semana.
- **Pendência #1 resolvida**: texto de "Depois da Comunhão" da Exaltação da Santa Cruz obtido
  em 2025-09-14 (ausente em 2026-09-14).

### Lote 2025-08-31 → 2025-04-21 (fim dos 500 dias)
- **Gradual da comunhão das férias/domingos varia por ciclo** (confirmado em 16ª–22ª semanas):
  variantes `C` acrescentadas onde 2026 (A) divergia; ex.: 22º (`comunhao-a` × `comunhao-bc`),
  18º (entrada `entrada-a` × `entrada-bc`; ofertório `ofertorio-ab` × `ofertorio-c`).
- **Tempo Pascal (férias)**: antífonas/leituras próprias; gradual da comunhão também varia por
  ciclo (A/B/C). Oitava da Páscoa = fixa. São Marcos (25/04/2025) suprimido pela Oitava.
- **Divergências registradas nos JSONs** (não bloqueiam): evangelho do PT-2026 em
  `tc-s18-seg`/`tc-s18-ter` (possível erro da fonte); convecção de colchetes (forma breve) —
  em `tc-s19-dom` os colchetes cercam o trecho da breve (contradiz nota de `tc-s26-dom` → revisar);
  redação divergente entre anos (PT revisou o Missal ~2024) — mantida a mais recente.
- **Reconciliações pendentes** (entre agentes que processaram semanas vizinhas): redação da
  extensão em `tc-s32-seg`/`tc-s32-ter` (2023) × demais `tc-s32-*` (2025); `tc-s33-sab`
  (evidência). Ver `divergencias` desses arquivos.
- **Novos canônicos criados do zero** (2026 os suprimia): `tc-s10-qui`, `tc-s12-qua`,
  `tc-s13-sex`, `tc-s15-qui`, `tc-s17-qua`, `tc-s18-qui`, `tc-s19-seg`, `tc-s16-qua`,
  `visitacao-de-nossa-senhora`, `santos-filipe-e-tiago-apostolos`, `natividade-...-vigilia`,
  entre outros.

### Execução e retomada (rodada 2026-10) — IMPORTANTE para a próxima sessão
- A **rodada de 500 dias** (2026-09-02 → 2025-04-21) foi executada no **Modo A (subagentes)**:
  o orquestrador dividiu em faixas de datas contíguas/disjuntas e disparou subagentes em
  paralelo; cada um gravou só os `<slug>.json` da sua faixa e o **marker por dia** em
  `_progresso/<data>.json`; o orquestrador agregou e atualizou este ledger/pendências.
- **Modos de execução, checkpoint por dia e retomada agora estão documentados em
  [`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md) §15** e o protocolo de subagentes em
  [`estado-atual/RUNBOOK-SUBAGENTES.md`](estado-atual/RUNBOOK-SUBAGENTES.md). Markers em
  [`_progresso/`](_progresso/README.md).
- **A sessão nova deve PERGUNTAR ao dono qual modo usar** (subagentes × sessão única). A
  confiabilidade/associação dia↔conteúdo é a mesma nos dois.
- **Crash-safety**: tanto no Modo A quanto no B, o dia só conta quando o marker é gravado
  **depois** dos JSONs do dia. Interrupção por limite de modelo gratuito/falta de crédito não
  perde dias já concluídos.
- **Bug corrigido nesta rodada**: o helper de montagem de férias injetava itens sem
  `evidencias`; corrigido em [`sistema/scripts/liturgia-assemble-feria.mjs`](sistema/scripts/liturgia-assemble-feria.mjs).
  Sempre validar os JSONs ao fim de cada onda/dia.

## Divergências entre anos (para curadoria)

- _(vazio)_

## Pendências pós-conclusão (só com confirmação do dono)

- [ ] Após terminar + validar + importar: executar
      [`estado-atual/PLANO-PT-limpeza.md`](estado-atual/PLANO-PT-limpeza.md)
      (remover intermediários, migrar as regras e armadilhas, atualizar docs e scripts). **Não
      fazer antes.**
