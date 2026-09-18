# Calendário Litúrgico do Brasil — Diretório e Regras

> **Fonte de verdade** das datas, tempos, graus de celebração, precedência e
> transferências do Ano Litúrgico (Rito Romano no Brasil). Qualquer alteração de
> regra de calendário/liturgia no código deve estar **em conformidade** com este
> documento (e ser documentada também em `calendario-liturgico.md`, que descreve a
> implementação no motor).

Este guia apresenta a estrutura analítica, as regras matemáticas de cálculo, os
ciclos de transição e o conjunto completo de datas (Solenidades, Festas, Memórias
Obrigatórias e Memórias Facultativas) observadas pela Igreja Católica no Brasil,
em estrita conformidade com as diretrizes da CNBB (Conferência Nacional dos
Bispos do Brasil) e as recentes atualizações do Calendário Romano Geral promulgadas
pela Santa Sé.

---

## 1. Estrutura dos Tempos Litúrgicos e regras de transição

O Ano Litúrgico opera em ciclos independentes do ano civil, estruturado ao redor do
Mistério Pascal.

### A) Tempo do Advento (início do Ano Litúrgico)
- **Objetivo**: preparação escatológica e festiva para a Natividade.
- **Duração**: exatamente 4 semanas (contendo sempre 4 domingos).
- **Início**: nas Primeiras Vésperas do Domingo mais próximo ao dia 30 de novembro
  (podendo variar entre 27 de novembro e 3 de dezembro).
- **Fim**: na tarde do dia 24 de dezembro, antes da celebração da Missa Vigília de Natal.

### B) Tempo do Natal
- **Objetivo**: celebração da Encarnação e Manifestação do Verbo.
- **Início**: na noite do dia 24 de dezembro (Missa da Noite).
- **Fim**: no Domingo da Festa do Batismo do Senhor.

### C) Tempo da Quaresma
- **Objetivo**: período penitencial e batismal de quarenta dias.
- **Início**: Quarta-feira de Cinzas (fórmula: Domingo de Páscoa − 46 dias).
- **Fim**: Quinta-feira Santa, de manhã, imediatamente antes da Missa Vespertina
  da Ceia do Senhor (Lava-pés).

### D) Tríduo Pascal
- **Objetivo**: o ápice do ano litúrgico; celebração do mistério redentor.
- **Duração**: inicia-se na Missa da Ceia do Senhor (Quinta-feira à noite), cruza a
  Sexta-feira Santa (Paixão), o Sábado Santo (Vigília Pascal) e encerra-se nas
  Segundas Vésperas do Domingo de Páscoa.

### E) Tempo Pascal
- **Objetivo**: celebração cinquentenária da Ressurreição.
- **Duração**: 50 dias contínuos.
- **Início**: Domingo de Páscoa.
- **Fim**: Domingo de Pentecostes (fórmula: Domingo de Páscoa + 49 dias / 50º dia).

### F) Tempo Comum (33 ou 34 semanas)
Período focado na pregação, milagres e cotidiano público de Jesus Cristo. Devido às
oscilações das datas móveis, é fragmentado matematicamente em duas etapas:

- **Primeira parte (período pré-quaresmal)**:
  - Início: na segunda-feira subsequente ao Domingo do Batismo do Senhor (início da
    1ª Semana do Tempo Comum).
  - Pausa: suspende-se definitivamente ao final da Terça-feira de Carnaval (anterior
    à Quarta-feira de Cinzas).
  - Duração: flutua entre 5 e 9 semanas, dependendo do cálculo da Páscoa.
- **Segunda parte (pós-Pentecostes e continuidade)**:
  - Reinício: na segunda-feira imediatamente após o Domingo de Pentecostes.
  - Regra algorítmica de retorno: o calendário **não** reinicia da semana onde havia
    pausado. Ele realiza um cálculo **regressivo** tomando como base a Solenidade de
    Cristo Rei (invariavelmente a 34ª e última semana). Determina-se a semana correta
    de reinício para que o ano finalize com exatamente 33 ou 34 semanas antes do
    próximo Advento.

---

## 2. Equações das datas móveis (Computus da Páscoa e dependentes)

A data da Páscoa rege de forma absoluta a cronologia móvel do calendário.

- **Regra base (Computus)**: celebrada no primeiro Domingo após a primeira Lua Cheia
  que ocorre a partir do equinócio de primavera do hemisfério norte (convencionado em
  21 de março). Janela de ocorrência: 22 de março a 25 de abril.

A partir da Páscoa, derivam-se as seguintes celebrações móveis:

| Celebração | Fórmula |
|---|---|
| Terça-feira de Carnaval | Páscoa − 47 dias |
| Quarta-feira de Cinzas | Páscoa − 46 dias |
| 3º Domingo do Tempo Comum | Domingo da Palavra de Deus (nova instituição) |
| Domingo de Ramos | Páscoa − 7 dias |
| Quinta-feira Santa / Sexta-feira da Paixão / Sábado Santo | dias precedentes à Páscoa |
| Bem-aventurada Virgem Maria, Mãe da Igreja | 2ª-feira pós-Pentecostes (nova instituição) |
| Nosso Senhor Jesus Cristo, Sumo e Eterno Sacerdote | 5ª-feira pós-Pentecostes (festa no Brasil) |
| Pentecostes | Páscoa + 49 dias (50º dia pascal) |
| Santíssima Trindade | 1º Domingo após Pentecostes (Pentecostes + 7 dias) |
| Corpus Christi | 5ª-feira pós-Santíssima Trindade (Pentecostes + 11 dias) |
| Sagrado Coração de Jesus | 6ª-feira da semana seguinte a Corpus Christi (Corpus Christi + 8 dias) |
| Imaculado Coração de Maria | sábado imediatamente após o Sagrado Coração (Corpus Christi + 9 dias) |
| Cristo Rei do Universo | último Domingo do Tempo Comum (1º Domingo do Advento − 7 dias) |

---

## 3. Regras de transladação e adaptação pastoral da CNBB

A Santa Sé faculta e a CNBB adota o remanejamento de grandes Solenidades para os
domingos, visando favorecer a participação plena do povo de Deus:

- **Epifania do Senhor**: data fixa universal 06/01. **Regra no Brasil**: transferida
  para o Domingo situado entre os dias 2 e 8 de janeiro.
- **Batismo do Senhor**: se a Epifania for celebrada até 06/01, o Batismo ocorre no
  Domingo seguinte. Se a Epifania ocorrer nos dias 7 ou 8 de janeiro, o Batismo é
  transladado para a 2ª-feira subsequente (dia 8 ou 9).
- **Ascensão do Senhor**: data universal 5ª-feira (40 dias após a Páscoa). **Regra no
  Brasil**: transferida para o Domingo seguinte (7º Domingo da Páscoa / Páscoa + 42 dias).
- **Corpus Christi**: permanece imutável na 5ª-feira, devido ao feriado civil nacional.
- **São Pedro e São Paulo** (29/06): transferida para o Domingo mais próximo.
- **Assunção de Nossa Senhora** (15/08): transferida para o Domingo mais próximo.
- **Todos os Santos** (01/11): transferida para o Domingo mais próximo.

> **Regra do Domingo mais próximo**: quando a data fixa cai em dia de semana, a
> solenidade é transferida para o DOMINGO MAIS PRÓXIMO — ANTERIOR se a data cair de
> 2ª a 4ª-feira; POSTERIOR se cair de 5ª a sábado. Se já cair em domingo, permanece
> no próprio dia.
> - Ex.: 29/06/2026 (2ª-feira) → celebrada em 28/06/2026 (domingo anterior).
> - Ex.: 15/08/2024 (5ª-feira) → celebrada em 18/08/2024 (domingo seguinte).

---

## 4. Graus de celebração e hierarquia

1. **Solenidades**: grau máximo. Possuem Glória, Credo, três leituras próprias e
   precedência absoluta sobre domingos do Tempo Comum.
2. **Festas**: grau intermediário. Possuem Glória, duas leituras e orações próprias.
3. **Memórias obrigatórias**: lembrança canônica obrigatória do santo nas orações do dia.
4. **Memórias facultativas**: escolha discricionária do celebrante conforme a pastoral.

### 4.0. Glória e Creio (quando são cantados/recitados)

- **Glória** (GIRM §53): domingos **fora** do Advento e da Quaresma, **solenidades**,
  **festas** e celebrações de caráter mais solene. Fica **omitido** nos domingos/férias do
  Advento e da Quaresma (Semana Santa inclusive), mas é cantado nas solenidades/festas que
  caem nesses tempos (ex.: Imaculada 08/12, Guadalupe 12/12, São José 19/03, Anunciação
  25/03).
- **Creio** (GIRM §67): **domingos** (qualquer tempo) e **solenidades**.
- **Exceções** de dias com Glória sem grau de Festa/Solenidade: **Oitava da Páscoa** (todos
  os 8 dias), **Quinta-feira Santa (Ceia do Senhor)**, **Sábado Santo (Vigília Pascal)** e
  **Oitava do Natal** (29–31/12).

> Implementado em `server/utils/regras-cantos-dia.ts` (consumido por `/api/dia/cantos`),
> usando o campo `DiasLiturgicos.grau` + `tempo`/`semana` do motor.

---

## 4.1. Padrão de nomes dos dias (convenção de exibição)

Os nomes dos dias litúrgicos seguem o padrão **`<Nome base>, <Grau>`**, com grau
entre **Solenidade**, **Festa**, **Memória** e **Memória facultativa**:

- "Transfiguração do Senhor, Festa"
- "São Domingos de Gusmão, presbítero, Memória"
- "São Estêvão da Hungria, Memória facultativa"
- "Todos os Santos, Solenidade"

Regras:

- **"Memória"** == memória **obrigatória** (não existe "Memória obrigatória" no
  nome; só o que difere é a "Memória facultativa").
- **Anotações entre parênteses** do diretório (transferências, atualizações, etc.)
  **não** entram no nome (ex.: "Todos os Santos, Solenidade" — sem
  "(transferida pela CNBB…)").
- **Títulos após travessão** fazem parte do nome (ex.: "Nossa Senhora da
  Conceição Aparecida — Padroeira Principal do Brasil, Solenidade").
- **Dias sem grau** (férias, Oitava do Natal, Semana Santa, Quarta-feira de
  Cinzas) **não** recebem sufixo (ex.: "Segunda-feira da 1ª Semana do Tempo
  Comum", "2º Dia na Oitava do Natal", "Domingo de Ramos").

A lista completa com todos os nomes está no módulo
`prisma/referencia-dias-liturgicos.ts` — **fonte de dados** do comando
`npm run db:sync` (que cadastra os faltantes e atualiza nome/tempo/prioridade dos
existentes, **sem deletar** registros, preservando vínculos de cantos).

---

## 5. Calendário de Solenidades, Festas e Memórias (janeiro a dezembro)

### Janeiro
- 01/01: Santa Maria, Mãe de Deus (Solenidade — data fixa)
- Móvel: Epifania do Senhor (Solenidade — Domingo entre 2 e 8/01)
- Móvel: Batismo do Senhor (Festa — Domingo ou 2ª-feira pós-Epifania)
- Móvel: Domingo da Palavra de Deus (celebração universal — 3º Domingo do Tempo Comum)
- 02/01: São Basílio Magno e São Gregório Nazianzeno, bispos e doutores (Memória)
- 07/01: São Raimundo de Penaforte, presbítero (Memória facultativa)
- 17/01: Santo Antão, abade (Memória)
- 20/01: São Sebastião, mártir (Memória no Brasil / Festa em várias dioceses)
- 21/01: Santa Inês, virgem e mártir (Memória)
- 22/01: São Vicente, diácono e mártir (Memória facultativa)
- 24/01: São Francisco de Sales, bispo e doutor (Memória)
- 25/01: Conversão de São Paulo, apóstolo (Festa)
- 26/01: Santos Timóteo e Tito, bispos (Memória)
- 27/01: Santa Ângela Merici, virgem (Memória facultativa)
- 28/01: São Tomás de Aquino, presbítero e doutor (Memória)
- 31/01: São João Bosco, presbítero (Memória)

### Fevereiro
- 02/02: Apresentação do Senhor (Festa)
- 03/02: São Brás, bispo e mártir / São Óscar, bispo (Memórias facultativas)
- 05/02: Santa Águeda, virgem e mártir (Memória)
- 06/02: Santos Paulo Miki e companheiros, mártires (Memória)
- 08/02: São Jerônimo Emiliani / Santa Josefina Bakhita, virgem (Memórias facultativas)
- 10/02: Santa Escolástica, virgem (Memória)
- 11/02: Nossa Senhora de Lourdes (Memória facultativa)
- 14/02: Santos Cirilo, monge, e Metódio, bispo (Memória)
- 17/02: Santos Sete Fundadores dos Servitas (Memória facultativa)
- 21/02: São Pedro Damião, bispo e doutor (Memória facultativa)
- 22/02: Cátedra de São Pedro, apóstolo (Festa)
- 23/02: São Policarpo, bispo e mártir (Memória)
- 27/02: São Gregório de Narek, abade e doutor da Igreja (Memória facultativa — atualização)

### Março
- 04/03: São Casimiro (Memória facultativa)
- 07/03: Santas Perpétua e Felicidade, mártires (Memória facultativa)
- 08/03: São João de Deus, religioso (Memória facultativa)
- 09/03: Santa Francisca Romana, religiosa (Memória facultativa)
- 17/03: São Patrício, bispo (Memória facultativa)
- 18/03: São Cirilo de Jerusalém, bispo e doutor (Memória facultativa)
- 19/03: São José, esposo da Bem-aventurada Virgem Maria (Solenidade — data fixa)
- 23/03: São Toríbio de Mogrovejo, bispo (Memória facultativa)
- 25/03: Anunciação do Senhor (Solenidade — data fixa)

### Abril
- 02/04: São Francisco de Paula, eremita (Memória facultativa)
- 04/04: São Isidoro, bispo e doutor (Memória facultativa)
- 05/04: São Vicente Ferrer, presbítero (Memória facultativa)
- 07/04: São João Batista de La Salle, presbítero (Memória)
- 11/04: São Estanislau, bispo e mártir (Memória)
- 13/04: São Martinho I, papa e mártir (Memória facultativa)
- 21/04: Santo Anselmo, bispo e doutor (Memória facultativa)
- 23/04: São Jorge, mártir / São Adalberto, bispo e mártir (Memórias facultativas)
- 24/04: São Fidélis de Sigmaringa, presbítero e mártir (Memória facultativa)
- 25/04: São Marcos, evangelista (Festa)
- 28/04: São Pedro Chanel, presbítero e mártir / São Luís Maria Grignion de Montfort (Memórias facultativas)
- 29/04: Santa Catarina de Sena, virgem e doutora (Memória)
- 30/04: São Pio V, papa (Memória facultativa)

### Maio
- 01/05: São José Operário (Memória)
- 02/05: Santo Atanásio, bispo e doutor (Memória)
- 03/05: Santos Filipe e Tiago, apóstolos (Festa)
- 10/05: São João de Ávila, presbítero e doutor da Igreja (Memória facultativa — atualização)
- 12/05: Santos Nereu, Aquileu e Pancrácio, mártires (Memórias facultativas)
- 13/05: Nossa Senhora de Fátima (Memória facultativa)
- 14/05: São Matias, apóstolo (Festa)
- 18/05: São João I, papa e mártir (Memória facultativa)
- 20/05: São Bernardino de Sena, presbítero (Memória facultativa)
- 21/05: Santos Cristóvão Magalhães e companheiros, mártires (Memória facultativa)
- 22/05: Santa Rita de Cássia, religiosa (Memória facultativa)
- 25/05: São Beda Venerável / São Gregório VII / Santa Maria Madalena de Pazzi (Memórias facultativas)
- 26/05: São Filipe Néri, presbítero (Memória)
- 27/05: Santo Agostinho de Cantuária, bispo (Memória facultativa)
- 29/05: São Paulo VI, papa (Memória facultativa — atualização)
- 31/05: Visitação de Nossa Senhora (Festa)
- Móvel (2ª-feira pós-Pentecostes): Bem-aventurada Virgem Maria, Mãe da Igreja (Memória obrigatória — atualização)
- Móvel (5ª-feira pós-Pentecostes): Nosso Senhor Jesus Cristo, Sumo e Eterno Sacerdote (Festa no Brasil — atualização)

### Junho
- 01/06: São Justino, mártir (Memória)
- 02/06: Santos Marcelino e Pedro, mártires (Memória facultativa)
- 03/06: Santos Carlos Lwanga e companheiros, mártires (Memória)
- 05/06: São Bonifácio, bispo e mártir (Memória)
- 06/06: São Norberto, bispo (Memória facultativa)
- 09/06: São José de Anchieta, presbítero — Apóstolo do Brasil (Memória no mundo / Festa no Brasil)
- 11/06: São Barnabé, apóstolo (Memória)
- 13/06: Santo Antônio de Pádua (de Lisboa), presbítero e doutor (Memória)
- 19/06: São Romualdo, abade (Memória facultativa)
- 21/06: São Luís Gonzaga, religioso (Memória)
- 22/06: São Paulino de Nola / Santos João Fisher e Thomas More, mártires (Memórias facultativas)
- 24/06: Natividade de São João Batista (Solenidade — data fixa)
- 27/06: São Cirilo de Alexandria, bispo e doutor (Memória facultativa)
- 28/06: São Ireneu, bispo e mártir (Memória)
- 29/06: São Pedro e São Paulo, apóstolos (Solenidade — transferida pela CNBB para o Domingo mais próximo)
- 30/06: Santos Protomártires da Igreja de Roma (Memória facultativa)

### Julho
- 03/07: São Tomé, apóstolo (Festa)
- 04/07: Santa Isabel de Portugal (Memória facultativa)
- 05/07: Santo Antônio Maria Zaccaria, presbítero (Memória facultativa)
- 06/07: Santa Maria Goretti, virgem e mártir (Memória facultativa)
- 09/07: Santa Paulina do Coração Agonizante de Jesus, virgem — Primeira Santa do Brasil (Memória)
- 11/07: São Bento, abade (Memória)
- 13/07: Santo Henrique (Memória facultativa)
- 14/07: São Camilo de Lellis, presbítero (Memória facultativa)
- 15/07: São Boaventura, bispo e doutor (Memória)
- 16/07: Nossa Senhora do Carmo (Memória facultativa)
- 21/07: São Lourenço de Brindisi, presbítero e doutor (Memória facultativa)
- 22/07: Santa Maria Madalena (elevada a Festa por decreto papal)
- 23/07: Santa Brígida, religiosa (Memória facultativa)
- 24/07: São Sarbélio Makhluf, presbítero (Memória facultativa)
- 25/07: São Tiago, apóstolo (Festa)
- 26/07: Santos Joaquim e Ana, pais de Nossa Senhora (Memória)
- 29/07: Santos Marta, Maria e Lázaro, de Betânia (Memória obrigatória — unificada por determinação papal)
- 30/07: São Pedro Crisólogo, bispo e doutor (Memória facultativa)
- 31/07: São Inácio de Loyola, presbítero (Memória)

### Agosto
- 01/08: Santo Afonso Maria de Ligório, bispo e doutor (Memória)
- 02/08: São Eusébio de Vercelli / São Pedro Julião Eymard (Memórias facultativas)
- 04/08: São João Maria Vianney (Cura d'Ars), presbítero — Padroeiro dos Párocos (Memória)
- 05/08: Dedicação da Basílica de Santa Maria Maior (Memória facultativa)
- 06/08: Transfiguração do Senhor (Festa)
- 07/08: São Sisto II, papa, e companheiros, mártires / São Caetano, presbítero (Memórias facultativas)
- 08/08: São Domingos de Gusmão, presbítero (Memória)
- 10/08: São Lourenço, diácono e mártir (Festa)
- 11/08: Santa Clara, virgem (Memória)
- 12/08: Santa Joana Francisca de Chantal, religiosa (Memória facultativa)
- 13/08: Santos Ponciano, papa, e Hipólito, presbítero, mártires (Memória facultativa)
- 14/08: São Maximiliano Maria Kolbe, presbítero e mártir (Memória)
- 15/08: Assunção de Nossa Senhora (Solenidade — transferida pela CNBB para o Domingo mais próximo)
- 16/08: São Estêvão da Hungria (Memória facultativa)
- 19/08: São João Eudes, presbítero (Memória facultativa)
- 20/08: São Bernardo, abade e doutor (Memória)
- 21/08: São Pio X, papa (Memória)
- 22/08: Nossa Senhora Rainha (Memória)
- 23/08: Santa Rosa de Lima, virgem — Padroeira da América Latina (Memória)
- 24/08: São Bartolomeu, apóstolo (Festa)
- 25/08: São Luís de França / São José de Calasanz, presbítero (Memórias facultativas)
- 27/08: Santa Mônica (Memória)
- 28/08: Santo Agostinho, bispo e doutor (Memória)
- 29/08: Martírio de São João Batista (Memória)

### Setembro
- 03/09: São Gregório Magno, papa e doutor (Memória)
- 08/09: Natividade de Nossa Senhora (Festa)
- 09/09: São Pedro Claver, presbítero (Memória facultativa)
- 12/09: Santíssimo Nome de Maria (Memória facultativa)
- 13/09: São João Crisóstomo, bispo e doutor (Memória)
- 14/09: Exaltação da Santa Cruz (Festa)
- 15/09: Nossa Senhora das Dores (Memória)
- 16/09: Santos Cornélio, papa, e Cipriano, bispo, mártires (Memória)
- 17/09: São Roberto Belarmino, bispo e doutor / Santa Hildegarda de Bingen, virgem e doutora (Memórias facultativas)
- 19/09: São Januário, bispo e mártir (Memória facultativa)
- 20/09: Santos André Kim Taegon, Paulo Chong Hasang e companheiros, mártires (Memória)
- 21/09: São Mateus, apóstolo e evangelista (Festa)
- 23/09: São Pio de Pietrelcina (Padre Pio), presbítero (Memória)
- 26/09: Santos Cosme e Damião, mártires (Memória facultativa)
- 27/09: São Vicente de Paulo, presbítero (Memória)
- 28/09: São Venceslau, mártir / Santos Lourenço Ruiz e companheiros, mártires (Memórias facultativas)
- 29/09: Santos Miguel, Gabriel e Rafael, Arcanjos (Festa)
- 30/09: São Jerônimo, presbítero e doutor (Memória)

### Outubro
- 01/10: Santa Teresinha do Menino Jesus, virgem e doutora (Memória)
- 02/10: Santos Anjos da Guarda (Memória)
- 03/10: Santos André de Soveral, Ambrósio Francisco Ferro, presbíteros, Mateus Moreira e companheiros — Protocanonizados e Mártires do RN (Memória)
- 04/10: São Francisco de Assis (Memória)
- 05/10: Santa Faustina Kowalska, virgem (Memória facultativa)
- 06/10: São Bruno, presbítero (Memória facultativa)
- 07/10: Nossa Senhora do Rosário (Memória)
- 09/10: São Dionísio, bispo, e companheiros, mártires / São João Leonardo (Memórias facultativas)
- 11/10: São João XXIII, papa (Memória facultativa — atualização)
- 12/10: Nossa Senhora da Conceição Aparecida — Padroeira Principal do Brasil (Solenidade máxima de preceito nacional)
- 14/10: São Calisto I, papa e mártir (Memória facultativa)
- 15/10: Santa Teresa de Jesus (d'Ávila), virgem e doutora (Memória)
- 16/10: Santa Hedviges, religiosa / Santa Margarida Maria Alacoque, virgem (Memórias facultativas)
- 17/10: Santo Inácio de Antioquia, bispo e mártir (Memória)
- 18/10: São Lucas, evangelista (Festa)
- 19/10: Santos João de Brébeuf, Isaac Jogues, presbíteros, e companheiros, mártires / São Paulo da Cruz (Memórias facultativas)
- 22/10: São João Paulo II, papa (Memória facultativa — atualização)
- 23/10: São João de Capistrano, presbítero (Memória facultativa)
- 24/10: Santo Antônio Maria Claret, bispo (Memória facultativa)
- 28/10: Santos Simão e Judas, apóstolos (Festa)

### Novembro
- 01/11: Todos os Santos (Solenidade — transferida pela CNBB para o Domingo mais próximo)
- 02/11: Comemoração de todos os fiéis defuntos (Finados — classificação e missa próprias; sobrepõe-se ao Domingo se coincidir)
- 03/11: São Martinho de Porres, religioso (Memória facultativa)
- 04/11: São Carlos Borromeu, bispo (Memória)
- 09/11: Dedicação da Basílica de Latrão (Festa)
- 10/11: São Leão Magno, papa e doutor (Memória)
- 11/11: São Martinho de Tours, bispo (Memória)
- 12/11: São Josafá, bispo e mártir (Memória)
- 15/11: São Alberto Magno, bispo e doutor (Memória facultativa)
- 16/11: Santa Margarida da Escócia / Santa Gertrudes, virgem (Memórias facultativas)
- 17/11: Santa Isabel da Hungria, religiosa (Memória)
- 18/11: Dedicação das Basílicas de São Pedro e São Paulo (Memória facultativa)
- 21/11: Apresentação de Nossa Senhora (Memória)
- 22/11: Santa Cecília, virgem e mártir (Memória)
- 23/11: São Clemente I, papa e mártir / São Columbano, abade (Memórias facultativas)
- 24/11: Santos André Dũng-Lạc, presbítero, e companheiros, mártires (Memória)
- 25/11: Santa Catarina de Alexandria, virgem e mártir (Memória facultativa)
- 30/11: Santo André, apóstolo (Festa)

### Dezembro
- 03/12: São Francisco Xavier, presbítero (Memória)
- 04/12: São João Damasceno, presbítero e doutor (Memória facultativa)
- 06/12: São Nicolau, bispo (Memória facultativa)
- 07/12: Santo Ambrósio, bispo e doutor (Memória)
- 08/12: Imaculada Conceição da Bem-aventurada Virgem Maria (Solenidade — data fixa de preceito)
- 10/12: Nossa Senhora de Loreto (Memória facultativa — atualização)
- 11/12: São Dâmaso I, papa (Memória facultativa)
- 12/12: Nossa Senhora de Guadalupe — Padroeira da América Latina (Festa)
- 13/12: Santa Luzia, virgem e mártir (Memória)
- 14/12: São João da Cruz, presbítero e doutor (Memória)
- 21/12: São Pedro Canísio, presbítero e doutor (Memória facultativa)
- 23/12: São João da Kenty, presbítero (Memória facultativa)
- 25/12: Natal do Senhor (Solenidade com Oitava própria — data fixa de preceito)
- 26/12: Santo Estêvão, primeiro mártir (Festa)
- 27/12: São João, apóstolo e evangelista (Festa)
- 28/12: Santos Inocentes, mártires (Festa)
- 29/12: São Tomás Becket, bispo e mártir (Memória facultativa)
- 31/12: São Silvestre I, papa (Memória facultativa)
- Móvel (Domingo dentro da Oitava do Natal): Sagrada Família (Festa)
  - **Nota excepcional**: se 25/12 cair em domingo, a Festa da Sagrada Família é
    celebrada fixamente em 30/12.

---

## 6. Tabela de precedência (concorrência crítica)

Quando uma celebração móvel e uma fixa coincidem no mesmo dia civil, a primazia é
estabelecida pela seguinte ordem (quanto maior o valor, maior a prioridade):

| Prioridade | Celebração |
|---|---|
| 100 | Tríduo Pascal |
| 90 | Natal, Epifania, Ascensão, Pentecostes |
| 85 | Domingos do Advento, da Quaresma e da Páscoa |
| 80 | Quarta-feira de Cinzas; dias da Semana Santa; dias da Oitava da Páscoa |
| 70 | Solenidades |
| 60 | Domingos do Tempo Comum e do Tempo do Natal |
| 50 | Festas do Senhor |
| 45 | Festas |
| 40 | Memórias obrigatórias |
| 30 | Memórias facultativas |
| 20 | Férias privilegiadas (17 a 24/12, oitava de Natal, etc.) |
| 10 | Férias comuns |

---

## 7. Regras de transferência

Se uma Solenidade coincidir com um **domingo do Advento, da Quaresma ou da Páscoa**,
transferir para o **primeiro dia livre subsequente** (em geral a 2ª-feira). Se a
2ª-feira já estiver ocupada por outra celebração de mesmo grau (outra solenidade),
avança-se para o próximo dia livre. O gerador pula domingos fortes e dias com
solenidade fixa.

**Exceções com regra própria de destino:**
- **São José** (19/03): se cair em Domingo de Ramos ou na Semana Santa → sábado
  anterior ao Domingo de Ramos; senão, em domingo forte → primeiro dia livre seguinte.
- **Anunciação do Senhor** (25/03): se cair em Domingo de Ramos, Semana Santa ou
  Oitava da Páscoa → 2ª-feira após o 2º Domingo da Páscoa; senão, em domingo forte →
  primeiro dia livre seguinte.
- **Natal** (25/12) e **Imaculada Conceição** (08/12): **não transferem** — assumem
  o domingo.

> **Nota (caso excepcional de 2023)**: São José (19/03/2023) caiu num domingo de
> Quaresma e a 2ª-feira seguinte (20/03/2023) já abrigava a Anunciação transferida.
> Para evitar duas solenidades no mesmo dia, o Vaticano (Congregação para o Culto
> Divino) abriu uma exceção pontual, **antecipando** São José para o sábado
> 18/03/2023. Trata-se de decreto específico daquele ano — **não é regra geral** e
> não está codificado no motor (que aplica a regra geral: primeiro dia livre seguinte).

Domingos do Advento, da Quaresma e da Páscoa têm precedência sobre qualquer
solenidade de santo. A solenidade coincidente deve ser transferida para a data
determinada pelas Normas Universais do Ano Litúrgico, normalmente o primeiro dia
livre subsequente.

---

## Referências

- Normas Universais sobre o Ano Litúrgico e o Calendário (Santa Sé).
- Diretório da CNBB e atualizações do Calendário Romano Geral (Brasil).
- Implementação no sistema: `server/utils/liturgical-calendar.ts` e
  `docs/calendario-liturgico.md`.
