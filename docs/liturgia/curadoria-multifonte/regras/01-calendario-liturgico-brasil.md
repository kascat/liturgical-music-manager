# Calendário Litúrgico do Brasil — Diretório e Regras

> **Fonte de verdade das regras** de datas, tempos, graus, precedência e transferências
> do Ano Litúrgico (Rito Romano no Brasil). Qualquer alteração de regra de
> calendário/liturgia no código deve estar **em conformidade** com este documento (e ser
> documentada também em `calendario-liturgico.md`, que descreve a implementação no motor).
>
> A **lista canônica dos dias** (fixos + móveis + estruturais, com `slug`/`grau`/`cor`/
> `tempo`/`regra`) fica em `dados/referencia/` — ver seção 5. Em caso de divergência entre
> este documento e o dataset, **prevalece o dataset** (`dados/referencia/dias-liturgicos.csv`).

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
| Domingo de Ramos | Páscoa − 7 dias |
| Quinta-feira Santa / Sexta-feira da Paixão / Sábado Santo | dias precedentes à Páscoa |
| Bem-aventurada Virgem Maria, Mãe da Igreja | 2ª-feira pós-Pentecostes (Memória) |
| Pentecostes | Páscoa + 49 dias (50º dia pascal) |
| Santíssima Trindade | 1º Domingo após Pentecostes (Pentecostes + 7 dias) |
| Corpus Christi | 5ª-feira pós-Santíssima Trindade (Pentecostes + 11 dias) |
| Sagrado Coração de Jesus | 6ª-feira da semana seguinte a Corpus Christi (Corpus Christi + 8 dias) |
| Imaculado Coração de Maria | sábado imediatamente após o Sagrado Coração (Corpus Christi + 9 dias) |
| Cristo Rei do Universo | último Domingo do Tempo Comum (1º Domingo do Advento − 7 dias) |

> **Não incluídos como dia próprio:** o **Domingo da Palavra de Deus** é tema do
> 3º Domingo do Tempo Comum; e **Nosso Senhor Jesus Cristo, Sumo e Eterno Sacerdote**
> não consta nas fontes GCatholic/CNBB usadas — nenhum dos dois tem registro no dataset
> canônico.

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
- **São Pedro e São Paulo** (29/06): transferida para o **Domingo seguinte**; se cair em
  **2ª-feira**, para o Domingo **anterior**.
- **Assunção de Nossa Senhora** (15/08): transferida para o **Domingo seguinte**.
- **Todos os Santos** (01/11): transferida para o **Domingo seguinte**; se cair em
  **sábado**, permanece em 01/11 (o Domingo seguinte seria Finados, 02/11).

> **Regra da transferência para o Domingo**: quando a data fixa cai em dia de semana, a
> solenidade é transferida para o **DOMINGO SEGUINTE** (não o "mais próximo"). Exceções
> confirmadas:
> - **São Pedro e São Paulo em 2ª-feira** → Domingo **anterior**
>   (ex.: 28/06/2020 e 28/06/2026).
> - **Todos os Santos em sábado** → permanece em **01/11**, pois o Domingo seguinte é
>   Finados (ex.: 01/11/2025).
> - Se a data já cair em domingo, permanece no próprio dia.
> - Ex.: 29/06/2022 (4ª-feira) → 03/07/2022; 02/07/2023 (de 29/06, 5ª-feira);
>   15/08/2023 (3ª-feira) → 20/08/2023; 01/11/2022 (3ª-feira) → 06/11/2022.
>
> Nota: a antiga redação ("Domingo mais próximo — anterior de 2ª a 4ª, posterior de 5ª a
> sábado") foi corrigida após validação cruzada (GCatholic 2025–2029 + conferência externa).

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

> Implementado em `sistema/server/utils/regras-cantos-dia.ts` (consumido por `/api/dia/cantos`),
> usando o campo `DiasLiturgicos.grau` + `tempo`/`semana` do motor.

---

## 4.1. Padrão de nomes e fonte da lista de dias

Após a normalização (`estado-atual/README.md`):

- O **`nome`** do dia é o **nome próprio da celebração** (ex.: "Transfiguração do Senhor",
  "São Domingos de Gusmão, presbítero"), **sem** sufixo de grau.
- O **`grau`** é um **campo separado** (`Solenidade` | `Festa` | `Memória` |
  `Memória facultativa`; nulo em férias/estruturais), usado pela regra de Glória/Creio.
- Cada celebração é **um registro** (as celebrações do mesmo dia são separadas, como nos
  `.ics`), identificado por um **`slug` estável**.

A lista completa e canônica dos dias está em **`dados/referencia/dias-liturgicos.csv`**
(gerado de `dias-fixos.csv` + `dias-moveis.csv` + regras estruturais), e no módulo
`sistema/prisma/referencia-dias-liturgicos.ts` — **gerado** do CSV e consumido por
`npm run db:sync` (upsert **por slug**, não-destrutivo, preservando vínculos de cantos).


---

## 5. Calendário de Solenidades, Festas e Memórias

A **lista canônica e completa** das celebrações (fixas e móveis, com `slug`, `grau`,
`sigla`, `cor`, `tempo` e `regra`) fica em `dados/referencia/`:

- `dados/referencia/dias-liturgicos.csv` — dataset canônico (fixos + móveis + estruturais).
- `dados/referencia/dias-fixos.csv` — 234 celebrações de data fixa.
- `dados/referencia/dias-moveis.csv` — celebrações móveis com a regra/fórmula.
- `regras/12-calendario-liturgico-geral.md` — visão consolidada e divergências.

As **datas móveis** seguem as fórmulas da seção 2; as **regras de transferência**, a
seção 3. Em caso de divergência, prevalece o dataset canônico (`dias-liturgicos.csv`).

---

## 6. Tabela de precedência (Normas Universais n.59-61)

Quando várias celebrações coincidem no mesmo dia civil, celebra-se a que ocupa **lugar
superior** na tabela dos dias litúrgicos (Normas Universais sobre o Ano Litúrgico e o
Calendário, **n.59-61**; "Tabela dos dias litúrgicos", CNBB — fonte:
`https://dj.org.br/wp-content/uploads/2020/10/Tabela-dos-dias-liturgicos-1.pdf`).
A ordem abaixo é a oficial (1 = maior), em três blocos:

**I**
1. Tríduo Pascal da Paixão e Ressurreição do Senhor.
2. Natal, Epifania, Ascensão e Pentecostes; **Domingos do Advento, da Quaresma e da
   Páscoa**; Quarta-feira de Cinzas; dias da Semana Santa (Segunda a Quinta); dias dentro
   da oitava da Páscoa.
3. Solenidades do Senhor, da Bem-aventurada Virgem Maria e dos Santos do Calendário
   geral; Comemoração de todos os fiéis defuntos (Finados).
4. Solenidades próprias (padroeiro, dedicação, titular...).

**II**
5. Festas do Senhor do Calendário geral.
6. Domingos do Tempo do Natal e do Tempo Comum.
7. Festas da Bem-aventurada Virgem Maria e dos Santos do Calendário geral.
8. Festas próprias.
9. Dias de semana do Advento (17-24/12); dias dentro da oitava do Natal; dias de semana da
   Quaresma.

**III**
10. Memórias obrigatórias do Calendário geral.
11. Memórias obrigatórias próprias.
12. Memórias facultativas (podem ser celebradas também nos dias do n.9).
13. Dias de semana do Advento até 16/12; do Tempo do Natal (2/jan até o sábado após a
    Epifania); do Tempo Pascal; do Tempo Comum.

### 6.1 Mapeamento no sistema (`ordemDestaque`)

Valores usados pelo sistema (`PRIORIDADES_LITURGICAS` em `sistema/constants/liturgia.ts` e
`GRAU_PRIORIDADE` do dataset `dias-liturgicos.csv`):

| `ordemDestaque` | Celebração | Tabela oficial |
|---|---|---|
| 100 | Tríduo Pascal | n.1 |
| 90 | Natal, Epifania, Ascensão, Pentecostes | n.2 |
| 85 | Domingos do Advento/Quaresma/Páscoa | n.2 |
| 80 | Cinzas, Semana Santa, Oitava da Páscoa | n.2 |
| 70 | Solenidades (gerais e próprias) e Finados | n.3-4 |
| 65 | Festas do Senhor (Calendário geral: Apresentação, Transfiguração, Santa Cruz, Latrão, Sagrada Família, Batismo) | n.5 |
| 60 | Domingos do Tempo Comum e do Natal | n.6 |
| 45 | Festas (BVM, Santos, apóstolos; próprias) | n.7-8 |
| 40 | Memórias obrigatórias | n.10-11 |
| 20 | Férias privilegiadas (17-24/12, oitava do Natal, férias da Quaresma) | n.9 |
| 10 | Férias comuns | n.13 |
| 8 | Memórias facultativas | n.12 |
| 5 | Vigília (formulário secundário) | exceção do sistema (§9) |

> **Duas fontes de prioridade (manter em sincronia):** ao criar/alterar uma faixa, atualize
> **as duas** — `PRIORIDADES_LITURGICAS` (`sistema/constants/liturgia.ts`, usada no admin/exibição)
> **e** `GRAU_PRIORIDADE` do gerador (`sistema/scripts/gerar-dados-dias-liturgicos.ts`, que grava
> `ordemDestaque` no dataset) — e regenere o dataset + `db:sync`. Os dias **móveis**
> definem a `ordem` direto no gerador (ex.: `movel({ ..., ordem })`).

### 6.2 Desvios intencionais/observados do sistema

- **n.2 em três faixas (90/85/80)**: a tabela trata o n.2 como um único grau. Separar
  ajuda a ordenar a exibição quando dois dias do n.2 coincidem (raro).
- **Memória facultativa (8) abaixo da féria (10)** — *desvio intencional*: pela tabela
  (n.12) a memória facultativa está **acima** das férias comuns (n.13); no sistema ela fica
  **abaixo** por **decisão de exibição**. Numa féria com memória facultativa, a **féria é o
  título** do dia e o 1º item da lista do calendário; a memória aparece em seguida. Os dias
  continuam cadastrados normalmente.
- **Memórias obrigatórias (40) acima das férias privilegiadas (20)**: pela tabela, as
  férias do n.9 (17-24/12, oitava do Natal, férias da Quaresma) precedem as memórias (n.10).
  No sistema a memória obrigatória ainda titula esses dias. As facultativas já caem abaixo
  (item anterior). **Rever se necessário.**
- **Vigília (5)**: exceção do próprio sistema (formulário secundário de Vigília/Noite);
  aparece na data, mas não vira título do dia anterior — ver §9.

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

## 8. Antífonas (entrada e comunhão) — regras de variação

As antífonas da Missa **não** seguem uma lógica única de variação: o rodízio
dominical **A/B/C** só vale para domingos e grandes solenidades; nos **dias de semana**
o texto é **estático**, buscado por **semana** (ou por **data fixa** no Advento). Isso
define **como o sistema deve vincular** as antífonas e os cantos que usam a letra da
antífona (vínculo por dia/semana, ver `estado-atual/PLANO-PT-conteudo-por-dia.md` §10).

### 8.1 Domingos e grandes solenidades (ciclos A, B e C)
- O rodízio **A/B/C existe só** para **domingos** e **grandes solenidades**.
- **Antífonas de entrada**: **sempre fixas** — não mudam com o ano litúrgico. O tom
  espiritual do domingo é o mesmo nos três ciclos.
- **Antífonas de comunhão**: podem variar em **A/B/C** nos **tempos fortes (Advento e
  Quaresma)**, para que o texto da comunhão espelhe o **Evangelho** (Mateus, Marcos ou
  Lucas) proclamado. No **Tempo Comum** permanecem **fixas**.

### 8.2 Dias de semana (férias)
- A variação dos Evangelhos dominicais (A/B/C) **não tem nenhuma influência** sobre os
  dias de semana. No nível da semana, as antífonas são **100% fixas ano após ano**.
- **Tempo Comum, Natal e Páscoa**: **não** há textos próprios para cada dia de semana.
  Vale a **regra da extensão**: a missa ferial **repete as mesmas antífonas do domingo
  anterior**.
- **Quaresma**: cada dia (segunda a sábado) possui formulário **próprio e exclusivo**,
  mas **estático**. A antífona, p. ex., da terça-feira da 3ª semana da Quaresma é
  rigorosamente a mesma em qualquer ano, **sem** impacto de ciclo dominical nem de anos
  **pares/ímpares**. Os anos **par/ímpar** (ciclo ferial **I/II**) alteram **apenas a 1ª
  leitura e o salmo** das férias — **nunca** as **antífonas** nem o **Evangelho** diário.
- **Advento (1ª parte — início até 16/12)**: organização **por semana litúrgica**;
  textos fixos buscados por **dia da semana** (ex.: segunda-feira da 1ª Semana do
  Advento, terça-feira da 2ª Semana do Advento).

### 8.3 Advento (2ª parte — 17 a 24/12): organização por data fixa
- De **17 a 24 de dezembro** (a "reta final"), o Missal Romano **interrompe a contagem
  das semanas** e passa a organizar as missas **estritamente pelo dia do mês**. Busca-se
  o título "**Dia 17 de dezembro**", "**Dia 18 de dezembro**", …, **independentemente de
  qual dia da semana** caia no calendário civil.
- É nesta seção por **data fixa** que se encontram as célebres **Antífonas do Ó** na
  **aclamação ao Evangelho**, além de antífonas de **entrada** e de **comunhão** próprias
  de cada um desses dias da contagem regressiva para o Natal.
- São **férias privilegiadas** (`ordemDestaque` 20 — ver §6). O **24/12** tem a **féria do
  dia** + a **Missa da Vigília** (formulário secundário, 5) + a **Missa da Noite** (60) —
  ver §9.

> **No sistema:** de **17 a 24/12** (exceto o **Domingo**) **não** se gera a féria semanal
> ("X-feira da Nª Semana do Advento"); o dia é o registro fixo **`adv-d17..d24`**
> ("Féria do Advento (N de dezembro)"). O **4º Domingo do Advento** (que pode cair de
> 18 a 24/12) é mantido como Domingo (semana 4) e, nele, o formulário "Dia N de dezembro"
> **não** se aplica. Motivo: no trecho por data, o vínculo de antífonas/cantos é pela
> **data fixa** (o dia do mês cai em dias da semana diferentes a cada ano) — ver
> `estado-atual/PLANO-PT-conteudo-por-dia.md` §10.

---

## 9. Missas próprias dentro da mesma celebração (Vigília / Noite / Dia)

Em várias celebrações, a liturgia da **véspera** tem leituras, orações e antífonas
**completamente diferentes** da missa celebrada no dia seguinte. Para permitir
vincular antífonas e cantos ao **formulário correto**, o sistema cadastra **um
`DiasLiturgicos` por formulário**. Apenas os formulários próprios de **Vigília/Noite**
ganham sufixo entre parênteses no **nome** (`(Missa da Vigília)`, `(Missa da Noite)`,
`(Missa da Aurora)`); a **Missa do Dia mantém o nome original** da celebração, **sem**
sufixo. Ancoragem por `dataFixa` (fixas) ou resolvida pelo motor (móveis).

### 9.1 Regra geral
1. **Até o meio da tarde da véspera**: reza-se a liturgia comum daquele dia (féria).
2. **Do fim da tarde da véspera**: usa-se o formulário da **Missa da Vigília/Noite**
   (próprio e fixo ano após ano).
3. **No dia seguinte**: usa-se o formulário da **Missa do Dia** (outras antífonas).
O sistema **não** distingue horário; por isso, na **mesma data civil** podem coexistir
o dia comum (féria/domingo) e a Missa da Vigília/Noite — ambos aparecem na data e a
prioridade (`ordemDestaque`) decide o título. A seleção explícita de qual celebração
exibir/planejar será feita por um seletor (etapa futura).

### 9.2 Celebrações com formulários distintos
| Celebração | Formulários | Ancoragem (slug) |
|---|---|---|
| Páscoa | **Sem duplicata**: a Vigília Pascal é a única missa do Sábado Santo (`quar-s6-sab`, "Sábado Santo — Vigília Pascal"); o Domingo é `pascoa` | — |
| Pentecostes | Missa da Vigília (sábado) + Missa do Dia (domingo) | `pentecostes-vigilia` (Pentecostes−1) / `pentecostes` |
| Epifania | Missa da Vigília (véspera) + Missa do Dia | `epifania-vigilia` (Epifania−1) / `epifania` |
| Natividade de São João Batista (24/06) | Vigília + Dia | ambos em **24/06** (`...-vigilia` / base) |
| Santos Pedro e Paulo (29/06) | Vigília + Dia | ambos na **data da solenidade** (transferem juntos ao domingo) |
| Assunção (15/08) | Vigília + Dia | ambos na **data da solenidade** (transferem juntos) |
| Todos os Santos (01/11) | Vigília + Dia | ambos na **data da solenidade** (transferem juntos) |
| Natal | **4 formulários**: Vigília (tarde de 24/12), Noite (24→25), Aurora (amanhecer de 25/12) e Dia (25/12) | `natal-vigilia`/`natal-noite` (12-24) · `natal-aurora`/`natal-do-senhor` (12-25) |

> **Natal — como fica no sistema:**
> - **24/12**: `adv-d24` = **Féria do Advento** (20; "Missa do dia" — Evangelho
>   **Lc 1,67-79**) + `natal-noite` = **Missa da Noite** (60, **título do dia** —
>   Evangelho **Lc 2,1-14**) + `natal-vigilia` = **Missa da Vigília** (5, formulário
>   secundário — Evangelho **Mt 1**).
> - **25/12**: `natal-do-senhor` = **Missa do Dia** (70, **título** — Evangelho **Jo 1**)
>   + `natal-aurora` = **Missa da Aurora** (60 — Evangelho **Lc 2,15-20**).
>
> A **Vigília** fica com prioridade baixa (5) porque o Pocket Terço/CNBB exibe a **Missa da
> Noite** como a celebração do dia 24; a Vigília é um formulário próprio adicional.
>
> **Atenção (fonte Pocket Terço/CNBB):** em 24/12 o site exibe apenas **"Dia"** (a féria)
> e **"Noite"**; **não** exibe a **Vigília** nem a **Aurora**. Essas duas são formulários
> próprios do Missal e precisam ser conferidos em outra fonte ao coletar conteúdo — ver
> `regras/09-verificacao-cnbb-pocketterco.md` e §12 do plano de conteúdo.

### 9.3 Ancoragem e exibição
- **Vigílias de data fixa** (São João Batista, SP&Paulo, Assunção, Todos os Santos):
  ficam na **mesma data da celebração** (compartilham a `dataFixa` da Missa do Dia) e
  **transferem em grupo** para o domingo, quando for o caso. Usam `ordemDestaque` 60
  (abaixo da Missa do Dia, 70), então a **Missa do Dia é o título** e a Vigília aparece
  como formulário alternativo **no mesmo dia**. O motor move junto os dias cujo slug
  termina em `-vigilia` (`calcularTransferenciasSolenidades`).
- **Vigílias móveis** (Pentecostes, Epifania): resolvidas pelo motor
  (`SLUGS_MOVEIS` + `mapSlugsPorData`) e permanecem na **véspera** (sábado), como
  vigílias reais. Usam `ordemDestaque` **5** (abaixo da féria, 10) para **não virarem
  título** do dia anterior — a Missa do Dia é a celebração. O valor 5 está em
  `PRIORIDADES_LITURGICAS` como "Vigília (formulário secundário)" (`sistema/constants/liturgia.ts`),
  para aparecer corretamente na lista/select do admin.
- **Páscoa**: **não** há duplicata. O Sábado Santo tem **uma só missa** — a Vigília
  Pascal — já representada pelo registro estrutural `quar-s6-sab` ("Sábado Santo —
  Vigília Pascal"). O Domingo de Páscoa é o registro `pascoa`, sem sufixo.
- **Natal** (caso específico): a **Missa da Noite** fica em **24/12** (`natal-noite`,
  título do dia por ser o formulário do Natal celebrado à noite) e a **Missa do Dia** em
  **25/12**.
- **Caso Epifania em 02/01**: a véspera é 01/01 (Santa Maria, Mãe de Deus); a vigília
  **não** se aplica e não é mapeada naquele ano.

> Implementação: `sistema/scripts/gerar-dados-dias-liturgicos.ts` (seções `1b` e `2`),
> `sistema/constants/liturgia.ts` (`SLUGS_MOVEIS`), `sistema/server/utils/liturgical-calendar.ts`
> (`mapSlugsPorData` + transferência em grupo) e `sistema/prisma/upsert-dias-referencia.ts`.
> Sincronização: `npm run db:sync`.

---

## Referências

- Normas Universais sobre o Ano Litúrgico e o Calendário (Santa Sé).
- Diretório da CNBB e atualizações do Calendário Romano Geral (Brasil).
- Implementação no sistema: `sistema/server/utils/liturgical-calendar.ts` e
  `regras/02-calendario-liturgico-motor.md`.
