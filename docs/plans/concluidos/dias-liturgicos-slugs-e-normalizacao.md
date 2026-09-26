# Plano: Dias litúrgicos normalizados (slug, cores, tempos) e regras móveis

**Status:** ✅ concluído (aplicado no sistema).
**Área:** `prisma/schema.prisma`, `prisma/seed.ts`, `prisma/upsert-dias-referencia.ts`,
`prisma/referencia-dias-liturgicos.ts`, `server/utils/liturgical-calendar.ts`,
`constants/liturgia.ts`, `server/api/**` (dias/cantos/calendário), `pages/admin/**`,
`scripts/*`.
**Relacionado:** `docs/liturgia/` (fonte de dados canônica), `docs/calendario-liturgico-brasil.md`,
`docs/calendario-liturgico.md`, `docs/banco-de-dados.md`, `docs/plans/cantos-associacao-normalizada.md`.

---

## 1. Contexto e objetivo

A lista de dias litúrgicos foi consolidada em `docs/liturgia/` (231 datas fixas validadas em
5 anos GCatholic + 3 dias particulares confirmados no site CNBB = **234**, mais 21 móveis e a
estrutura de tempos). A referência antiga do sistema está desatualizada e a tabela
`DiasLiturgicos` precisa ser **normalizada**: um **slug único** para cada dia, nomes/graus/cor
corrigidos, `tempo` só onde faz sentido e o vínculo dos cantos resistente a recriações.

**Objetivo:** fazer o BD refletir exatamente `docs/liturgia/`, com seed/sync idempotente,
e corrigir as regras de datas móveis no motor.

## 2. Decisões já tomadas

- **Fonte de verdade:** `docs/liturgia/` (corrige todo o resto do sistema).
- **Vínculo canto↔dia:** manter `CantoDia.diaId`, adicionando **`slug` único e estável** em
  `DiasLiturgicos` (o sync nunca deleta/recria ids). Sem churn em API/UI.
- **Slug de dias de semana:** `{tempo}-s{n}-{dia}` — ex.: `tc-s25-qua`, `adv-s1-dom`,
  `quar-s3-qui`, `pas-s2-seg`.
- **`tempo`:** apenas em domingos, férias, oitavas e solenidades do tempo; **santos = `null`**
  (a estação é derivada da data pelo motor).
- **`cor`:** cor **própria** da celebração (branco/vermelho/…) e o motor/UI aplica
  **override de estação** (roxo no Advento/Quaresma; verde no Tempo Comum).
- **Memórias no domingo:** **exibir** (o site CNBB mostra a facultativa mesmo no domingo);
  o domingo permanece a celebração principal via `ordemDestaque`.
- **Finados (02/11):** **Solenidade**.

## 3. Dataset canônico (fonte do seed)

Gerar **`docs/liturgia/dias-liturgicos.csv`** (nova fonte única). Cada coluna tem um papel:
**Sistema** (usada em runtime/seed), **Conteúdo** (dado litúrgico exibido) ou
**Documentação** (só para leitura humana/validação):

| coluna | papel | descrição |
|---|---|---|
| `slug` | Sistema | chave única e estável do dia **e** código de resolução das datas móveis (ver §4) |
| `tipo` | Sistema | `fixo` \| `movel` \| `estrutural` — **como** o dia é localizado |
| `nome` | Conteúdo | nome exibido |
| `grau` | Conteúdo + regra | Solenidade/Festa/Memória/Memória facultativa — deriva `ordem_destaque` e alimenta a regra de Glória/Creio |
| `sigla` | Conteúdo | `S` / `F` / `M` / `m` / `m*` |
| `cor` | Conteúdo/display | cor própria da celebração |
| `tempo` | Sistema/display | `advento|natal|quaresma|pascal|tempo_comum`; **vazio nos santos** |
| `data_fixa` | Sistema | `MM-DD` (dias `fixo`) |
| `semana_tempo` / `semana_numero` / `dia_semana` | Sistema | localização dos dias `estrutural` |
| `ordem_destaque` | Sistema | prioridade litúrgica |
| `regra` | Documentação | texto da regra (ex.: `data-fixa`, `pascoa-46`, `domingo-apos-pentecostes`); **não** é consumida em runtime |
| `observacoes` | Documentação | notas/transferências |

> **Notas de modelagem**
> - **`tipo` × `grau` não são redundantes:** `tipo` é *como o dia é resolvido* (sistema);
>   `grau` é *o que o dia é liturgicamente* (conteúdo, e também gera prioridade). Ex.: uma
>   `movel` pode ser Solenidade (Páscoa) ou sem grau (Cinzas); uma `estrutural` pode ser um
>   domingo (sem grau) ou uma féria.
> - **Não há mais `identificador`:** o **`slug` é o próprio código** de resolução. Para os
>   dias `fixo` a resolução é por `data_fixa`; para os `estrutural`, por semana+dia; para os
>   `movel` (e solenidades transferidas), o motor devolve o `slug`.
> - `regra` serve só como documentação/validação do CSV (o motor calcula as datas por código).

Preenchido a partir de: `dias-fixos.csv` (234), `dias-moveis.csv` (21) e as regras
estruturais da Parte 3 (semanas/férias/oitavas). O módulo `referencia-dias-liturgicos.ts`
passa a ser **gerado a partir desse CSV** (ou lido por ele), substituindo a lista atual.

## 4. Esquema de slugs

- **Fixos:** kebab-case do nome — `sao-pio-de-pietrelcina`, `natividade-de-sao-joao-batista`,
  `nossa-senhora-da-conceicao-aparecida`. Colisões (ex.: duas "Brígida", dois "João") →
  desambiguar com sufixo curto (`-kildare`, `-da-cruz`) ou `-MM-DD`.
- **Móveis:** o slug **é o código de resolução** do motor — `pascoa`, `pentecostes`,
  `epifania`, `batismo-do-senhor`, `quarta-feira-de-cinzas`, `domingo-de-ramos`, `ascensao`,
  `santissima-trindade`, `corpus-christi`, `sagrado-coracao`, `imaculado-coracao`,
  `cristo-rei`, `mae-da-igreja`, `sagrada-familia`, `santa-maria-mae-de-deus`.
- **Solenidades fixas transferidas:** o slug é o do próprio dia
  (`santos-pedro-e-sao-paulo`, `assuncao`, `todos-os-santos`); o motor devolve esse slug na
  data de destino (domingo seguinte, conforme a regra).
- **Estruturais:** `{tempo}-s{n}-{dom|seg|ter|qua|qui|sex|sab}` (tempos:
  `adv|nat|quar|pas|tc`); oitavas `nat-oitava-d2`…`nat-oitava-d7`; faixas do Natal
  `nat-antes-epif-seg`, `nat-depois-epif-seg`; dias pós-Cinzas
  `quar-pos-cinzas-qui|sex|sab`.
- **Unificar com o motor:** `constants/liturgia.ts` passa a expor os slugs móveis (substitui
  `IDENTIFICADORES_MOVEIS` com `PASCOA`/`PENTECOSTES`/… por `pascoa`/`pentecostes`/…).

## 5. Schema e migrations

1. `DiasLiturgicos.slug String?` (backfill) → depois `String @unique`.
2. Opcional: `DiasLiturgicos.tipo String?` e `DiasLiturgicos.regra String?`.
3. **Remover `DiasLiturgicos.identificador`** (o `slug` assume o papel de código de resolução
   do motor). Ajustar `server/utils/liturgical-calendar.ts`, `constants/liturgia.ts`,
   `upsert-dias-referencia.ts` e o formulário `/admin/dias` (campo identificador deixa de
   existir; dias móveis vêm do dataset canônico).
4. `CantoDia` e `CantoSemana` **não mudam** (opção A). `Calendario` continua por id.
5. Backup do banco antes de qualquer migration destrutiva (`data/liturgy.db`).

## 6. Seed/sync

Reescrever `upsert-dias-referencia.ts` para ler o CSV canônico e:

- **Upsert por `slug`** (idempotente, não-destrutivo): atualiza `nome`, `grau`, `cor`,
  `tempo`, `dataFixa`, `semanaId`, `diaSemana`, `ordemDestaque` (o `slug` é a chave; não há
  mais `identificador`).
- **Cria** os dias estruturais faltantes (semanas/ferias/oitavas) com slug.
- **Nunca deleta** ids (preserva `CantoDia`/`Calendario`).
- **Relatório** de: colisões de slug, dias legados fora do canônico, e dias do canônico não
  encontrados.

## 7. Reconciliação do BD atual + cantos

Script único (`scripts/normalizar-dias-liturgicos.ts`), rodando em transação:

1. Backup (`liturgy.db`).
2. Casar cada um dos **596** `DiasLiturgicos` atuais com o canônico por:
   `dataFixa` → `identificador` legado → (`semana+tempo+diaSemana`) → `nome` normalizado.
   (o `identificador` antigo serve só para o casamento inicial e depois é removido.)
3. Preencher `slug`, `nome`, `grau`, `cor`, `tempo` conforme o canônico.
4. **Cantos:** os **136** `CantoDia` (59 dias) permanecem por `diaId`; os **33**
   `CantoSemana` permanecem por `semanaId`; `Canto.genericoTempos` não muda. Para cada dia
   legado que não casar, tentar remapear `CantoDia` para o dia canônico equivalente (por
   `dataFixa`/nome); o que não casar vai para **relatório manual**
   (`docs/liturgia/reconciliacao-cantos.md`).
5. Só então, se autorizado, remover/arquivar dias fora do canônico (com backup).

## 8. Motor de datas móveis e ajustes de regra

Em `server/utils/liturgical-calendar.ts`:

1. **Corrigir a transferência** (`mapIdentificadoresPorData` → renomear para
   `mapSlugsPorData`, ~linhas 355-369) — o mapa passa a devolver **slugs**:
   - regra geral = **domingo seguinte**;
   - **São Pedro e Paulo** (`santos-pedro-e-sao-paulo`): se **2ª-feira** → domingo
     **anterior** (senão seguinte);
   - **Todos os Santos** (`todos-os-santos`): se **sábado** → permanece em **01/11** (domingo
     seguinte é Finados);
   - ajustar comentário (hoje diz "domingo mais próximo").
2. `constants/liturgia.ts`: trocar `IDENTIFICADORES_MOVEIS` por `SLUGS_MOVEIS` (kebab) e
   atualizar os literais usados no motor/admin.
3. Conferir `calcularDestinoSolenidade` (São José/Anunciação) — regras já corretas.
4. Respeitar a decisão de **exibir memórias no domingo** (nenhuma omissão adicional).

## 9. Cores e tempos na UI

- Preencher `cor` de todos os dias; manter o **fallback** para `tempo-<tempo>` quando `cor`
  for nulo (estruturais usam cor do tempo).
- Aplicar **override de estação** para santos quando estiverem em Advento/Quaresma
  (violeta) e festas/solenidades conforme a cor própria.
- `tempo` nulo em santos não deve quebrar as telas (`pages/dia`, `calendario/mes`,
  `admin/dias`) — usar o `tempo` do motor para contexto.

## 10. Nomes (decidido)

**Decidido:** normalizar para **pt-BR** e manter **um registro por celebração** (separadas
como no `.ics`). Já aplicado em `dias-fixos.csv` e no `calendario-liturgico-geral.md`
(37 nomes corrigidos). Exemplos: `Baptismo→Batismo`, `Santo António de Lisboa→Santo Antônio
de Pádua`, `São Martinho de Lima→São Martinho de Porres`, `São Domingos→São Domingos de
Gusmão`, `Nascimento de São João Batista→Natividade de São João Batista`,
`Primeiros Santos Mártires→Santos Protomártires`.

## 11. Validação

1. Regerar `Calendario` para **2025–2029** e comparar **data a data** com os datasets de
   `docs/liturgia/` (script de diff).
2. Rodar `npm run test:liturgical` e `npm run test:regras-cantos`.
3. `npm run build`.
4. Conferir a tela do dia em datas-chave (transferências, oitavas, Finados, domingo com
   memória).

## 12. Fora de escopo (futuro, anotado)

- **Crawl completo do `pocketterco`** para capturar o conteúdo litúrgico (antífonas, leituras,
  orações) de todos os dias, em **mais de um ano**, para datas que variam/omitidas. Objetivo:
  base de conteúdo por dia. Ver `docs/liturgia/verificacao-cnbb-pocketterco.md`.
- Normalização avançada das associações canto↔calendário
  (`docs/plans/cantos-associacao-normalizada.md`).

## 13. Riscos

- Migration em SQLite exige recriação de tabela; **backup obrigatório**.
- Dias legados com `CantoDia` que não casarem → relatório e ajuste manual.
- Renomear identificadores afeta o motor; cobrir com os testes de 2024–2030.

## 14. Handoff (contexto para retomar em nova sessão)

**Estado atual do BD** (`data/liturgy.db`, medido): `DiasLiturgicos` **596**,
`SemanasLiturgicas` **54**, `Canto` **173**, `CantoDia` **136** (118 cantos / 59 dias),
`CantoSemana` **33**, `Calendario` **3999**. `identificador` preenchido em **19**;
`cor` nula em **595**.

**Fontes de dados (já validadas):**
- `docs/liturgia/dias-fixos.csv` — **234** datas fixas (pt-BR).
- `docs/liturgia/dias-moveis.csv` — **21** celebrações móveis.
- `docs/liturgia/calendario-liturgico-geral.md` — visão completa + regras.
- `docs/liturgia/verificacao-cnbb-pocketterco.md` — verificação no site CNBB.

**Arquivos que a execução vai tocar:**
- Seed/sync: `prisma/seed.ts`, `prisma/upsert-dias-referencia.ts`,
  `prisma/referencia-dias-liturgicos.ts`, `scripts/sync-dias-liturgicos.ts`.
- Motor: `server/utils/liturgical-calendar.ts` (transferências ~linhas 355-369).
- Constantes: `constants/liturgia.ts` (`IDENTIFICADORES_MOVEIS` → `SLUGS_MOVEIS`).
- Admin/UI: `server/api/admin/dias/index.ts`, `server/api/admin/dias/[id].ts`,
  `pages/admin/dias/index.vue`, `server/api/dia/cantos.get.ts`, `pages/dia/[data].vue`,
  `server/api/calendario/mes.get.ts`.

**Ordem sugerida de execução:** (1) gerar o CSV canônico `dias-liturgicos.csv`;
(2) migration `slug` único + backup; (3) reescrever o upsert a partir do CSV;
(4) script de reconciliação + relatório de `CantoDia`; (5) corrigir motor + constantes;
(6) preencher cor/grau/tempo e ajustar UI; (7) regerar 2025–2029, diff, testes, build.

**Decisões travadas:** fonte = `docs/liturgia`; vínculo `id + slug estável`; slug
`tc-s25-qua`; `tempo` nulo nos santos; cor própria + override de estação; memória no
domingo **exibir**; Finados **Solenidade**; nomes **pt-BR separados**; **sem coluna
`identificador`** (o `slug` é o código de resolução); `tipo` (sistema) separado de `grau`
(conteúdo); `regra` apenas documentação.

**Fora de escopo:** crawl do `pocketterco` (antífonas/leituras) — ver §12.

## 15. Suporte a conteúdo litúrgico (leituras, salmos, antífonas, orações)

**Sim, a estrutura planejada suporta** — de forma **aditiva**, sem refazer o modelo de dias:
`DiasLiturgicos` é a definição **ano-independente** (slug único, id estável) e serve de
âncora. Os **ciclos são atributos do conteúdo**, não do dia, então vão numa tabela filha.

### Ciclos envolvidos

| Ciclo | Onde se aplica | Como identificar |
|---|---|---|
| **A / B / C** | domingos e solenidades/festas (leitura dominical) | `utils/liturgia.ts` → `anoLiturgico(data)` (já existe) |
| **I / II** (ano ímpar/par) | férias de segunda a sábado (leitura ferial) | falta expor o **ciclo ferial** (ver nota abaixo) |
| **Próprio do santo** | memórias/festas/solenidades | depende de `dia` (próprio ou comum) |

> **Nota:** `anoParImpar(data)` hoje usa o **ano civil**; o ciclo ferial (I/II) deve ser
> definido com precisão (paridade do **ano litúrgico**, que começa no Advento) na
> implementação do conteúdo — conferir no `pocketterco`/Ordo.

### Tabela proposta (nova, aditiva)

```
model DiaConteudo {
  id         Int    @id @default(autoincrement())
  diaId      Int    // FK DiasLiturgicos (cascade)
  ciclo      String? // 'A' | 'B' | 'C'  -> null = serve a todos
  ferial     String? // 'I' | 'II'        -> null = não se aplica
  tipo       String   // leitura1|salmo|leitura2|aclamacao|evangelho|sequencia
                     // antifona_entrada|antifona_ofertorio|antifona_comunhao
                     // coleta|sobre_oferendas|apos_comunhao
  ordem      Int     @default(0)  // ordem dentro do tipo
  variante   String? // opção (ex.: Finados 1..7; 'votiva'; sequência pascal)
  referencia String? // ex.: "Jr 20,10-13"
  titulo     String?
  texto      String?
  fonte      String?
  observacao String?
  @@unique([diaId, ciclo, ferial, tipo, ordem, variante])
  @@index([diaId])
}
```

E em `DiasLiturgicos`: `conteudos DiaConteudo[]`.

### Como cada caso se encaixa

- **Domingo / solenidade (leitura dominical):** linhas com `ciclo` = A/B/C e `ferial` null.
- **Féria de semana (leitura ferial):** linhas com `ferial` = I/II e `ciclo` null.
- **Santo com leituras próprias:** `ciclo`/`ferial` null (próprio do dia); se cair em
  domingo, usa-se a leitura do domingo (ciclo A/B/C) e o santo é a opção.
- **Múltiplas opções** (ex.: Finados tem 7 opções; sequências): `variante` + `ordem`.
- **Antífonas e orações** (entrada, ofertório, comunhão, coleta, sobre as oferendas, após a
  comunhão): mesmos tipos na mesma tabela.

### Dados canônicos (futuro)

Companheiro `docs/liturgia/dias-conteudo.csv` com as chaves
`dia_slug,ciclo,ferial,tipo,ordem,variante,referencia,titulo,texto,fonte,observacao`,
populado pelo crawl do `pocketterco` (§12). O `dia_slug` liga ao dataset canônico.

### Observações

- Nada disso muda o plano atual: `slug`, `tipo`, `grau`, regras móveis e associações de
  cantos permanecem como definidos. A tabela de conteúdo é uma **fase posterior**.
- `CantoDia.anos` (A/B/C) já segue o mesmo conceito de ciclo.
