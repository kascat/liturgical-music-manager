# Plano: Regra automática de Glória e Creio na lista do dia

**Status:** ✅ concluído (Fases 1 e 2 implementadas; Fase 3 é plano separado).
**Área:** schema Prisma (`DiasLiturgicos.grau`), `server/api/dia/cantos.get.ts`, helper
dedicado, admin de dias, `docs/api/publicas.md`.
**Relacionado:** `docs/calendario-liturgico-brasil.md` (graus/prioridades),
`cantos-associacao-normalizada.md`, `calendario-cores-e-performance.md` (cor litúrgica),
`dia-coluna-lateral-calendario-liturgia.md` (Liturgia do dia).

---

## 1. Objetivo

Hoje o **Glória** e o **Creio** são controlados manualmente no cadastro do canto:

- O **Glória** é marcado como **"Genérico para os tempos"** em todos os tempos, exceto
  **Advento** e **Quaresma** (desmarcados), o que faz o canto aparecer na lista de
  **qualquer dia** desses tempos.
- Isso é impreciso: o Glória **só é cantado em domingos, festas e solenidades**, não em
  férias/memórias/dias comuns.

O objetivo é **aplicar a regra no código** que busca os cantos do dia, para que o Glória e o
Creio apareçam (ou não) automaticamente conforme o dia identificado, sem precisar marcar
cada domingo/festa/solenidade no cadastro do canto.

## 2. Regra de negócio

Após identificar o dia da data consultada:

| Momento | Quando aparece |
|---|---|
| **Glória** | **Domingos**, **Festas** e **Solenidades** (e não em férias, memórias, memória facultativa, dias comuns) |
| **Creio** | **Domingos** e **Solenidades** (não em festas, memórias, dias comuns) |

### Regra litúrgica (fonte: GIRM — Missal Romano)

- **Glória** (GIRM §53): cantado/recitado **aos domingos fora do Advento e da Quaresma**,
  nas **solenidades**, nas **festas** e em celebrações de caráter mais solene.
- **Creio** (GIRM §67): cantado/recitado **aos domingos** e nas **solenidades**; pode ser
  dito também em celebrações de caráter mais solene.

Consequências no Advento/Quaresma:

- **Solenidades e festas** que caem nesses tempos **mantêm o Glória** — ex.: Imaculada
  Conceição (08/12), Nossa Senhora de Guadalupe (12/12, **Festa** em Advento), São José
  (19/03), Anunciação (25/03).
- **Domingos e férias** do Advento/Quaresma **não têm Glória** (Semana Santa inclusive).
- O **Creio** continua nos **domingos** de qualquer tempo e nas **solenidades**.

Casos especiais (a confirmar):

- **Quinta-feira Santa — Missa da Ceia do Senhor**: tem **Glória**; Sexta e Sábado Santo
  **não**; Vigília/Easter tem.
- **Oitava da Páscoa** (os 8 dias, inclusive os dias de semana) é celebrada como
  solenidade do Senhor → **Glória** em todos.
- **Oitava do Natal** (dias 29–31/12, sem grau): Glória **sim** (confirmar Creio).

### Duas camadas (importante)

A solução tem **duas camadas**:

1. **`genericoTempos` (cadastro do canto)** = *gate de candidatura*: o canto só entra na
   consulta do dia se o tempo efetivo da data estiver marcado. **Decisão:** o usuário vai
   **marcar Glória e Creio como genéricos em TODOS os tempos** (inclusive Advento/Quaresma),
   para que exista o "match" em qualquer dia — inclusive nas festas/solenidades desses
   tempos.
2. **Regra do dia (código)** = *gate litúrgico*: mesmo sendo candidato, o canto só é
   adicionado ao grupo do momento se o dia permitir. Como o Glória passa a estar no pool de
   Advento/Quaresma, o **`tempo` passa a ser essencial** no helper (não é mais só reforço).

> Observação: "nem carregar" literalmente não é possível sem filtrar o JSON de `momentos`
> na query; o filtro acontece **em memória**, antes de montar os grupos — o efeito prático é
> o mesmo (o canto não aparece na lista do dia).

### Exceção (vínculo explícito)

Se um canto de Glória/Creio tiver um **dia litúrgico vinculado** (`CantoDia`), ele é
**específico daquele dia** e **sempre aparece** — mesmo que a regra geral não permita
(ex.: um Glória próprio de um dia de férias). A regra só filtra os cantos que chegariam
por associação **genérica** (e, a decidir, por **semana**).

## 3. Como identificar o dia (dados disponíveis na rota)

Em `/api/dia/cantos`, `diasRaw` traz por dia `diaSemana`, `ordemDestaque` e `nome`. O motor
(`obterQueryDiaLiturgico`) fornece o **`tempo` efetivo**, `semanaNumero` e `identificador`
da data — mais confiáveis que os campos do registro do dia (vários dias estruturais têm
`tempo`/`ordemDestaque` nulos/baixos).

**Atenção: só `ordemDestaque` não basta.** A prioridade agrupa dias de naturezas
diferentes (rótulos em `constants/liturgia.ts`):

| Prioridade | Rótulo | Tem Glória? |
|---|---|---|
| 45 / 50 | Festa / Festas do Senhor | **Sim** |
| 70 / 90 / 100 | Solenidade / Natal-Epifania... / Tríduo | **Sim** |
| 60 | Domingos do Tempo Comum/Natal | Só por serem domingo |
| 80 | Cinzas, Semana Santa, **Oitava da Páscoa** | **Não** em Cinzas/Semana Santa; **Sim** na Oitava |
| 85 | Domingos do **Advento/Quaresma/Páscoa** | **Não** no Advento/Quaresma; **Sim** na Páscoa |
| 40 / 30 / 20 / 10 | Memória / fac. / férias | Não |

Ou seja: `ordemDestaque >= 70` trataria Cinzas/Semana Santa (80) como "solenidade", e
`>= 45` trataria esses mesmos dias como "festa". O desempate é:

- **`grau`** (Festa/Solenidade) — o sinal confiável. **Decisão: criar a coluna `grau`** em
  `DiasLiturgicos` (não derivar do sufixo do `nome`, que é frágil). A referência já possui
  `grau`; o upsert passa a persistí-lo e um **script** infere o grau pelo sufixo do nome
  para os dias fora da referência (o restante é editado na mão no admin).
- **`tempo`** — separa Cinzas/Semana Santa (quaresma) da Oitava da Páscoa (pascal); separa
  os domingos do Advento/Quaresma (advento/quaresma) dos da Páscoa (pascal).
- **`semanaNumero`** — identifica a **Oitava da Páscoa** (`pascal` + semana 1).
- **`identificador`/`dataFixa`** — casos pontuais (ex.: Tríduo, Oitavas do Natal).

Derivações:

- `isDomingo` = `diaSemana === 0`.
- `isFesta` = grau `Festa` (inclui "Festas do Senhor").
- `isSolenidade` = grau `Solenidade`.
- `oitavaPascal` = `tempo === 'pascal' && semanaNumero === 1`.

Como a data pode ter **vários dias** associados (ex.: domingo comum + festa), avaliar a
**melhor condição entre os dias da data** (existe algum que permite o momento → permite).

## 4. Implementação proposta

**Helper dedicado (regra pura, testável):** criar `server/utils/regras-cantos-dia.ts` (ou
acrescentar em `constants/liturgia.ts`) com algo como:

```ts
type Grau = 'Solenidade' | 'Festa' | 'Memória' | 'Memória facultativa'

interface ContextoDia {
  diaSemana?: number | null
  grau?: Grau | null          // derivado do sufixo de `nome` ou de coluna `grau`
  tempo?: string | null       // tempo efetivo (motor)
  semanaNumero?: number | null
}

export function permiteMomentoNoDia(momento: string, dia: ContextoDia): boolean {
  const domingo = dia.diaSemana === 0
  const solenidade = dia.grau === 'Solenidade'
  const festa = dia.grau === 'Festa'
  const adventoOuQuaresma = dia.tempo === 'advento' || dia.tempo === 'quaresma'
  const oitavaPascal = dia.tempo === 'pascal' && dia.semanaNumero === 1

  if (momento === 'Glória') {
    if (solenidade || festa) return true           // mantém Glória mesmo no Advento/Quaresma
    if (oitavaPascal) return true
    return domingo && !adventoOuQuaresma
  }
  if (momento === 'Creio') {
    return domingo || solenidade
  }
  return true
}
```

1. Em `server/api/dia/cantos.get.ts`, para cada momento, checar a regra contra os dias da
   data com **"qualquer dia que permita → permite"** (ex.: domingo + festa transferida).
2. No `adicionar(canto, prioridade, tag)`, filtrar **por momento**:
   - se o momento for `Glória` e nenhum dia permitir → não adicionar nesse grupo;
   - idem para `Creio`;
   - demais momentos seguem normais.
3. Aplicar o filtro a cantos de origem **genérica** (`2`) **e de semana** (`1`); apenas
   cantos do **dia** (`0`, `CantoDia`) são exceção e sempre passam.
4. Se, após o filtro, um grupo ficar vazio, ele simplesmente não é exibido (comportamento
   atual do front).
5. Testar o helper isoladamente (script leve, como o do motor litúrgico) com casos:
   domingo comum, domingo do Advento/Quaresma, domingo da Páscoa, memória, festa,
   solenidade em Quaresma, Cinzas, Semana Santa (Quinta/Sexta/Sábado), Oitava da Páscoa,
   Oitava do Natal.

## 5. Decisões

### Resolvidas

- **`genericoTempos`**: marcado para **todos os tempos** (Glória e Creio). ✅
- **`tempo` no helper**: **obrigatório** (o Glória passa a estar no pool de Advento/Quaresma).
  ✅
- **Não separar as prioridades conflitantes** (80 e 85). `ordemDestaque` tem função própria
  no sistema (precedência, título do dia, ordenação, futuras cores) e agrupa dias de graus
  diferentes **de propósito**. Separá-las mexeria no gerador/transferências, no título do
  front e nas cores — risco alto para uma regra de exibição. O sinal que falta é o **grau**,
  que é ortogonal à prioridade. ✅
- **`grau` em coluna própria** (`DiasLiturgicos.grau`), **não** por parsing do `nome`
  (frágil). Migration + persistência no upsert + **script** que infere o grau pelo sufixo do
  nome para os dias fora da referência; o restante é editado na mão no admin. ✅
- **`identificador` não deve ser criado só para exibição.** Ele é "slug de data móvel" e
  alimenta o **gerador** (`mapIdentificadoresPorData`), não só a UI. Para a Quinta-feira
  Santa, tratar como **exceção centralizada na função** de classificação. Se o Tríduo passar
  a exigir várias regras de exibição, aí sim formalizar identificadores. ✅
- **Creio em Festas do Senhor**: não pela regra própria; se a festa cair no **domingo**,
  entra pela regra do domingo. Existem Festas do Senhor fora do domingo (Apresentação 02/02,
  Transfiguração 06/08, Exaltação da Santa Cruz 14/09, Jesus Sumo Sacerdote móvel etc.),
  que **não** terão Creio. ✅
- **Filtro por momento** (não por canto): um canto com `Glória` + outro momento continua
  aparecendo nos demais grupos. ✅
- **Vários dias na mesma data**: se **um** permitir, exibe. ✅
- **Cantos de semana (`CantoSemana`)**: entram no filtro (não são vínculo explícito de dia).
  ✅
- **Exceções (dias com Glória sem grau de Festa/Solenidade)** — centralizadas na função:
  - **Oitava da Páscoa**: `tempo === 'pascal' && semanaNumero === 1`.
  - **Quinta-feira Santa — Missa da Ceia do Senhor**: Glória **sim**.
  - **Sábado Santo — Vigília Pascal** (ápice do ano litúrgico): Glória **sim**.
  - **Sexta-feira Santa — Paixão do Senhor**: Glória **não** (nenhuma exceção; já bloqueado).
  - **Oitava do Natal** (29–31/12, sem grau): Glória **sim** (26–28 já são Festas). ✅

### Abertas ❓

- **Onde mora o helper**: junto ao motor (`liturgical-calendar.ts`) ou em
  `server/utils/regras-cantos-dia.ts` importando o motor. Decidir na implementação.

## 5.1 Escopo do campo `grau` e afins

Aproveitar a migration do `grau` para tratar itens do roadmap **relacionados**, em fases:

- **Fase 1 (este plano)**: coluna `grau String?` em `DiasLiturgicos`; upsert persiste o grau
  da referência; **script** de inferência pelo sufixo do nome (relatório dos não
  identificados); select de **grau** no admin de dias (`pages/admin/dias/index.vue`).
  Script adicional **`npm run db:generico-gloria-creio`** marca Glória/Creio como genéricos
  em todos os tempos (gate de candidatura), deixando a regra litúrgica filtrar no dia.
- **Fase 2 (opcional, mesma migration)**: coluna **`cor`** (cor litúrgica) com fallback para
  a cor do tempo — item do roadmap `calendario-cores-e-performance.md`.
- **Fase 3 (plano separado)**: **leituras/antífonas** ("Liturgia do dia") — envolve modelagem
  própria; ver `dia-coluna-lateral-calendario-liturgia.md`. Não misturar com este plano.
  **Anotação para quando for implementar:** alguns dias têm **liturgia/leituras/cantos
  diferentes para a missa do dia, da noite e/ou da aurora** (ex.: Natal, Páscoa,
  Pentecostes). Decidir a modelagem:
  - campos extras (manhã/tarde/noite) no mesmo dia; **ou**
  - tudo no mesmo texto; **ou**
  - **cadastrar o dia litúrgico duas vezes** (missa do dia × missa da noite), cada um com
    suas leituras/antífonas, e vincular cantos especificamente a cada um (ideia preferida,
    mas exige análise de impacto).
  Na tela do dia, os dois dias apareceriam no card da liturgia (os cantos já mostram a tag
  do nome do dia). Quando uma data tiver **mais de um dia litúrgico com a mesma prioridade**,
  exibir um **aviso discreto** abaixo das infos do cabeçalho, orientando a pessoa a escolher
  os cantos conforme a missa celebrada. Decidir depois.

### Ajuda na UI (admin de dias)

Com o novo campo, deixar claro no formulário (via tooltip/ícone/legenda, sem poluir):

- **Prioridade litúrgica** (`ordemDestaque`): define qual dia prevalece quando **dois dias
  caem na mesma data**. Ex.: se um domingo do Tempo Comum e uma solenidade coincidem, a
  solenidade (maior prioridade) é o dia principal.
- **Identificador (datas móveis)**: slug usado pelo **motor** para calcular dias de data
  variável no ano. Ex.: `PASCOA` localiza o Domingo de Páscoa e dele derivam Cinzas, Ramos,
  Ascensão etc.

## 5.2 Onde centralizar a regra

- Helper **puro e testável** com a classificação + as exceções, consumido por
  `/api/dia/cantos`.
- O **`grau`** vem do registro do dia (nova coluna); o **tempo/semana** vêm do motor (mais
  confiáveis que os campos do registro, que podem ser nulos).

## 6. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Glória "sumir" de um dia legítimo | Exceção do vínculo `CantoDia` sempre prevalece; conferir exceções (Oitavas, Tríduo). |
| Grau não preenchido em dias fora da referência | Script de inferência + edição manual no admin; dias sem grau = sem Glória (correto para férias). |
| Duplicidade de regra | Centralizar em helper puro e consumir na rota. |
| Regressão no agrupamento por momento | Testar dias representativos (domingo comum, domingo do Advento, memória, festa, solenidade em Quaresma, Semana Santa, Oitavas). |

## 7. Documentação a atualizar

- `docs/api/publicas.md` (comportamento de `GET /api/dia/cantos`).
- `docs/banco-de-dados.md` (novo campo `DiasLiturgicos.grau`; `cor` na Fase 2).
- `docs/frontend.md` (admin de dias + tela `/dia/[data]`).
- `docs/estado-atual.md` e `docs/plans/roadmap.md` ao concluir.
