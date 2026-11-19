# Calendário Litúrgico Geral (Brasil) — Referência Consolidada

> **Arquivo gerado** a partir de cinco fontes da GCatholic em `dados/referencia/`:
> `.ics` de 2025–2027 e as páginas HTML de 2028–2029 (cores extraídas das classes CSS
> `feast*`), cruzadas entre si para separar as **celebrações de data fixa** das
> **celebrações móveis** e dos **tempos/férias**. Os nomes foram mantidos **verbatim**
> das fontes (podem conter variantes de grafia pt-PT). O arquivo é **independente de ano**.
> Use `regras/01-calendario-liturgico-brasil.md` apenas como referência de as regras e checagens.
>
> **Validação cruzada (5 anos):** a mesma lista de **231 datas fixas** foi reproduzida,
> sem nomes/graus divergentes entre `.ics` e HTML. Somadas a **3 celebrações particulares**
> confirmadas no site `pocketterco.com.br` (textos CNBB), o total é **234 datas fixas**.

## Convenções

**Graus** (sigla do `.ics`):

| Sigla | Grau |
|---|---|
| `S` | Solenidade |
| `F` | Festa |
| `M` | Memória (obrigatória) |
| `m` | Memória facultativa |
| `m*` | Memória facultativa reduzida — a celebração cai em tempo privilegiado (Advento/Quaresma) e só é comemorada; o grau próprio é o de `m` (ou `M`, nos casos anotados) |
| *(vazio)* | Sem grau próprio (féria, Tríduo Pascal, Finados) |

**Cores** (emoji do `.ics`): ⚪ Branco · 🔴 Vermelho · 🟢 Verde · 🟣 Roxo.
Observação: nos `.ics` a cor é a **do dia/contexto**; em tempo privilegiado os santos aparecem em roxo (daí o `m*`).

## Cobertura

- **Parte 1 — datas fixas:** lista **completa e enumerada** (234 celebrações) — santos, festas e solenidades que caem sempre no mesmo dia/mês.
- **Parte 2 — celebrações móveis:** lista **completa e enumerada** (21 entradas) com a regra/fórmula (Páscoa / Advento).
- **Parte 3 — férias e tempos:** **regras de nomenclatura** dos dias (Tempo Comum I–XXXIV, Advento, Natal, Quaresma, Páscoa). Não é lista dia a dia: o dia concreto de cada ano é gerado aplicando essas regras (motor `sistema/server/utils/liturgical-calendar.ts`).
- **Transferências:** anotadas em cada celebração afetada (São José, Anunciação, São Pedro e Paulo, Assunção, Todos os Santos, Epifania, Batismo, Ascensão).

---

## Parte 1 — Celebrações de data fixa (por mês)

Cada linha é uma celebração que recai no mesmo dia do mês em todos os anos.
Em um mesmo dia pode haver **mais de uma** celebração (linhas separadas).
Quando a data fixa é transferida pela CNBB (São Pedro e Paulo, Assunção, Todos os Santos),
isso é indicado em Observações — a data canônica permanece a da tabela.

### Janeiro

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 01/01 | Santa Maria, Mãe de Deus | Solenidade | S | Branco |  |
| 02/01 | Santa Brígida de Kildare | Memória facultativa | m | Branco | Dia particular — confirmado em `pocketterco.com.br` (textos CNBB); ausente no GCatholic 2025–2029. |
| 02/01 | Santos Basílio Magno e Gregório Nazianzeno, bispos e doutores da Igreja | Memória | M | Branco |  |
| 03/01 | Santíssimo Nome de Jesus | Memória facultativa | m | Branco |  |
| 07/01 | São Raimundo de Penaforte, presbítero | Memória facultativa | m | Branco |  |
| 13/01 | Santo Hilário, bispo e doutor da Igreja | Memória facultativa | m | Branco |  |
| 17/01 | Santo Antão, abade | Memória | M | Branco |  |
| 20/01 | São Fabião, papa e mártir | Memória facultativa | m | Vermelho | Mesma data que São Sebastião (memórias facultativas alternativas). |
| 20/01 | São Sebastião, mártir | Memória facultativa | m | Vermelho | Mesma data que São Fabião (memórias facultativas alternativas). |
| 21/01 | Santa Inês, virgem e mártir | Memória | M | Vermelho |  |
| 22/01 | São Vicente, diácono e mártir | Memória facultativa | m | Vermelho |  |
| 24/01 | São Francisco de Sales, bispo e doutor da Igreja | Memória | M | Branco |  |
| 25/01 | Conversão de São Paulo, apóstolo | Festa | F | Branco |  |
| 26/01 | Santos Timóteo e Tito, bispos | Memória | M | Branco |  |
| 27/01 | Santa Ângela Merici, virgem | Memória facultativa | m | Branco |  |
| 28/01 | São Tomás de Aquino, presbítero e doutor da Igreja | Memória | M | Branco |  |
| 31/01 | São João Bosco, presbítero | Memória | M | Branco |  |

### Fevereiro

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 02/02 | Apresentação do Senhor | Festa | F | Branco |  |
| 03/02 | Santo Anscário, bispo | Memória facultativa | m | Branco |  |
| 03/02 | São Brás, bispo e mártir | Memória facultativa | m | Vermelho |  |
| 05/02 | Santa Águeda, virgem e mártir | Memória | M | Vermelho |  |
| 06/02 | Santos Paulo Miki e Companheiros, mártires | Memória | M | Vermelho |  |
| 08/02 | Santa Josefina Bakhita, virgem | Memória facultativa | m | Branco |  |
| 08/02 | São Jerônimo Emiliani | Memória facultativa | m | Branco |  |
| 10/02 | Santa Escolástica, virgem | Memória | M | Branco |  |
| 11/02 | Nossa Senhora de Lourdes | Memória facultativa | m | Branco |  |
| 14/02 | Santos Cirilo, monge, e Metódio, bispo | Memória | M | Branco |  |
| 17/02 | Santos Sete Fundadores da Ordem dos Servitas | Memória facultativa | m | Branco |  |
| 21/02 | São Pedro Damião, bispo e doutor da Igreja | Memória facultativa | m | Branco |  |
| 22/02 | Cátedra de São Pedro, apóstolo | Festa | F | Branco |  |
| 23/02 | São Policarpo, bispo e mártir | Memória | M | Vermelho | Nos .ics aparece como m* (reduzida na Quaresma em 2026/2027); grau próprio é Memória (obrigatória). |
| 27/02 | São Gregório de Narek, abade e doutor da Igreja | Memória facultativa | m | Branco |  |

### Março

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 04/03 | São Casimiro | Memória facultativa | m | Branco |  |
| 07/03 | Santas Perpétua e Felicidade, mártires | Memória facultativa | m* | Vermelho |  |
| 08/03 | São João de Deus, religioso | Memória facultativa | m* | Branco |  |
| 09/03 | Santa Francisca Romana, religiosa | Memória facultativa | m* | Branco |  |
| 17/03 | São Patrício, bispo | Memória facultativa | m* | Branco |  |
| 18/03 | São Cirilo de Jerusalém, bispo e doutor da Igreja | Memória facultativa | m* | Branco |  |
| 19/03 | São José, esposo da Virgem Santa Maria | Solenidade | S | Branco | Data fixa; se cair em domingo forte / Semana Santa: transferida para o 1º dia livre seguinte (ex.: 20/03/2028); na Semana Santa, para o sábado anterior ao Domingo de Ramos (cf. doc). |
| 23/03 | São Turíbio de Mogrovejo, bispo | Memória facultativa | m* | Branco | Nos .ics aparece só em 2026 (2025/2027 caem em dias privilegiados). Doc de referência grafa "São Toríbio". |
| 25/03 | Anunciação do Senhor | Solenidade | S | Branco | Data fixa; se cair em Domingo de Ramos / Semana Santa / Oitava da Páscoa: transferida para a 2ª-feira após o 2º Domingo da Páscoa (ex.: 08/04/2024, 05/04/2027, 09/04/2029). |

### Abril

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 02/04 | São Francisco de Paula, eremita | Memória facultativa | m* | Branco | Nos .ics aparece só em 2025 (2026/2027 caem na Semana Santa/Oitava). |
| 04/04 | Santo Isidoro, bispo e doutor da Igreja | Memória facultativa | m* | Branco | Nos .ics aparece só em 2025 (2026/2027 caem na Semana Santa/Oitava). |
| 05/04 | São Vicente Ferrer, presbítero | Memória facultativa | m* | Branco | Nos .ics aparece só em 2025 (2026/2027 caem na Semana Santa/Oitava). |
| 07/04 | São João Batista de La Salle, presbítero | Memória | M | Branco |  |
| 11/04 | Santo Estanislau, bispo e mártir | Memória | M | Vermelho | Nos .ics aparece só em 2025, como m* (reduzida na Quaresma); grau próprio é Memória (obrigatória). |
| 13/04 | São Martinho I, papa e mártir | Memória facultativa | m | Vermelho |  |
| 21/04 | Santo Anselmo, bispo e doutor da Igreja | Memória facultativa | m | Branco |  |
| 23/04 | Santo Adalberto, bispo e mártir | Memória facultativa | m | Vermelho |  |
| 23/04 | São Jorge, mártir | Memória facultativa | m | Vermelho |  |
| 24/04 | São Fidélis de Sigmaringa, presbítero e mártir | Memória facultativa | m | Vermelho |  |
| 25/04 | São Marcos, evangelista | Festa | F | Vermelho | Nos .ics aparece só em 2026 (2025 caiu na Oitava da Páscoa e 2027 na Semana Santa). |
| 28/04 | São Luís Maria Grignion de Montfort, presbítero | Memória facultativa | m | Branco |  |
| 28/04 | São Pedro Chanel, presbítero e mártir | Memória facultativa | m | Vermelho |  |
| 29/04 | Santa Catarina de Sena, virgem e doutora da Igreja | Memória | M | Branco |  |
| 30/04 | São Pio V, papa | Memória facultativa | m | Branco |  |

### Maio

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 01/05 | São José Operário | Memória facultativa | m | Branco |  |
| 02/05 | Santo Atanásio, bispo e doutor da Igreja | Memória | M | Branco |  |
| 03/05 | Santos Filipe e Tiago, apóstolos | Festa | F | Vermelho |  |
| 10/05 | São João de Ávila, presbítero e doutor da Igreja | Memória facultativa | m | Branco |  |
| 12/05 | Santos Nereu e Aquileu, mártires | Memória facultativa | m | Vermelho |  |
| 12/05 | São Pancrácio, mártir | Memória facultativa | m | Vermelho |  |
| 13/05 | Nossa Senhora de Fátima | Memória facultativa | m | Branco |  |
| 14/05 | São Matias, apóstolo | Festa | F | Vermelho |  |
| 18/05 | São João I, papa e mártir | Memória facultativa | m | Vermelho |  |
| 20/05 | São Bernardino de Sena, presbítero | Memória facultativa | m | Branco |  |
| 21/05 | Santos Cristóvão de Magalhães, presbítero, e Companheiros, mártires | Memória facultativa | m | Vermelho |  |
| 22/05 | Santa Rita de Cássia, religiosa | Memória facultativa | m | Branco |  |
| 24/05 | Nossa Senhora Auxiliadora | Memória facultativa | m | Branco | Dia particular — confirmado em `pocketterco.com.br` (textos CNBB); ausente no GCatholic 2025–2029. |
| 24/05 | São Vicente de Lérins, abade | Memória facultativa | m | Branco | Confirmado em `pocketterco.com.br` (textos CNBB); ausente no GCatholic 2025–2029. |
| 25/05 | Santa Maria Madalena de Pazzi, virgem | Memória facultativa | m | Branco | Grupo de 25/05; nos .ics aparece só em 2027 (2025/2026 caem em domingo/2ª-feira após Pentecostes). |
| 25/05 | São Beda Venerável, presbítero e doutor da Igreja | Memória facultativa | m | Branco | Grupo de 25/05; nos .ics aparece só em 2027 (2025/2026 caem em domingo/2ª-feira após Pentecostes). |
| 25/05 | São Gregório VII, papa | Memória facultativa | m | Branco | Grupo de 25/05; nos .ics aparece só em 2027 (2025/2026 caem em domingo/2ª-feira após Pentecostes). |
| 26/05 | São Filipe Néri, presbítero | Memória | M | Branco |  |
| 27/05 | Santo Agostinho de Cantuária, bispo | Memória facultativa | m | Branco |  |
| 29/05 | São Paulo VI, papa | Memória facultativa | m | Branco |  |
| 31/05 | Visitação de Nossa Senhora | Festa | F | Branco |  |

### Junho

| Data | Celebração                                            | Grau | Sigla | Cor | Observações |
|---|-------------------------------------------------------|---|---|---|---|
| 01/06 | São Justino, mártir                                   | Memória | M | Vermelho |  |
| 02/06 | Santos Marcelino e Pedro, mártires                    | Memória facultativa | m | Vermelho |  |
| 03/06 | Santos Carlos Lwanga e Companheiros, mártires         | Memória | M | Vermelho |  |
| 05/06 | São Bonifácio, bispo e mártir                         | Memória | M | Vermelho |  |
| 06/06 | São Norberto, bispo                                  | Memória facultativa | m | Branco |  |
| 08/06 | Santo Efrém, diácono e doutor da Igreja               | Memória facultativa | m | Branco |  |
| 09/06 | São José de Anchieta, presbítero                      | Memória | M | Branco | Nos .ics consta como Memória (M); o doc de referência diz "Memória no mundo / Festa no Brasil" — conferir o grau. |
| 11/06 | São Barnabé, apóstolo                                 | Memória | M | Vermelho |  |
| 13/06 | Santo Antônio de Pádua, presbítero e doutor da Igreja | Memória | M | Branco | Nos .ics aparece só em 2025 (2026/2027 é deslocado pelo Imaculado Coração / domingo). Doc de referência: "Santo Antônio de Pádua". |
| 19/06 | São Romualdo, abade                                   | Memória facultativa | m | Branco |  |
| 21/06 | São Luís Gonzaga, religioso                           | Memória | M | Branco |  |
| 22/06 | Santos João Fisher, bispo, e Tomás Moro, mártires     | Memória facultativa | m | Vermelho |  |
| 22/06 | São Paulino de Nola, bispo                            | Memória facultativa | m | Branco |  |
| 24/06 | Natividade de São João Batista                        | Solenidade | S | Branco |  |
| 27/06 | São Cirilo de Alexandria, bispo e doutor da Igreja    | Memória facultativa | m | Branco | Nos .ics aparece só em 2026 (2025/2027 é deslocado pelo Sagrado Coração / domingo). |
| 28/06 | Santo Ireneu, bispo, mártir e doutor da Igreja        | Memória | M | Vermelho | Nos .ics aparece só em 2027 (2025/2026 é deslocado pelo Imaculado Coração / São Pedro e Paulo). |
| 29/06 | Santos Pedro e Paulo, apóstolos | Solenidade | S | Vermelho | Data fixa; transferida para o domingo seguinte; exceção: se cair na segunda-feira, vai para o domingo anterior (ex.: 28/06/2020 seg, 04/07/2021 ter, 03/07/2022 qua, 02/07/2023 qui, 28/06/2026 seg). |
| 30/06 | Santos Protomártires da Igreja de Roma           | Memória facultativa | m | Vermelho |  |

### Julho

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 03/07 | São Tomé, apóstolo | Festa | F | Vermelho |  |
| 04/07 | Santa Isabel de Portugal | Memória facultativa | m | Branco |  |
| 05/07 | Santo Antônio Maria Zaccaria, presbítero | Memória facultativa | m | Branco |  |
| 06/07 | Santa Maria Goretti, virgem e mártir | Memória facultativa | m | Vermelho |  |
| 08/07 | São Agostinho Zhao Rong, presbítero, e companheiros, mártires | Memória facultativa | m | Vermelho |  |
| 09/07 | Santa Paulina do Coração Agonizante de Jesus, virgem | Memória | M | Branco |  |
| 11/07 | São Bento, abade | Memória | M | Branco |  |
| 13/07 | Santo Henrique | Memória facultativa | m | Branco |  |
| 14/07 | São Camilo de Lellis, presbítero | Memória facultativa | m | Branco |  |
| 15/07 | São Boaventura, bispo e doutor da Igreja | Memória | M | Branco |  |
| 16/07 | Nossa Senhora do Carmo | Festa | F | Branco |  |
| 17/07 | Beatos Inácio de Azevedo, presbítero, e companheiros, mártires | Memória | M | Vermelho |  |
| 20/07 | Santo Apolinário, bispo e mártir | Memória facultativa | m | Vermelho |  |
| 21/07 | São Lourenço de Brindisi, presbítero e doutor da Igreja | Memória facultativa | m | Branco |  |
| 22/07 | Santa Maria Madalena | Festa | F | Branco |  |
| 23/07 | Santa Brígida, religiosa | Memória facultativa | m | Branco |  |
| 24/07 | São Charbel Makhluf, presbítero | Memória facultativa | m | Branco |  |
| 25/07 | São Tiago, apóstolo | Festa | F | Vermelho |  |
| 26/07 | Santos Joaquim e Ana, pais da Virgem Santa Maria | Memória | M | Branco |  |
| 29/07 | Santos Marta, Maria e Lázaro | Memória | M | Branco |  |
| 30/07 | São Pedro Crisólogo, bispo e doutor da Igreja | Memória facultativa | m | Branco |  |
| 31/07 | Santo Inácio de Loyola, presbítero | Memória | M | Branco |  |

### Agosto

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 01/08 | Santo Afonso de Ligório, bispo e doutor da Igreja | Memória | M | Branco |  |
| 02/08 | Santo Eusébio de Vercelli, bispo | Memória facultativa | m | Branco |  |
| 02/08 | São Pedro Juliano Eymard, presbítero | Memória facultativa | m | Branco |  |
| 04/08 | São João Maria Vianney, presbítero | Memória | M | Branco |  |
| 05/08 | Dedicação da Basílica de Santa Maria Maior | Memória facultativa | m | Branco |  |
| 06/08 | Transfiguração do Senhor | Festa | F | Branco |  |
| 07/08 | São Sisto II, papa, e companheiros, mártires | Memória facultativa | m | Vermelho |  |
| 07/08 | São Caetano, presbítero | Memória facultativa | m | Branco |  |
| 08/08 | São Domingos de Gusmão, presbítero | Memória | M | Branco |  |
| 09/08 | Santa Teresa Benedita da Cruz, virgem e mártir | Memória facultativa | m | Vermelho |  |
| 10/08 | São Lourenço, diácono e mártir | Festa | F | Vermelho |  |
| 11/08 | Santa Clara, virgem | Memória | M | Branco |  |
| 12/08 | Santa Joana Francisca de Chantal, religiosa | Memória facultativa | m | Branco | Mesma data que Santos Ponciano e Hipólito (memórias facultativas alternativas). |
| 12/08 | Santos Ponciano, papa, e Hipólito, presbítero, mártires | Memória facultativa | m | Vermelho | Mesma data que Santa Joana Francisca de Chantal (memórias facultativas alternativas). Data do Calendário Romano Geral no Brasil: 12/08 (confirmado). |
| 13/08 | Santa Dulce Lopes Pontes, virgem | Memória | M | Branco |  |
| 14/08 | São Maximiliano Maria Kolbe, presbítero e mártir | Memória | M | Vermelho |  |
| 15/08 | Assunção de Nossa Senhora | Solenidade | S | Branco | Data fixa; transferida para o domingo seguinte (ex.: 21/08/2022 seg, 20/08/2023 ter, 17/08/2025 sex, 16/08/2026 sáb, 20/08/2028 ter, 19/08/2029 qua). |
| 16/08 | Santo Estêvão da Hungria | Memória facultativa | m | Branco |  |
| 19/08 | São João Eudes, presbítero | Memória facultativa | m | Branco |  |
| 20/08 | São Bernardo, abade e doutor da Igreja | Memória | M | Branco |  |
| 21/08 | São Pio X, papa | Memória | M | Branco |  |
| 22/08 | Nossa Senhora Rainha | Memória | M | Branco |  |
| 23/08 | Santa Rosa de Lima, virgem | Festa | F | Branco |  |
| 24/08 | São Bartolomeu, apóstolo | Festa | F | Vermelho |  |
| 25/08 | São José de Calasanz, presbítero | Memória facultativa | m | Branco |  |
| 25/08 | São Luís de França | Memória facultativa | m | Branco |  |
| 27/08 | Santa Mônica | Memória | M | Branco |  |
| 28/08 | Santo Agostinho, bispo e doutor da Igreja | Memória | M | Branco |  |
| 29/08 | Martírio de São João Batista | Memória | M | Vermelho |  |

### Setembro

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 03/09 | São Gregório Magno, papa e doutor da Igreja | Memória | M | Branco |  |
| 05/09 | Santa Teresa de Calcutá, virgem | Memória facultativa | m | Branco |  |
| 08/09 | Natividade de Nossa Senhora | Festa | F | Branco |  |
| 09/09 | São Pedro Claver, presbítero | Memória facultativa | m | Branco |  |
| 12/09 | Santíssimo Nome de Maria | Memória facultativa | m | Branco |  |
| 13/09 | São João Crisóstomo, bispo e doutor da Igreja | Memória | M | Branco |  |
| 14/09 | Exaltação da Santa Cruz | Festa | F | Vermelho |  |
| 15/09 | Nossa Senhora das Dores | Memória | M | Branco |  |
| 16/09 | Santos Cornélio, papa, e Cipriano, bispo, mártires | Memória | M | Vermelho |  |
| 17/09 | Santa Hildegarda de Bingen, virgem e doutora da Igreja | Memória facultativa | m | Branco |  |
| 17/09 | São Roberto Belarmino, bispo e doutor da Igreja | Memória facultativa | m | Branco |  |
| 19/09 | São Januário, bispo e mártir | Memória facultativa | m | Vermelho |  |
| 20/09 | Santos André Kim Taegon, presbítero, Paulo Chong Hasang e Companheiros, mártires | Memória | M | Vermelho |  |
| 21/09 | São Mateus, apóstolo e evangelista | Festa | F | Vermelho |  |
| 23/09 | São Pio de Pietrelcina, presbítero | Memória | M | Branco |  |
| 26/09 | Santos Cosme e Damião, mártires | Memória facultativa | m | Vermelho |  |
| 27/09 | São Vicente de Paulo, presbítero | Memória | M | Branco |  |
| 28/09 | Santos Lourenço Ruiz e Companheiros, mártires | Memória facultativa | m | Vermelho |  |
| 28/09 | São Venceslau, mártir | Memória facultativa | m | Vermelho |  |
| 29/09 | Santos Miguel, Gabriel e Rafael, Arcanjos | Festa | F | Branco |  |
| 30/09 | São Jerônimo, presbítero e doutor da Igreja | Memória | M | Branco |  |

### Outubro

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 01/10 | Santa Teresinha do Menino Jesus, virgem e doutora da Igreja | Memória | M | Branco |  |
| 02/10 | Santos Anjos da Guarda | Memória | M | Branco |  |
| 03/10 | Santos André de Soveral, Ambrósio Francisco Ferro, presbíteros, e Companheiros, mártires | Memória | M | Vermelho |  |
| 04/10 | São Francisco de Assis, religioso | Memória | M | Branco |  |
| 05/10 | São Benedito, religioso | Memória facultativa | m | Branco | Em 2025 a data caiu em domingo (memória omitida). |
| 06/10 | Santa Faustina Kowalska, virgem | Memória facultativa | m | Branco | Mesma data que São Bruno (memórias facultativas alternativas). |
| 06/10 | São Bruno, presbítero | Memória facultativa | m | Branco | Mesma data que Santa Faustina Kowalska (memórias facultativas alternativas). |
| 07/10 | Nossa Senhora do Rosário | Memória | M | Branco |  |
| 09/10 | Santos Dionísio, bispo, e Companheiros, mártires | Memória facultativa | m | Vermelho |  |
| 09/10 | São João Henrique Newman, presbítero e doutor da Igreja | Memória facultativa | m | Branco |  |
| 09/10 | São João Leonardo, presbítero | Memória facultativa | m | Branco |  |
| 11/10 | São João XXIII, papa | Memória facultativa | m | Branco |  |
| 12/10 | Nossa Senhora da Conceição Aparecida | Solenidade | S | Branco |  |
| 14/10 | São Calisto I, papa e mártir | Memória facultativa | m | Vermelho |  |
| 15/10 | Santa Teresa de Jesus, virgem e doutora da Igreja | Memória | M | Branco |  |
| 16/10 | Santa Edwiges, religiosa | Memória facultativa | m | Branco |  |
| 16/10 | Santa Margarida Maria Alacoque, virgem | Memória facultativa | m | Branco |  |
| 17/10 | Santo Inácio de Antioquia, bispo e mártir | Memória | M | Vermelho |  |
| 18/10 | São Lucas, evangelista | Festa | F | Vermelho |  |
| 19/10 | Santos João de Brébeuf, Isaac Jogues, presbíteros, e Companheiros, mártires | Memória facultativa | m | Vermelho |  |
| 19/10 | São Paulo da Cruz, presbítero | Memória facultativa | m | Branco |  |
| 19/10 | São Pedro de Alcântara, presbítero | Memória facultativa | m | Branco |  |
| 22/10 | São João Paulo II, papa | Memória facultativa | m | Branco |  |
| 23/10 | São João de Capistrano, presbítero | Memória facultativa | m | Branco |  |
| 24/10 | Santo Antônio Maria Claret, bispo | Memória facultativa | m | Branco |  |
| 25/10 | Santo Antônio de Sant’Ana Galvão, presbítero | Memória | M | Branco |  |
| 28/10 | Santos Simão e Judas Tadeu, apóstolos | Festa | F | Vermelho |  |

### Novembro

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 01/11 | Todos os Santos | Solenidade | S | Branco | Data fixa; transferida para o domingo seguinte quando em dia de semana (ex.: 06/11/2022 ter, 07/11/2027 seg, 05/11/2028 qua, 04/11/2029 qui); mantida em 01/11 quando sábado (domingo seguinte seria Finados) ou domingo. |
| 02/11 | Comemoração de Todos os Fiéis Defuntos | Solenidade | S | Roxo | Classificação e missa próprias (Finados); sobrepõe-se ao domingo se coincidir. Classificado como **Solenidade** — confirmado no site CNBB (`pocketterco`). |
| 03/11 | São Martinho de Porres, religioso | Memória facultativa | m | Branco | Mesmo santo do "São Martinho de Porres" do doc de referência. |
| 04/11 | São Carlos Borromeu, bispo | Memória | M | Branco |  |
| 09/11 | Dedicação da Basílica de Latrão | Festa | F | Branco |  |
| 10/11 | São Leão Magno, papa e doutor da Igreja | Memória | M | Branco |  |
| 11/11 | São Martinho de Tours, bispo | Memória | M | Branco |  |
| 12/11 | São Josafá, bispo e mártir | Memória | M | Vermelho |  |
| 15/11 | Santo Alberto Magno, bispo e doutor da Igreja | Memória facultativa | m | Branco |  |
| 16/11 | Santa Gertrudes, virgem | Memória facultativa | m | Branco |  |
| 16/11 | Santa Margarida da Escócia | Memória facultativa | m | Branco |  |
| 17/11 | Santa Isabel da Hungria, religiosa | Memória | M | Branco |  |
| 18/11 | Dedicação das Basílicas dos Santos Pedro e Paulo, apóstolos | Memória facultativa | m | Branco |  |
| 19/11 | Santos Roque González, Afonso Rodríguez e João del Castillo, presbíteros e mártires | Memória | M | Vermelho |  |
| 21/11 | Apresentação de Nossa Senhora | Memória | M | Branco |  |
| 22/11 | Santa Cecília, virgem e mártir | Memória | M | Vermelho |  |
| 23/11 | São Clemente I, papa e mártir | Memória facultativa | m | Vermelho |  |
| 23/11 | São Columbano, abade | Memória facultativa | m | Branco |  |
| 24/11 | Santos André Dũng Lạc, presbítero, e Companheiros, mártires | Memória | M | Vermelho |  |
| 25/11 | Santa Catarina de Alexandria, virgem e mártir | Memória facultativa | m | Vermelho |  |
| 30/11 | Santo André, apóstolo | Festa | F | Vermelho |  |

### Dezembro

| Data | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| 03/12 | São Francisco Xavier, presbítero | Memória | M | Branco |  |
| 04/12 | São João Damasceno, presbítero e doutor da Igreja | Memória facultativa | m | Branco |  |
| 06/12 | São Nicolau, bispo | Memória facultativa | m | Branco |  |
| 07/12 | Santo Ambrósio, bispo e doutor da Igreja | Memória | M | Branco |  |
| 08/12 | Imaculada Conceição de Nossa Senhora | Solenidade | S | Branco |  |
| 09/12 | São João Diego | Memória facultativa | m | Branco |  |
| 10/12 | Nossa Senhora de Loreto | Memória facultativa | m | Branco |  |
| 11/12 | São Dâmaso I, papa | Memória facultativa | m | Branco |  |
| 12/12 | Nossa Senhora de Guadalupe | Festa | F | Branco |  |
| 13/12 | Santa Luzia, virgem e mártir | Memória | M | Vermelho |  |
| 14/12 | São João da Cruz, presbítero e doutor da Igreja | Memória | M | Branco |  |
| 21/12 | São Pedro Canísio, presbítero e doutor da Igreja | Memória facultativa | m* | Branco |  |
| 23/12 | São João de Kenty, presbítero | Memória facultativa | m* | Branco |  |
| 25/12 | Natal do Senhor | Solenidade | S | Branco |  |
| 26/12 | Santo Estêvão, primeiro mártir | Festa | F | Vermelho |  |
| 27/12 | São João, apóstolo e evangelista | Festa | F | Branco |  |
| 28/12 | Santos Inocentes, mártires | Festa | F | Vermelho |  |
| 29/12 | São Tomás Becket, bispo e mártir | Memória facultativa | m* | Branco |  |
| 31/12 | São Silvestre I, papa | Memória facultativa | m* | Branco |  |

---

## Parte 2 — Celebrações móveis (com regra de cálculo)

Todas as datas abaixo derivam da **Páscoa** (Computus) ou do **Advento/Natal**.
Nomes conforme os `.ics`; regras conforme `regras/01-calendario-liturgico-brasil.md`.

| Regra / data-base | Celebração | Grau | Sigla | Cor | Observações |
|---|---|---|---|---|---|
| Domingo entre 02 e 08 de janeiro | Epifania do Senhor | Solenidade | S | Branco | Data fixa universal 06/01; transferida pela CNBB para o Domingo entre 02 e 08/01. |
| Domingo após a Epifania (ou 2ª-feira 08–09/01) | Baptismo do Senhor | Festa | F | Branco | Se a Epifania cair em 07 ou 08/01, o Batismo passa para a 2ª-feira seguinte (confirmado em 2023 e 2029). |
| Páscoa − 47 dias | Terça-feira de Carnaval | — | — | Verde | Não consta nos .ics; encerra a 1ª parte do Tempo Comum. |
| Páscoa − 46 dias | Quarta-feira de Cinzas | — | — | Roxo | Início da Quaresma. |
| Páscoa − 7 dias | Domingo de Ramos e da Paixão do Senhor | — | — | Vermelho | Início da Semana Santa. |
| Páscoa − 3 dias | Quinta-feira da Ceia do Senhor | — | — | Branco | Início do Tríduo Pascal. |
| Páscoa − 2 dias | Sexta-feira da Paixão do Senhor | — | — | Vermelho | Tríduo Pascal. |
| Páscoa − 1 dia | Sábado Santo | — | — | Branco | Tríduo Pascal (Vigília Pascal à noite). |
| Páscoa | Domingo de Páscoa da Ressurreição do Senhor | — | — | Branco | Solenidade das solenidades (sem sigla de grau nos .ics). |
| Páscoa + 1 a + 6 dias | Segunda a Sábado na Oitava da Páscoa | Solenidade | S | Branco | Oito dias solenes. |
| Páscoa + 7 dias | Domingo II da Páscoa ou da Divina Misericórdia | — | — | Branco | Encerramento da Oitava da Páscoa. |
| Páscoa + 42 dias (7º Domingo da Páscoa) | Ascensão do Senhor | Solenidade | S | Branco | Data universal 40 dias (5ª-feira); transferida pela CNBB para o domingo seguinte. |
| Páscoa + 49 dias | Domingo de Pentecostes | Solenidade | S | Vermelho | Encerramento do Tempo Pascal. |
| 2ª-feira após Pentecostes | Bem-aventurada Virgem Maria, Mãe da Igreja | Memória | M | Branco | Memória obrigatória. |
| Domingo após Pentecostes | Santíssima Trindade | Solenidade | S | Branco |  |
| 5ª-feira após a Santíssima Trindade | Santíssimo Corpo e Sangue de Cristo | Solenidade | S | Branco | Corpus Christi; mantida na 5ª-feira (feriado civil nacional). |
| 6ª-feira após o 2º Domingo após Pentecostes | Sagrado Coração de Jesus | Solenidade | S | Branco |  |
| Sábado após o Sagrado Coração | Imaculado Coração da Virgem Santa Maria | Memória | M | Branco |  |
| Último Domingo do Tempo Comum (1º Advento − 7 dias) | Nosso Senhor Jesus Cristo, Rei do Universo | Solenidade | S | Branco |  |
| Domingo dentro da Oitava do Natal (30/12 quando 25/12 for domingo) | Sagrada Família de Jesus, Maria e José | Festa | F | Branco |  |
| Sábados do Tempo Comum | Nossa Senhora no Sábado | Memória facultativa | m | Branco | Observância do .ics (memória facultativa da Bem-aventurada Virgem aos sábados); não é celebração de data fixa. |

---

## Parte 3 — Tempos litúrgicos, férias e nomenclatura dos dias

Padrões de nome observados nos `.ics` (independentes de ano), por tempo.

### Advento (roxo)

- Início: **1º Domingo do Advento** (domingo mais próximo de 30/11; sempre 4 domingos).
- **Domingo I a IV do Advento**.
- **Segunda a Sábado da Semana I a IV do Advento** (até 16/12).
- **Férias do Advento (17 a 24/12)** — nos `.ics`: `Féria do Advento (Dezembro <n>)`; dias privilegiados.
- Fim: 24/12 à tarde (Missa da Vigília de Natal).

### Tempo do Natal (branco)

- **25/12** Natal do Senhor; **Oitava do Natal** (25 a 31/12):
  - 26/12 Santo Estêvão; 27/12 São João; 28/12 Santos Inocentes (festas);
  - 29 a 31/12 — `Nº dia da Oitava do Natal` (5º, 6º, 7º);
  - **Sagrada Família** no domingo dentro da oitava (ou 30/12 quando 25/12 for domingo).
- **01/01** Santa Maria, Mãe de Deus.
- **02/01** em diante até a Epifania: ferias (`Sexta-Feira do Tempo do Natal`, etc.).
- **Depois da Epifania** (até o Batismo): `Segunda-Feira depois da Epifania` … `Sábado depois da Epifania`.
- **Batismo do Senhor** encerra o Tempo do Natal.

### Quaresma (roxo) e Semana Santa

- **Quarta-feira de Cinzas** (Páscoa − 46); **Quinta/Sexta/Sábado depois das Cinzas**.
- **Domingo I a V da Quaresma**; **Segunda a Sábado da Semana I a V da Quaresma**.
- **Semana Santa:** Domingo de Ramos e da Paixão do Senhor (vermelho); Segunda, Terça e Quarta-feira da Semana Santa.
- **Tríduo Pascal:** Quinta-feira da Ceia do Senhor (branco), Sexta-feira da Paixão do Senhor (vermelho), Sábado Santo (branco).

### Tempo Pascal (branco)

- **Oitava da Páscoa:** Segunda a Sábado na Oitava da Páscoa (marcados como solenidade nos `.ics`).
- **Domingo II da Páscoa ou da Divina Misericórdia**; **Domingo III a VII da Páscoa**.
- **Ascensão do Senhor** (7º Domingo da Páscoa, transferida) e **Pentecostes** (vermelho) encerram o tempo.

### Tempo Comum (verde)

- Estruturado em **Semanas I a XXXIV**, com nomenclatura:
  - `Segunda-Feira da Semana <N> do Tempo Comum` … `Sábado da Semana <N> do Tempo Comum`;
  - `Domingo <N> do Tempo Comum`.
- **1ª parte:** do dia seguinte ao Batismo do Senhor até a **Terça-feira de Carnaval**.
- **2ª parte:** da 2ª-feira após **Pentecostes** até **Cristo Rei** (34ª semana), reiniciando em cálculo regressivo.
- Domingos e solenidades têm precedência sobre as memórias (que são omitidas/reduzidas).

### Observância recorrente

- **Nossa Senhora no Sábado** (`m`, branco) — memória facultativa da BVM nos sábados do Tempo Comum, conforme os `.ics`; não é data fixa.

---

## Divergências observadas (validação consolidada)

Todas as divergências levantadas foram resolvidas com a validação cruzada de 5 anos
(GCatholic 2025–2029) + conferência no site `pocketterco.com.br` (textos litúrgicos CNBB).
Detalhes da conferência dia a dia em `regras/09-verificacao-cnbb-pocketterco.md`.

### Conferência no site CNBB (pocketterco)

- **Graus confirmados pelo site** (batem com esta lista; divergiam só da referência antiga
  do sistema): São José Operário `m`, Nossa Senhora do Carmo `F`, Santa Rosa de Lima `F`,
  Mártires do RN `M`, Santíssimo Nome de Jesus `m`, Santo Hilário `m`, Santo Efrém `m`,
  Agostinho Zhao Rong `m`, Inácio de Azevedo `M`, Apolinário `m`, Teresa Benedita `m`,
  Santa Dulce `M`, Teresa de Calcutá `m`, Antônio de Sant'Ana Galvão `M`, Roque González `M`,
  João Diego `m`, Ponciano e Hipólito em **12/08**.
- **Dias particulares acrescentados** (presentes no site/CNBB, ausentes no GCatholic):
  `02/01` Santa Brígida de Kildare, `24/05` Nossa Senhora Auxiliadora e
  `24/05` São Vicente de Lérins (todos confirmados como memória facultativa).
- **`11/02` (Finados):** classificado como **Solenidade** — confirmado no site CNBB
  (`pocketterco`); o conteúdo litúrgico do site é a referência.
- **Inconsistência do site:** Santa Dulce (13/08) aparece com H1 "**Memória**" e texto
  inferior "Memória Facultativa"; adotado **Memória** (título litúrgico).
- **Próxima etapa de conferência (anotado):** percorrer **todos os dias de um ano** no
  `pocketterco` para capturar o conteúdo completo (antífonas, leituras, orações), e repetir
  em **mais anos** para datas que variam/são omitidas, confirmando o que pertence à
  solenidade/festa e não à féria. Ver `regras/09-verificacao-cnbb-pocketterco.md`.

### Regras confirmadas

- **Transferência de solenidades de data fixa = "domingo seguinte"** (não "domingo mais
  próximo"): confirmado em Todos os Santos 06/11/2022 (ter), São Pedro e Paulo 04/07/2021
  (ter), 03/07/2022 (qua) e 02/07/2023 (qui), e Assunção 20/08/2023 (ter).
  - **Exceção — São Pedro e Paulo em segunda-feira:** vai para o domingo **anterior**
    (28/06/2020 e 28/06/2026). Assunção em segunda-feira vai para o **seguinte**
    (21/08/2022).
  - **Todos os Santos em sábado:** mantém-se em 01/11 (o domingo seguinte seria Finados,
    02/11).
  - O texto "domingo mais próximo" do `regras/01-calendario-liturgico-brasil.md` foi corrigido
    para "domingo seguinte" (com as exceções acima).
- **Transferência de São José / Anunciação:** mantidas as regras do doc (primeiro dia
  livre; Anunciação 2024 → 08/04/2024, 2029 → 09/04/2029).
- **Batismo do Senhor em segunda-feira:** Epifania em 07–08/01 → Batismo na 2ª-feira
  (09/01/2023 e 08/01/2029).
- **20/01 — São Sebastião ou São Fabião:** ambas **memórias facultativas** na mesma data.
- **12/08 — Santa Joana Francisca de Chantal ou Santos Ponciano e Hipólito:** ambas
  **memórias facultativas** na mesma data; **é 12/08** (não 13/08).
- **05/06 — São Bonifácio:** **Memória** (obrigatória).
- **09/06 — São José de Anchieta:** **Memória** (e não Festa).
- **05/10 — São Benedito, o Negro:** **memória facultativa**.
- **06/10 — São Bruno ou Santa Faustina Kowalska:** ambas **memórias facultativas** na
  mesma data; **é 06/10** (não 05/10).
- **Cores de 2028–2029:** extraídas das classes CSS (`feastw`=Branco, `feastr`=Vermelho,
  `feastg`=Verde, `feastv`=Roxo, `feastp`=Rosa; `feastb`=Preto em Finados; Gaudete/Laetare
  aparecem como Rosa/Roxo).

### Notas

- **Domingo da Palavra de Deus** *(não incluído como dia, apenas anotado):* celebrado sempre
  no **III Domingo do Tempo Comum** (geralmente fim de janeiro); instituído pelo Papa
  Francisco em **2019** pela Carta Apostólica *Aperuit illis*, para promover a reflexão e a
  divulgação da Sagrada Escritura. Não consta nas 5 fontes GCatholic nem na fonte externa.
- **Nosso Senhor Jesus Cristo, Sumo e Eterno Sacerdote** *(não incluído como dia, apenas
  anotado):* celebrado na **primeira 5ª-feira após o Domingo de Pentecostes** (como
  Pentecostes depende da Páscoa, costuma cair entre maio e junho). Presente no calendário
  litúrgico universal de vários países (Espanha, Portugal e muitas nações da América
  Latina); convida a contemplar o sacerdócio de Cristo e a rezar pela santificação do clero.
  Não consta nas 5 fontes GCatholic nem na fonte externa.
- **Memórias no domingo — exibir (decisão):** o site CNBB (`pocketterco`) exibe a memória
  facultativa mesmo quando cai em domingo (na seção abaixo do conteúdo, com o grau). Portanto
  **não** se deve omitir a memória pelo fato de a data ser domingo — ela pode ser exibida
  (o domingo continua sendo a celebração principal pelo `ordemDestaque`). O GCatholic, por
  sua vez, omite essas memórias do calendário; seguimos a decisão do site/CNBB.
- **Nomes pt-PT/variantes nos `.ics`:** "Baptismo", "Basilio", "Atanasio", "Gregorio",
  "obispo", "Compañeros"; "São Martinho de Lima" = "São Martinho de Porres"; "Nascimento de
  São João Batista" = "Natividade".

---

## Arquivos relacionados

- `dados/referencia/dias-fixos.csv` — versão tabular (CSV) da Parte 1.
- `dados/referencia/dias-moveis.csv` — versão tabular (CSV) da Parte 2.
- `regras/09-verificacao-cnbb-pocketterco.md` — conferência dia a dia no site CNBB
  (`pocketterco.com.br`), com os graus confirmados e o que ficou em dúvida.
- `dados/referencia/calendario-gcatholic/2025-pt-BR.ics`, `2026-pt-BR.ics`, `2027-pt-BR.ics` — fontes originais.
- `dados/referencia/calendario-gcatholic/2028-pt-BR.{html,md,csv}` e `2029-pt-BR.{html,md,csv}` — páginas do
  GCatholic salvas para verificação (HTML bruto + versões legível/planilha).
- `regras/01-calendario-liturgico-brasil.md` — regras e doc de referência original.
- `sistema/prisma/referencia-dias-liturgicos.ts` — lista canônica usada por `npm run db:sync`.
