# FALTANTES — worklist de conteúdo litúrgico (Fase 0)

> **GERADO por** `sistema/scripts/liturgia-faltantes.ts` — **não editar à mão** (rode o script).
> Retomada do gap-fill: `regras/10-processo-extracao-pt.md` §16 · plano `estado-atual/PLANO-PT-faltantes.md`.
> Gerado em **2026-10-16**.

## Resumo

- Dias litúrgicos no DB: **653**
- Canônicos existentes (`dias/*.json`): **498**
- Calendário gerado: **2021–2026** (datas candidatas limitadas a esses anos + HTML do PT)

| Categoria | Nº |
|---|---|
| **gap-real** (acionável) | **0** |
| formulario-ausente | 6 |
| nao-ocorre-no-ciclo | 23 |
| sem-conteudo-proprio | 149 |
| completo | 475 |

> **gap-real** = falta dimensão/canônico com **data candidata** no PT (acionável agora).
> **nao-ocorre-no-ciclo** = falta dimensão, mas o dia **nunca é título** naquela dimensão nas datas cobertas.
> **sem-conteudo-proprio** = o dia nunca é título (memória facultativa/artefato): o conteúdo vem por extensão/mesclagem.
> **formulario-ausente** = formulário (Vigília/Noite/Aurora) que o PT não traz → 2ª fonte.

**Escopo/limitações:** só se exigem dimensões onde a regra é estável — **domingos
estruturais** (`*-dom`) por ciclo A/B/C e **férias do Tempo Comum** (2ª–sáb) por
ferial I/II. Dias `movel` (ex.: `pascoa`, `pentecostes`, `domingo-de-ramos`) e `fixo`
não entram na exigência de dimensão (evita falso positivo); a checagem fina deles fica
para a Fase 2/validador. Datas candidatas limitam-se a 2021–2026 (anos com calendário
gerado). O candidato é apenas uma **pista**: a Fase 1 (IA) confirma o `<h1>` antes de gravar.

## gap-real (0) — acionável

| slug | nome | faltando | datas candidatas |
|---|---|---|---|

## formulario-ausente (6)

| slug | nome | faltando | obs |
|---|---|---|---|
| `assuncao-vigilia` | Assunção de Nossa Senhora (Missa da Vigília) | canônico ausente | Formulário (Vigília/Noite/Aurora) que o PT não traz → buscar 2ª fonte. |
| `epifania-vigilia` | Epifania do Senhor (Missa da Vigília) | canônico ausente | Formulário (Vigília/Noite/Aurora) que o PT não traz → buscar 2ª fonte. |
| `natal-aurora` | Natal do Senhor (Missa da Aurora) | canônico ausente | Formulário (Vigília/Noite/Aurora) que o PT não traz → buscar 2ª fonte. |
| `natal-vigilia` | Natal do Senhor (Missa da Vigília) | canônico ausente | Formulário (Vigília/Noite/Aurora) que o PT não traz → buscar 2ª fonte. |
| `santos-pedro-e-sao-paulo-vigilia` | Santos Pedro e Paulo, apóstolos (Missa da Vigília) | canônico ausente | Formulário (Vigília/Noite/Aurora) que o PT não traz → buscar 2ª fonte. |
| `todos-os-santos-vigilia` | Todos os Santos (Missa da Vigília) | canônico ausente | Formulário (Vigília/Noite/Aurora) que o PT não traz → buscar 2ª fonte. |

## nao-ocorre-no-ciclo (23)

| slug | nome | faltando | obs |
|---|---|---|---|
| `pas-s3-sab` | Sábado da 3ª Semana da Páscoa | ciclo A | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s10-dom` | Domingo da 10ª Semana do Tempo Comum | ciclo C | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s10-qui` | Quinta-feira da 10ª Semana do Tempo Comum | ferial II | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s11-dom` | Domingo da 11ª Semana do Tempo Comum | ciclo C | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s13-dom` | Domingo da 13ª Semana do Tempo Comum | ciclo A | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s20-dom` | Domingo da 20ª Semana do Tempo Comum | ciclo A, ciclo B | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s20-sab` | Sábado da 20ª Semana do Tempo Comum | ferial II | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s26-qui` | Quinta-feira da 26ª Semana do Tempo Comum | ferial II | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s26-seg` | Segunda-feira da 26ª Semana do Tempo Comum | ferial I | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s26-sex` | Sexta-feira da 26ª Semana do Tempo Comum | ferial II | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s26-ter` | Terça-feira da 26ª Semana do Tempo Comum | ferial II | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s27-seg` | Segunda-feira da 27ª Semana do Tempo Comum | ferial II | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s31-dom` | Domingo da 31ª Semana do Tempo Comum | ciclo A | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s32-dom` | Domingo da 32ª Semana do Tempo Comum | ciclo C | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s33-qui` | Quinta-feira da 33ª Semana do Tempo Comum | ferial II | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s33-sex` | Sexta-feira da 33ª Semana do Tempo Comum | ferial I | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s4-sex` | Sexta-feira da 4ª Semana do Tempo Comum | ciclo B | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s7-dom` | Domingo da 7ª Semana do Tempo Comum | ciclo B | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s8-dom` | Domingo da 8ª Semana do Tempo Comum | ciclo A, ciclo B | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s8-qua` | Quarta-feira da 8ª Semana do Tempo Comum | ferial I | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s9-dom` | Domingo da 9ª Semana do Tempo Comum | ciclo A, ciclo C | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s9-qui` | Quinta-feira da 9ª Semana do Tempo Comum | ferial I | Dimensão ausente sem data candidata (não ocorre no ciclo coberto). |
| `tc-s9-seg` | Segunda-feira da 9ª Semana do Tempo Comum | ferial I | Canônico existe, mas o dia nunca é título; dimensão não obtível no PT. |

## sem-conteudo-proprio (149)

| slug | nome | faltando | obs |
|---|---|---|---|
| `adv-s3-sab` | Sábado da 3ª Semana do Advento | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `adv-s4-qua` | Quarta-feira da 4ª Semana do Advento | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `adv-s4-qui` | Quinta-feira da 4ª Semana do Advento | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `adv-s4-sab` | Sábado da 4ª Semana do Advento | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `adv-s4-seg` | Segunda-feira da 4ª Semana do Advento | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `adv-s4-sex` | Sexta-feira da 4ª Semana do Advento | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `adv-s4-ter` | Terça-feira da 4ª Semana do Advento | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `comum-doutores` | Comum dos Doutores da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `comum-geral-tempo-comum` | Comum Geral do Tempo Comum (Antífonas Ad Libitum) | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `comum-martires` | Comum dos Mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `comum-nossa-senhora` | Comum de Nossa Senhora | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `comum-pastores` | Comum dos Pastores | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `comum-santos-santas` | Comum dos Santos e Santas | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `comum-virgens` | Comum das Virgens | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `dedicacao-da-basilica-de-santa-maria-maior` | Dedicação da Basílica de Santa Maria Maior | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `dedicacao-das-basilicas-dos-santos-pedro-e-paulo-apostolos` | Dedicação das Basílicas dos Santos Pedro e Paulo, apóstolos | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `nat-antes-epif-seg` | Segunda-feira do Tempo do Natal antes da Epifania | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `nat-oitava-d2` | 2º Dia na Oitava do Natal | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `nat-oitava-d3` | 3º Dia na Oitava do Natal | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `nat-oitava-d4` | 4º Dia na Oitava do Natal | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `nossa-senhora-auxiliadora` | Nossa Senhora Auxiliadora | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `nossa-senhora-de-fatima` | Nossa Senhora de Fátima | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `nossa-senhora-de-loreto` | Nossa Senhora de Loreto | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `nossa-senhora-de-lourdes` | Nossa Senhora de Lourdes | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `pas-s8-qua` | Quarta-feira da 8ª Semana da Páscoa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `pas-s8-qui` | Quinta-feira da 8ª Semana da Páscoa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `pas-s8-sab` | Sábado da 8ª Semana da Páscoa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `pas-s8-seg` | Segunda-feira da 8ª Semana da Páscoa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `pas-s8-sex` | Sexta-feira da 8ª Semana da Páscoa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `pas-s8-ter` | Terça-feira da 8ª Semana da Páscoa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-angela-merici-virgem` | Santa Ângela Merici, virgem | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-brigida-de-kildare` | Santa Brígida de Kildare | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-brigida-religiosa` | Santa Brígida, religiosa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-catarina-de-alexandria-virgem-e-martir` | Santa Catarina de Alexandria, virgem e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-edwiges-religiosa` | Santa Edwiges, religiosa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-faustina-kowalska-virgem` | Santa Faustina Kowalska, virgem | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-francisca-romana-religiosa` | Santa Francisca Romana, religiosa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-gertrudes-virgem` | Santa Gertrudes, virgem | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-hildegarda-de-bingen-virgem-e-doutora-da-igreja` | Santa Hildegarda de Bingen, virgem e doutora da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-isabel-de-portugal` | Santa Isabel de Portugal | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-joana-francisca-de-chantal-religiosa` | Santa Joana Francisca de Chantal, religiosa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-josefina-bakhita-virgem` | Santa Josefina Bakhita, virgem | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-margarida-da-escocia` | Santa Margarida da Escócia | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-margarida-maria-alacoque-virgem` | Santa Margarida Maria Alacoque, virgem | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-maria-goretti-virgem-e-martir` | Santa Maria Goretti, virgem e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-maria-madalena-de-pazzi-virgem` | Santa Maria Madalena de Pazzi, virgem | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-rita-de-cassia-religiosa` | Santa Rita de Cássia, religiosa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-teresa-benedita-da-cruz-virgem-e-martir` | Santa Teresa Benedita da Cruz, virgem e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santa-teresa-de-calcuta-virgem` | Santa Teresa de Calcutá, virgem | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santas-perpetua-e-felicidade-martires` | Santas Perpétua e Felicidade, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santissimo-nome-de-jesus` | Santíssimo Nome de Jesus | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santissimo-nome-de-maria` | Santíssimo Nome de Maria | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-adalberto-bispo-e-martir` | Santo Adalberto, bispo e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-agostinho-de-cantuaria-bispo` | Santo Agostinho de Cantuária, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-alberto-magno-bispo-e-doutor-da-igreja` | Santo Alberto Magno, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-anscario-bispo` | Santo Anscário, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-anselmo-bispo-e-doutor-da-igreja` | Santo Anselmo, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-antonio-maria-claret-bispo` | Santo Antônio Maria Claret, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-antonio-maria-zaccaria-presbitero` | Santo Antônio Maria Zaccaria, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-apolinario-bispo-e-martir` | Santo Apolinário, bispo e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-efrem-diacono-e-doutor-da-igreja` | Santo Efrém, diácono e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-estevao-da-hungria` | Santo Estêvão da Hungria | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-eusebio-de-vercelli-bispo` | Santo Eusébio de Vercelli, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-henrique` | Santo Henrique | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-hilario-bispo-e-doutor-da-igreja` | Santo Hilário, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santo-isidoro-bispo-e-doutor-da-igreja` | Santo Isidoro, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-cosme-e-damiao-martires` | Santos Cosme e Damião, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-cristovao-de-magalhaes-presbitero-e-companheiros-martires` | Santos Cristóvão de Magalhães, presbítero, e Companheiros, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-dionisio-bispo-e-companheiros-martires` | Santos Dionísio, bispo, e Companheiros, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-joao-de-brebeuf-isaac-jogues-presbiteros-e-companheiros-martires` | Santos João de Brébeuf, Isaac Jogues, presbíteros, e Companheiros, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-joao-fisher-bispo-e-tomas-moro-martires` | Santos João Fisher, bispo, e Tomás Moro, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-lourenco-ruiz-e-companheiros-martires` | Santos Lourenço Ruiz e Companheiros, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-marcelino-e-pedro-martires` | Santos Marcelino e Pedro, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-nereu-e-aquileu-martires` | Santos Nereu e Aquileu, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-ponciano-papa-e-hipolito-presbitero-martires` | Santos Ponciano, papa, e Hipólito, presbítero, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-protomartires-da-igreja-de-roma` | Santos Protomártires da Igreja de Roma | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `santos-sete-fundadores-da-ordem-dos-servitas` | Santos Sete Fundadores da Ordem dos Servitas | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-agostinho-zhao-rong-presbitero-e-companheiros-martires` | São Agostinho Zhao Rong, presbítero, e companheiros, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-beda-veneravel-presbitero-e-doutor-da-igreja` | São Beda Venerável, presbítero e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-benedito-religioso` | São Benedito, religioso | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-bernardino-de-sena-presbitero` | São Bernardino de Sena, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-bras-bispo-e-martir` | São Brás, bispo e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-bruno-presbitero` | São Bruno, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-caetano-presbitero` | São Caetano, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-calisto-i-papa-e-martir` | São Calisto I, papa e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-camilo-de-lellis-presbitero` | São Camilo de Lellis, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-casimiro` | São Casimiro | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-charbel-makhluf-presbitero` | São Charbel Makhluf, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-cirilo-de-alexandria-bispo-e-doutor-da-igreja` | São Cirilo de Alexandria, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-cirilo-de-jerusalem-bispo-e-doutor-da-igreja` | São Cirilo de Jerusalém, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-clemente-i-papa-e-martir` | São Clemente I, papa e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-columbano-abade` | São Columbano, abade | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-damaso-i-papa` | São Dâmaso I, papa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-fabiao-papa-e-martir` | São Fabião, papa e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-fidelis-de-sigmaringa-presbitero-e-martir` | São Fidélis de Sigmaringa, presbítero e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-francisco-de-paula-eremita` | São Francisco de Paula, eremita | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-gregorio-de-narek-abade-e-doutor-da-igreja` | São Gregório de Narek, abade e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-gregorio-vii-papa` | São Gregório VII, papa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-januario-bispo-e-martir` | São Januário, bispo e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-jeronimo-emiliani` | São Jerônimo Emiliani | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-damasceno-presbitero-e-doutor-da-igreja` | São João Damasceno, presbítero e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-de-avila-presbitero-e-doutor-da-igreja` | São João de Ávila, presbítero e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-de-capistrano-presbitero` | São João de Capistrano, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-de-deus-religioso` | São João de Deus, religioso | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-de-kenty-presbitero` | São João de Kenty, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-diego` | São João Diego | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-eudes-presbitero` | São João Eudes, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-henrique-newman-presbitero-e-doutor-da-igreja` | São João Henrique Newman, presbítero e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-i-papa-e-martir` | São João I, papa e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-leonardo-presbitero` | São João Leonardo, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-paulo-ii-papa` | São João Paulo II, papa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-joao-xxiii-papa` | São João XXIII, papa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-jorge-martir` | São Jorge, mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-jose-de-calasanz-presbitero` | São José de Calasanz, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-jose-operario` | São José Operário | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-lourenco-de-brindisi-presbitero-e-doutor-da-igreja` | São Lourenço de Brindisi, presbítero e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-luis-de-franca` | São Luís de França | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-luis-maria-grignion-de-montfort-presbitero` | São Luís Maria Grignion de Montfort, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-martinho-de-porres-religioso` | São Martinho de Porres, religioso | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-martinho-i-papa-e-martir` | São Martinho I, papa e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-nicolau-bispo` | São Nicolau, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-norberto-bispo` | São Norberto, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pancracio-martir` | São Pancrácio, mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-patricio-bispo` | São Patrício, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-paulino-de-nola-bispo` | São Paulino de Nola, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-paulo-da-cruz-presbitero` | São Paulo da Cruz, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-paulo-vi-papa` | São Paulo VI, papa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pedro-canisio-presbitero-e-doutor-da-igreja` | São Pedro Canísio, presbítero e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pedro-chanel-presbitero-e-martir` | São Pedro Chanel, presbítero e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pedro-claver-presbitero` | São Pedro Claver, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pedro-crisologo-bispo-e-doutor-da-igreja` | São Pedro Crisólogo, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pedro-damiao-bispo-e-doutor-da-igreja` | São Pedro Damião, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pedro-de-alcantara-presbitero` | São Pedro de Alcântara, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pedro-juliano-eymard-presbitero` | São Pedro Juliano Eymard, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-pio-v-papa` | São Pio V, papa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-raimundo-de-penaforte-presbitero` | São Raimundo de Penaforte, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-roberto-belarmino-bispo-e-doutor-da-igreja` | São Roberto Belarmino, bispo e doutor da Igreja | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-romualdo-abade` | São Romualdo, abade | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-sebastiao-martir` | São Sebastião, mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-silvestre-i-papa` | São Silvestre I, papa | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-sisto-ii-papa-e-companheiros-martires` | São Sisto II, papa, e companheiros, mártires | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-tomas-becket-bispo-e-martir` | São Tomás Becket, bispo e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-turibio-de-mogrovejo-bispo` | São Turíbio de Mogrovejo, bispo | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-venceslau-martir` | São Venceslau, mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-vicente-de-lerins-abade` | São Vicente de Lérins, abade | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-vicente-diacono-e-martir` | São Vicente, diácono e mártir | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `sao-vicente-ferrer-presbitero` | São Vicente Ferrer, presbítero | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `tc-s1-dom` | Domingo da 1ª Semana do Tempo Comum | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
| `tc-s34-dom` | Domingo da 34ª Semana do Tempo Comum | canônico ausente | Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem). |
