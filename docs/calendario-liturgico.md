# Calendário Litúrgico — Motor de Cálculo

Esta documentação descreve o **motor litúrgico** do sistema: como o calendário é
calculado, como cada data civil é mapeada para um dia litúrgico e como a tabela
`Calendario` é populada.

**Arquivos envolvidos:**
- `server/utils/liturgical-calendar.ts` — **motor único** (cálculo + identificadores + gerador).
- `constants/liturgia.ts` — slugs de tempos, momentos, prioridades, graus, cores litúrgicas, `IDENTIFICADORES_MOVEIS`.
- `prisma/seed.ts` — cria semanas, dias litúrgicos e atribui identificadores.
- `docs/calendario-liturgico-brasil.md` — **diretório de regras de referência (CNBB)**:
  toda alteração de regra de calendário/liturgia deve estar em conformidade com ele.

> O motor foi consolidado em **um único arquivo** (`liturgical-calendar.ts`). A versão
> `liturgical-calendar-v2.ts` foi absorvida e removida. Regras litúrgicas **não**
> devem ser duplicadas em rotas/páginas.

---

## Conceitos

### Tempos litúrgicos (slugs)
O motor usa **5 tempos**: `advento | natal | tempo_comum | quaresma | pascal`.
A constante de UI (`constants/liturgia.ts`) e o CSS adicionam `semana_santa` (o
motor trata a Semana Santa como `quaresma`, semana 6). O seed cria os dias da Semana
Santa sob a 6ª semana da Quaresma.

### Semanas litúrgicas
Cada tempo tem suas semanas (cadastradas no seed):
- Advento: 1–4
- Natal: 2 faixas — **antes da Epifania** e **depois da Epifania** (a antiga
  estrutura "1ª/2ª Semana do Natal" foi substituída; a Oitava é resolvida por
  `dataFixa` 12-26..12-31, não por semana)
- Quaresma: Cinzas + 1–5 + Semana Santa (6)
- Páscoa: Oitava + 1–8 (a 1ª semana **não tem domingo**: o Domingo de Páscoa é
  solenidade própria avulsa com identificador `PASCOA`; 7ª/8ª também não têm,
  resolvidas por Ascensão/Pentecostes)
- Tempo Comum: 1–34 (1ª parte antes da Quaresma; 2ª parte calculada **regressivamente** após Pentecostes)

### Prioridade litúrgica (`ordemDestaque`)
Valores em `constants/liturgia.ts` (`PRIORIDADES_LITURGICAS`). Usado para:
- Destaques da home (`/api/destaques/proximos`: `ordemDestaque >= 40` — Memória em
  diante; domingos comuns sem festa/solenidade própria não entram).
- Marcação de festas no calendário mensal (`mes.get`: `>= 45`).
- Ordenação da tela do dia (maior prioridade primeiro).
- Regras de transferência/coincidência (maior vence).

---

## Motor único (`server/utils/liturgical-calendar.ts`)

### Datas móveis (função `calcularDatasLiturgicas(ano)`)
Retorna as datas do ano em `Date` (UTC, hora 12:00):

| Campo | Regra |
|---|---|
| `inicioAdvento` | Domingo mais próximo de 30/nov (antes) |
| `natal` | 25/dez |
| `sagradaFamilia` | Domingo dentro da oitava de Natal (ou 30/dez se Natal for domingo) |
| `maeDeDeus` | 1º/jan do ano seguinte |
| `epifania` | Domingo entre 2 e 8/jan (regra brasileira) |
| `batismoSenhor` | Domingo pós-Epifania; se Epifania ≥ 7/jan, segunda-feira seguinte |
| `quartaCinzas` | Páscoa − 46 |
| `pascoa` | Computus Gregoriano (`calcularPascoa`) |
| `ascensao` | Páscoa + 42 (Domingo — regra brasileira) |
| `pentecostes` | Páscoa + 49 |
| `santissimaTrindade` | Pentecostes + 7 |
| `corpusChristi` | Pentecostes + 11 (Quinta) |
| `sagradoCoracao` | Corpus Christi + 8 (Sexta) |
| `imaculadoCoracaoMaria` | Sagrado Coração + 1 (Sábado) |
| `cristoRei` | Último domingo antes do Advento (domingo anterior a `inicioAdvento`) |

### Determinação do tempo (`determinarTempo`)
1. Natal: `d >= 25/dez` **ou** (desde o Natal do ano anterior até o Batismo do Senhor).
2. Quaresma: de Quarta de Cinzas até Sábado Santo.
3. Pascal: de Páscoa a Pentecostes.
4. Advento: do início do Advento até 24/dez.
5. Senão: Tempo Comum.

### Número da semana (`calcularSemanaEEspecial`)
- **Advento**: semana = `floor(diff desde inicioAdvento / 7) + 1`, máximo 4.
- **Natal**: classificado por faixa usando Epifania/Batismo:
  - Oitava (26–31/12), Natal (25/12), Mãe de Deus (01/01), Epifania e Batismo →
    **sem semana** (resolvidos por `dataFixa`/`identificador` no gerador).
  - `02/jan ≤ d < Epifania` → faixa "antes da Epifania" (`semanaNumero: 1`).
  - `Epifania < d < Batismo` → faixa "depois da Epifania" (`semanaNumero: 2`).
  - Anos sem uma das faixas (Epifania em 02/01; Batismo na 2ª-feira após Epifania
    em 07–08/01) simplesmente não usam o registro.
- **Quaresma**: Cinzas (diff 0) e dias pós-Cinzas (diff 1–3) **sem semana** (são
  resolvidos por identificador/avulso); semanas 1–5; semana 6 = Semana Santa.
- **Pascal**: semana 1–8 (Páscoa, Ascensão e Pentecostes são resolvidos por identificador).
- **Tempo Comum**: `calcularSemanaTempoComum` (regra regressiva).

### Semana do Tempo Comum (`calcularSemanaTempoComum`)
A semana vai de **domingo a sábado: o domingo inicia a semana** (`weekSunday = d - dow(d)`),
então todos os dias após o domingo continuam na mesma semana.
- **1ª parte**: de `dia após o Batismo do Senhor` até a Terça de Carnaval. Se o domingo
  da semana cair antes do início do TC, é a 1ª semana (parcial, sem domingo). Senão,
  `firstSunday` = 1º domingo `>=` ao início (o "2º Domingo") e
  `semana = 2 + floor((weekSunday - firstSunday)/7)`.
- **2ª parte**: após Pentecostes, calculada **regressivamente a partir de Cristo Rei,
  que é sempre a 34ª semana**. Para cada data, semana = 34 − (nº de domingos entre o
  domingo da semana e Cristo Rei). Isso corrige o desvio do antigo v1 (que podia
  terminar o ano na 33ª semana, ex.: 2026).

### Identificadores de datas móveis (`mapIdentificadoresPorData(ano)`)
Mapeia a data real de cada identificador. A lista completa fica em
`constants/liturgia.ts` (`IDENTIFICADORES_MOVEIS`):

| Identificador | Data no ano |
|---|---|
| `DOMINGO_RAMOS` | Páscoa − 7 |
| `QUARTA_CINZAS` | Páscoa − 46 |
| `PASCOA` | Páscoa (computus) |
| `ASCENSAO` | Páscoa + 42 (domingo, Brasil) |
| `PENTECOSTES` | Páscoa + 49 |
| `SANTISSIMA_TRINDADE` | Pentecostes + 7 |
| `CORPUS_CHRISTI` | Pentecostes + 11 |
| `SAGRADO_CORACAO` | Pentecostes + 19 (Corpus + 8) |
| `IMACULADO_CORACAO_MARIA` | Pentecostes + 20 |
| `MAE_DA_IGREJA` | Pentecostes + 1 (2ª feira) |
| `JESUS_SUMO_SACERDOTE` | Pentecostes + 4 (5ª feira) |
| `MAE_DE_DEUS` | 1º/jan |
| `EPIFANIA` | Domingo entre 2 e 8/jan |
| `BATISMO_DO_SENHOR` | Domingo pós-Epifania (ou 2ª feira se Epifania ≥ 7/jan) |
| `SAGRADA_FAMILIA` | Domingo da oitava de Natal (ou 30/dez) |
| `CRISTO_REI` | `cristoRei` (antes do Advento) |
| `SAO_PEDRO_E_SAO_PAULO` | Domingo mais próximo de 29/jun (transferência BR) |
| `ASSUNCAO` | Domingo mais próximo de 15/ago (transferência BR) |
| `TODOS_OS_SANTOS` | Domingo mais próximo de 1/nov (transferência BR) |

> `DOMINGO_PALAVRA_DE_DEUS` (3º domingo do TC) é **reservado** no mapa, mas **não**
> tem dia próprio no seed — é tema do 3º domingo do Tempo Comum, então o gerador
> resolve essa data normalmente pela semana.

### Consulta principal (`obterQueryDiaLiturgico(dataStr)`)
Retorna `{ tempo, semanaNumero?, diaSemana, identificador?, dataFixaMM_DD }`.
Usado pelas rotas para o lookup na tabela `DiasLiturgicos`/`Calendario`.

### Gerador compartilhado (`gerarCalendarioAno(ano)`)
Persiste o ano na tabela `Calendario` (lazy). **Único gerador do sistema** — antes
estava duplicado nas rotas. Retorna o nº de vínculos criados.

---

## Como o mapeamento data → dia litúrgico funciona

O gerador associa `DiasLiturgicos` a cada data nesta ordem:

1. **Datas fixas**: `findMany({ where: { dataFixa: MM-DD } })` — pode retornar várias
   (exceto as transferidas por precedência — ver abaixo).
2. **Datas móveis**: `findMany({ where: { identificador: q.identificador } })`.
3. **Solenidades transferidas** que chegam na data (ver "Precedência/transferência").
4. **Dia regular da semana** (sempre que `q.semanaNumero` estiver definido):
   `findFirst({ semana: { numero: q.semanaNumero, tempo: q.tempo }, diaSemana })`.
5. **Dia avulso** (quando não há semana): `findFirst({ semanaId: null, diaSemana, tempo: q.tempo })`.

Cada associação é gravada com `upsert` em `Calendario` (`data_diaLiturgicoId`), com
IDs deduplicados.

> **Regra importante (domingos/férias sempre gerados):** as etapas 4 e 5 são
> **sempre** executadas, mesmo quando há um dia especial (1–3) na mesma data. Assim
> o domingo/féria **nunca fica órfão** — por exemplo, se um dia especial cadastrado
> for editado para outra data (formulário de edição de dia do ano gerado), removido
> ou transferido, a data continua com o dia litúrgico comum. Além disso, a tela do
> dia mostra os cantos associados a **todos** os dias da data (dia + semana +
> genéricos), e a prioridade (`ordemDestaque`) decide qual aparece como título
> (ver `diaPrioritario` em `pages/dia/[data].vue`).

---

## Regras litúrgicas brasileiras implementadas

- Epifania: domingo entre 2 e 8/jan (não é fixa em 6/jan).
- Batismo do Senhor: domingo pós-Epifania, ou segunda se Epifania ≥ 7/jan.
- Ascensão: celebrada no domingo (Páscoa + 42) — não na quinta (Páscoa + 39).
- Corpus Christi: quinta-feira após a Trindade.
- Transferências para o domingo: Santos Pedro e Paulo (29/jun), Assunção (15/ago),
  Todos os Santos (1/nov) — **domingo mais próximo** no Brasil (anterior se a data
  cair de 2ª a 4ª-feira; seguinte se cair de 5ª a sábado; se já for domingo,
  permanece). Ex.: 29/06/2026 (2ª-feira) → 28/06/2026. O dia fixo vira féria.
- Mãe da Igreja: segunda-feira pós-Pentecostes (`MAE_DA_IGREJA`).
- Jesus Cristo, Sumo e Eterno Sacerdote: quinta-feira pós-Pentecostes (`JESUS_SUMO_SACERDOTE`).
- Sagrada Família: domingo da oitava de Natal (ou 30/dez).
- Oitava do Natal (26–31/12): dias "Xº Dia na Oitava do Natal" por `dataFixa`
  (25/12 = 1º Dia). As festas da oitava (26–28/12) são cadastradas via admin como
  dias fixos e têm precedência (maior `ordemDestaque`).
- Tempo do Natal antes/depois da Epifania: faixas "X-feira do Tempo do Natal
  antes/depois da Epifania" (ver "Número da semana").
- Cristo Rei: último domingo do Tempo Comum — sempre a 34ª semana.
- Domingo da Palavra de Deus: 3º domingo do Tempo Comum (tema; sem dia próprio).
- **Precedência/transferência de solenidades fixas sobre domingos fortes**
  (implementado): domingos de Advento/Quaresma/Páscoa têm precedência sobre
  solenidades fixas (`ordemDestaque >= 70`), que transferem:
  - Regra geral: para o **primeiro dia livre seguinte** (em geral a 2ª-feira). Se
    a 2ª-feira já estiver ocupada por outra solenidade (fixa, transferida ou
    domingo forte), avança-se para o próximo dia livre.
  - São José (19/03): se cair em Domingo de Ramos ou na Semana Santa → sábado
    anterior ao Domingo de Ramos; senão, em domingo forte → primeiro dia livre.
  - Anunciação (25/03): se cair em Domingo de Ramos, Semana Santa ou Oitava da
    Páscoa → 2ª-feira após o 2º Domingo da Páscoa; senão, em domingo forte →
    primeiro dia livre.
  - Exceções que **assumem** o domingo (não transferem): Natal (25/12) e Imaculada
    Conceição (08/12).
  - Ex.: São José 19/03/2028 → 20/03/2028; Anunciação 25/03/2029 (Domingo de
    Ramos) → 09/04/2029. Lógica em `calcularDestinoSolenidade` +
    `calcularTransferenciasSolenidades` (resolução de conflito do dia livre);
    aplicada em `gerarCalendarioAno`.
  - Nota: o caso 2023 (São José antecipado para 18/03) foi decreto pontual do
    Vaticano — não é regra geral e não está codificado (ver `calendario-liturgico-brasil.md`).

> Mudanças de regra litúrgica devem ser feitas **apenas** em `liturgical-calendar.ts`
> e no `seed.ts`, documentando aqui. Teste vários anos (2024–2030) e **resete o ano**
> no admin após mudar o algoritmo.

---

## Fluxo de regeneração do calendário

1. Usuário acessa uma data/ano ainda não populado.
2. Rota verifica `prisma.calendario.count({ where: { ano } }) === 0`.
3. Se vazio, chama `gerarCalendarioAno(ano)` (compartilhado, único).
4. Admin pode resetar o ano em `/admin/calendario` → `POST /api/admin/calendario/reset`
   (body `{ ano }`), apagando os registros daquele ano para regeneração na próxima consulta.
