# Calendário Litúrgico do Brasil — Diretório e Regras

> **Fonte de verdade das regras** de datas, tempos, graus, precedência e transferências
> do Ano Litúrgico (Rito Romano no Brasil). Qualquer alteração de regra de
> calendário/liturgia no código deve estar **em conformidade** com este documento (e ser
> documentada também em `calendario-liturgico.md`, que descreve a implementação no motor).
>
> A **lista canônica dos dias** (fixos + móveis + estruturais, com `slug`/`grau`/`cor`/
> `tempo`/`regra`) fica em `docs/liturgia/` — ver seção 5. Em caso de divergência entre
> este documento e o dataset, **prevalece o dataset** (`docs/liturgia/dias-liturgicos.csv`).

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

> Implementado em `server/utils/regras-cantos-dia.ts` (consumido por `/api/dia/cantos`),
> usando o campo `DiasLiturgicos.grau` + `tempo`/`semana` do motor.

---

## 4.1. Padrão de nomes e fonte da lista de dias

Após a normalização (`docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md`):

- O **`nome`** do dia é o **nome próprio da celebração** (ex.: "Transfiguração do Senhor",
  "São Domingos de Gusmão, presbítero"), **sem** sufixo de grau.
- O **`grau`** é um **campo separado** (`Solenidade` | `Festa` | `Memória` |
  `Memória facultativa`; nulo em férias/estruturais), usado pela regra de Glória/Creio.
- Cada celebração é **um registro** (as celebrações do mesmo dia são separadas, como nos
  `.ics`), identificado por um **`slug` estável**.

A lista completa e canônica dos dias está em **`docs/liturgia/dias-liturgicos.csv`**
(gerado de `dias-fixos.csv` + `dias-moveis.csv` + regras estruturais), e no módulo
`prisma/referencia-dias-liturgicos.ts` — **gerado** do CSV e consumido por
`npm run db:sync` (upsert **por slug**, não-destrutivo, preservando vínculos de cantos).


---

## 5. Calendário de Solenidades, Festas e Memórias

A **lista canônica e completa** das celebrações (fixas e móveis, com `slug`, `grau`,
`sigla`, `cor`, `tempo` e `regra`) fica em `docs/liturgia/`:

- `docs/liturgia/dias-liturgicos.csv` — dataset canônico (fixos + móveis + estruturais).
- `docs/liturgia/dias-fixos.csv` — 234 celebrações de data fixa.
- `docs/liturgia/dias-moveis.csv` — celebrações móveis com a regra/fórmula.
- `docs/liturgia/calendario-liturgico-geral.md` — visão consolidada e divergências.

As **datas móveis** seguem as fórmulas da seção 2; as **regras de transferência**, a
seção 3. Em caso de divergência, prevalece o dataset canônico (`dias-liturgicos.csv`).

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
