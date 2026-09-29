# Plano: Conteúdo litúrgico por dia (leituras, salmos, antífonas, orações)

**Status:** 📝 planejado (próxima etapa após a normalização de dias).
**Área:** `prisma/schema.prisma`, `prisma/referencia-*`, `server/api/**`, `pages/dia/[data].vue`,
`server/api/admin/**`, `pages/admin/**`, `scripts/*`.
**Relacionado:** `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md` (§15),
`docs/liturgia/README.md`, `docs/liturgia/verificacao-cnbb-pocketterco.md`,
`docs/calendario-liturgico.md`, `docs/banco-de-dados.md`.

> A normalização dos dias (slug único, dataset canônico, ciclo A/B/C em `CantoDia.anos`) já
> está pronta. Esta etapa é **aditiva**: não muda o modelo de dias.

---

## 1. Objetivo

Guardar e exibir o **conteúdo litúrgico** de cada dia: leituras, salmo responsorial,
aclamação, evangelho, sequência, antífonas (entrada/ofertório/comunhão) e orações
(coleta, sobre as oferendas, após a comunhão). Exibir na coluna "Liturgia do dia"
(`/dia/[data]`) e permitir curadoria no admin.

Também faz parte deste escopo (anotações do dono):

- **Ciclos das leituras**: **A/B/C** (domingos/solenidades) e **ferial I/II (ano par e
  ímpar)** conforme o Ordo.
- **Antífonas** (entrada, ofertório, comunhão) e **orações** (coleta, sobre as oferendas,
  após a comunhão).
- **Comum dos santos** (dos Mártires, dos Pastores, das Virgens, das Santas Mulheres, dos
  Doutores, etc.): muitos dias de santo **não têm textos próprios** e usam um **Comum**.
  Modelar os **Comuns** e permitir que o **dia** aponte qual(is) Comum(ns) se aplicam.
- **Vínculo do canto ao Comum**: assim como o canto se vincula ao **dia** com os anos
  **A/B/C** (`CantoDia.anos`), permitir vincular o canto a um **Comum** (ex.: canto do
  "Comum das Virgens") para aparecer nos dias que usam esse Comum.
- **Vínculo do canto por ano par/ímpar** (ciclo ferial I/II): nova opção análoga ao vínculo
  A/B/C, para cantos que só valem em ano par ou ímpar.
- **Novo momento de canto**: `Preces` / `Resposta das preces` (ver §9).

## 2. Decisões (herdadas da §15)

- `DiasLiturgicos` é a definição **ano-independente** (slug/id estável) e serve de âncora.
- Os ciclos são atributos do **conteúdo**, não do dia → tabela filha.
- Ciclos: **A/B/C** (domingos e solenidades/festas — `utils/liturgia.ts` → `anoLiturgico`);
  **I/II** ferial (férias de 2ª a sábado — atenção: o ciclo ferial deve usar a paridade do
  **ano litúrgico**, não o ano civil; conferir no Ordo/pocketterco); **próprio do santo**
  (`ciclo`/`ferial` nulos).
- Dados canônicos em `docs/liturgia/dias-conteudo.csv` (chaves:
  `dia_slug,ciclo,ferial,tipo,ordem,variante,referencia,titulo,texto,fonte,observacao`),
  ligados ao dia por `slug`.
- **Comuns**: são um conjunto de textos **reutilizáveis** por vários dias. Modelar como
  entidade própria (`Comum`, com um `slug`/tipo — Mártires/Pastores/Virgens/...) e permitir
  que o dia referencie os Comuns aplicáveis (`DiaComum`) **e/ou** que o conteúdo
  (`DiaConteudo`) seja marcado como pertencente a um Comum. **❓** definir se o vínculo do
  Comum é do **dia** (recomendado: o dia "usa" um Comum) ou do **conteúdo**.
- **Ano par/ímpar**: o ciclo ferial I/II deve usar a paridade do **ano litúrgico** (não o
  civil) — conferir no Ordo/pocketterco. O vínculo do canto também ganha essa dimensão
  (§8).

## 3. Modelo proposto (aditivo)

```prisma
model DiaConteudo {
  id         Int     @id @default(autoincrement())
  diaId      Int
  dia        DiasLiturgicos @relation(fields: [diaId], references: [id], onDelete: Cascade)
  ciclo      String?  // 'A' | 'B' | 'C'  (null = serve a todos)
  ferial     String?  // 'I' | 'II'       (null = não se aplica)
  tipo       String   // leitura1|salmo|leitura2|aclamacao|evangelho|sequencia
                      // antifona_entrada|antifona_ofertorio|antifona_comunhao
                      // coleta|sobre_oferendas|apos_comunhao
  ordem      Int      @default(0)
  variante   String?  // ex.: Finados 1..7; 'votiva'; sequência pascal
  referencia String?
  titulo     String?
  texto      String?
  fonte      String?
  observacao String?

  @@unique([diaId, ciclo, ferial, tipo, ordem, variante])
  @@index([diaId])
}
```

E em `DiasLiturgicos`: `conteudos DiaConteudo[]`.

**Comuns** (novo — ver §7/§8):

```prisma
model Comum {
  id        Int     @id @default(autoincrement())
  slug      String  @unique  // ex.: comum-virgens, comum-martires, comum-pastores
  nome      String           // ex.: "Comum das Virgens"
  tipo      String?          // agrupamento/ordem (opcional)
  diaRefs   DiaComum[]
  cantoRefs CantoComum[]
}

model DiaComum {           // N:N entre dia e comuns aplicáveis
  diaId   Int
  comumId Int
  ordem   Int    @default(0)
  @@id([diaId, comumId])
}

model CantoComum {         // vínculo do canto a um Comum (análogo a CantoDia)
  cantoId Int
  comumId Int
  anos    String @default("[]")   // A/B/C (vazio = todos)
  paridade String @default("[]")  // ['par','impar'] (vazio = ambos) — §8
  @@id([cantoId, comumId])
}
```

## 4. Passos sugeridos

1. Migration `add_dia_conteudo` (tabela + relação).
2. Script(s) de seed/sync a partir de `docs/liturgia/dias-conteudo.csv` (upsert por chave,
   não-destrutivo), no mesmo padrão do `db:sync` de dias.
3. API de leitura: estender `/api/dia/cantos` (ou nova rota `/api/dia/conteudo`) devolvendo o
   conteúdo filtrado por **ciclo A/B/C** (da data) e **ferial I/II**.
4. UI: preencher a coluna "Liturgia do dia" (hoje só tem badges + link do Pocket Terço).
5. Admin: curadoria do conteúdo por dia (form/tabela), reaproveitando `RemoteSelect`.
6. Validação: conferir dias-chave (Finados com variantes; sequência pascal; domingo com
   memória; férias I/II).

## 5. Fonte do conteúdo (futuro)

Crawl completo do `pocketterco.com.br` (textos CNBB) por dia, em mais de um ano, para
preencher `dias-conteudo.csv`. Ver `docs/liturgia/verificacao-cnbb-pocketterco.md`.

## 6. Fora de escopo agora

- Não implementar nesta sessão: apenas planejamento/registro.
- Crawl do pocketterco (item separado).

---

## 7. Comum dos santos (Mártires, Pastores, Virgens, etc.) + vínculo do canto

### Contexto
- Vários dias de santo não possuem textos próprios e usam um **Comum** (Mártires, Pastores,
  Virgens, Santas Mulheres, Doutores, Santos homens/mulheres, para a Igreja...). O dia
  precisa indicar **qual Comum** se aplica; o conteúdo do Comum é reutilizável.

### Comportamento desejado
- Cadastrar **Comuns** (slug/nome) e permitir que cada **dia** referencie os Comuns
  aplicáveis (N:N `DiaComum`).
- Na **Liturgia do dia** (`/dia/[data]`), exibir os textos do Comum quando o dia não tiver
  próprio (ou em paralelo).
- **Vínculo do canto ao Comum**: assim como `CantoDia` (dia × canto × anos A/B/C), criar
  `CantoComum` para o canto aparecer nos dias que usam aquele Comum. A regra de exibição
  combina dia/Comum com o filtro de ano.
- **❓** UI de seleção no cadastro do canto (similar ao `RemoteSelect` de dias hoje).
- **❓** Um canto vinculado a um Comum deve **sempre** aparecer no dia que usa o Comum, ou
  entrar como candidato como os cantos de semana/tempo (sujeito à regra de Glória/Creio)?

## 8. Ciclo ferial par/ímpar no vínculo do canto

- Hoje o vínculo `CantoDia.anos` guarda **A/B/C** (vazio = todos) e a tela do dia filtra
  pelo ano (`utils/liturgia.ts` → `anoLiturgico`, `anoParImpar`).
- **Novo**: adicionar a dimensão **par/ímpar** (ciclo ferial **I/II**) ao vínculo, tanto no
  dia quanto no canto, **análoga ao A/B/C**:
  - `CantoDia.paridade` (JSON-string `['par']`/`['impar']`; vazio = ambos).
  - No cadastro do canto, checkboxes **Par/Ímpar** por dia selecionado (junto de A/B/C).
  - A tela do dia filtra também por `anoParImpar(data)`.
- **❓** a paridade deriva da data (já existe `anoParImpar` em `utils/liturgia.ts`) e o
  vínculo deve permitir "qualquer" (vazio). Confirmar a base (ano litúrgico, não civil).

## 9. Novo momento: Preces / Resposta das preces

- Adicionar a `MOMENTOS` (`constants/liturgia.ts`) o momento **`Preces`** (e, se fizer
  sentido como item separado, **`Resposta das preces`**) — ex.: preces da comunidade,
  oração dos fiéis, resposta cantada.
- Verificar impacto: seleção de momentos no cadastro do canto, agrupamento em
  `/api/dia/cantos`, exibição na `/lista` e no `.docx`, e cor/ordem do momento no momento
  litúrgico. Hoje já existe `Oração dos Fiéis` na lista — avaliar se `Preces` é um item
  distinto (decisão do dono). **❓** `Preces` e `Resposta das preces` são **um** momento ou
  **dois**?

---

## 10. Vínculo por data fixa do Advento (17–23/12) e antífonas

> Regras litúrgicas em `docs/calendario-liturgico-brasil.md` §8 (Advento em duas partes e
> Antífonas do Ó). Aqui fica o **desenho técnico** de como permitir os vínculos.

> **Status:** os dias fixos `adv-d17..adv-d24` e os **formulários de Missa**
> (Vigília/Noite/Dia — §11) foram **implementados** no gerador
> (`scripts/gerar-dados-dias-liturgicos.ts`), no dataset (`docs/liturgia/dias-liturgicos.csv`),
> no módulo `prisma/referencia-dias-liturgicos.ts` e no motor (vigílias móveis), e
> sincronizados no banco (`npm run db:sync`). Falta: resetar os anos no admin (regeração
> lazy), preencher o `DiaConteudo` das antífonas, vincular os cantos e o **seletor** de
> celebração no dia.

### 10.1 Problema
- Hoje o vínculo do canto é por **dia** (`CantoDia` → `slug` do dia) ou por **semana**
  (`Canto.semanas` → `semanaSlug`). Nenhum dos dois representa "**todo 17 de dezembro**":
  de 17 a 23/12 a liturgia é regida pela **data fixa do mês**, e o dia da semana varia a
  cada ano (um canto vinculado a `adv-s4-seg` só apareceria quando 17/12 caísse numa
  segunda-feira).
- Vale para **antífonas/leituras** (conteúdo do dia — futuro `DiaConteudo`) e para
  **cantos com a letra da antífona** (vínculo do canto ao dia).

### 10.2 Solução recomendada — cadastrar os dias fixos 17–24/12
Criar **7 dias litúrgicos estruturais de data fixa** (o mesmo padrão já usado na Oitava do
Natal, `nat-oitava-d2..d7`, com `dataFixa` 12-26..12-31):

| slug | nome (sugerido) | tipo | dataFixa | tempo | semanaSlug | diaSemana | ordemDestaque | regra |
|---|---|---|---|---|---|---|---|---|
| `adv-d17` | Féria do Advento (17 de dezembro) | estrutural | 12-17 | advento | null | null | 20 | `feria-advento-data` |
| `adv-d18` | Féria do Advento (18 de dezembro) | estrutural | 12-18 | advento | null | null | 20 | `feria-advento-data` |
| … | … | … | … | … | … | … | … | … |
| `adv-d23` | Féria do Advento (23 de dezembro) | estrutural | 12-23 | advento | null | null | 20 | `feria-advento-data` |
| `adv-d24` (opcional) | Véspera do Natal (24 de dezembro) | estrutural | 12-24 | advento | null | null | 20 | `feria-advento-data` |

- **`slug` estável e próprio** (`adv-d17`…) → vira a **âncora** de `CantoDia`,
  `DiaConteudo` (antífonas/leituras) e dos cantos das antífonas.
- `semanaSlug`/`diaSemana` **nulos** — quem manda é a `dataFixa`.
- O motor já associa **por `dataFixa`** (etapa 1 do gerador) **e** mantém o dia regular
  da semana (etapa 4, sempre gerada). Logo, 17/12 ganha o **dia fixo** **e** a **féria
  semanal**; a `ordemDestaque` decide o título (fixo 20 > féria 10).
- O **24/12** (véspera) tem formulário próprio e **não** entra nas Antífonas do Ó; o
  cadastro é opcional.

**Por que é a melhor solução:**
- **Zero mudança de schema**: reusa `DiasLiturgicos.dataFixa`, o gerador e os vínculos.
- **Consistente** com a Oitava do Natal (mesmo padrão) e com o dataset canônico
  (`docs/liturgia/dias-liturgicos.csv`).
- Serve para **antífonas/leituras** e para **cantos** no **mesmo dia-âncora**.
- Os filtros **A/B/C** (`CantoDia.anos`) e **par/ímpar** continuam valendo por cima.

### 10.3 Alternativas consideradas (e por que não)
| Alternativa | Problema |
|---|---|
| Novo campo `datasFixas` (JSON) em `Canto` | cria um **segundo** modelo de vínculo só para esse caso; **não** serve às antífonas/leituras (que precisam de um dia-âncora para `DiaConteudo`) e foge dos dias canônicos. |
| Estender `Canto.semanas`/`semanaSlug` com um "dia do mês" | a semana **não** identifica o dia do mês (17–23 variam); exigiria lógica nova no motor. |
| Slug de semana especial `advento-reta-final` | agruparia **os 7 dias juntos**, sem distinguir 17 de 18 nem a antífona de cada dia. |
| Regra só no frontend, sem cadastrar dia | conteúdo/canto sem âncora, sem curadoria no admin e sem prioridade/título. |

### 10.4 Modelagem das antífonas (encadeia com §3)
- Cada dia fixo recebe seu `DiaConteudo` do tipo `antifona_entrada` | `aclamacao` |
  `antifona_comunhao`. A **Antífona do Ó** entra como **`aclamacao`** do respectivo dia
  (17–23/12) — ou como tipo próprio `antifona_o`, se valer separar.
- `ciclo` (A/B/C): **nulo** aqui (antífonas de 17–23/12 são fixas).
- `ferial` (I/II): **nulo** aqui — par/ímpar **não** afeta antífonas (só 1ª leitura/salmo).
- **Cantos com a letra da antífona**: vinculados ao dia fixo via `CantoDia` com
  `anos = []` (não varia por ciclo) → aparecem na tela do dia **todos os anos**.

### 10.5 Casos de borda
- **4º Domingo do Advento** (pode cair entre 18 e 24/12): o domingo tem precedência
  (`ordemDestaque` 85) e seu formulário substitui a féria; o dia fixo continua gerado
  (inofensivo, prioridade menor). Avaliar se canto/antífona por data deve seguir
  aparecendo como opção no domingo.
- **Memórias facultativas fixas** de 21/12 (São Pedro Canísio) e 23/12 (São João de Kenty):
  hoje têm `ordemDestaque` 30 > 20 (são de férias privilegiadas, sigla `m*`). Não é
  regressão (já vinham por `dataFixa`), mas o **título** do dia pode ficar com o santo.
- **24/12**: véspera do Natal, formulário próprio — não confundir com o "Ó".

### 10.6 Passos de implementação
1. Adicionar as 7 (ou 8) linhas em `docs/liturgia/dias-liturgicos.csv` (**fonte de verdade**).
2. `npx tsx scripts/gerar-dados-dias-liturgicos.ts` (regenera
   `prisma/referencia-dias-liturgicos.ts`).
3. `npm run db:sync` (upsert por `slug`, não-destrutivo).
4. Validar: `npm run test:liturgical` e conferir `/dia/2026-12-17` … `/dia/2026-12-24`
   (e um ano em que o 4º Domingo caia na faixa); resetar o ano no admin se preciso.
5. (Depois) preencher `DiaConteudo` e vincular os cantos das antífonas aos slugs `adv-d17…`.

---

## 11. Formulários de Missa (Vigília / Noite / Dia)

> Regra litúrgica na íntegra em `docs/calendario-liturgico-brasil.md` §9. Aqui fica o
> registro da **implementação** (v1).

### 11.1 O que foi feito (v1)
- Um `DiasLiturgicos` por formulário. Só os formulários de **Vigília/Noite** ganham
  sufixo no nome (`(Missa da Vigília)`, `(Missa da Noite)`); a **Missa do Dia mantém o
  nome original** da celebração (sem sufixo).
- **Fixas ancoradas por `dataFixa` na MESMA data da solenidade** (`ordemDestaque` 60;
  transferem em grupo com a base): `natividade-de-sao-joao-batista-vigilia` (06-24),
  `santos-pedro-e-sao-paulo-vigilia` (06-29), `assuncao-vigilia` (08-15),
  `todos-os-santos-vigilia` (11-01) e `natal-noite` (12-24, caso específico).
- **Móveis resolvidas pelo motor** (`SLUGS_MOVEIS` + `mapSlugsPorData`):
  `pentecostes-vigilia` (Pentecostes−1) e `epifania-vigilia` (Epifania−1). A **Páscoa
  não é duplicada**: o Sábado Santo tem uma só missa, já representada por
  `quar-s6-sab` ("Sábado Santo — Vigília Pascal"), e o Domingo é `pascoa` sem sufixo.
- **24/12**: `adv-d24` ("Féria do Advento (24 de dezembro)") + `natal-noite`
  ("Natal do Senhor (Missa da Noite)"); 25/12 = `natal-do-senhor` ("Natal do Senhor").

### 11.2 Comportamento
- **Vigílias de data fixa** ficam no **mesmo dia** da celebração e **transferem juntas**
  para o domingo: o motor move em grupo os dias cujo `slug` termina em `-vigilia`
  (`calcularTransferenciasSolenidades`). A **Missa do Dia** (70) é o título; a Vigília
  (60) aparece como formulário alternativo no mesmo dia.
- **Vigílias móveis** (Pentecostes/Epifania) permanecem na **véspera** com
  `ordemDestaque` **5**: **não** viram título do dia anterior (a féria é), mas aparecem
  como formulário da data. **Páscoa** não tem duplicata (Sábado Santo = `quar-s6-sab`).
- **Natal** (4 formulários): `natal-noite` (60, **título de 24/12**), `adv-d24` (féria, 20)
  e `natal-vigilia` (5, secundária) em **24/12**; `natal-do-senhor` (70, título) e
  `natal-aurora` (60) em **25/12**. A Vigília fica em 5 porque a Noite é a celebração
  exibida pela fonte (Pocket Terço/CNBB) — ver §12.
- Ex.: 14/08/2026 **não** mostra mais a Assunção (vai para 16/08 com a Missa do Dia);
  28/06/2026 → Missa do Dia + Vigília; 04/04/2026 (Sábado Santo) → só `quar-s6-sab`
  (a Páscoa não é duplicada).

### 11.3 Pendências
- Seletor de celebração no dia + filtro no `DiaConteudo`/cantos por formulário.
- O seletor deve trocar o **título** do dia entre os formulários disponíveis.
- Preencher o **conteúdo** (leituras/antífonas) de cada formulário — ver §§12–13.

---

## 12. Coleta de conteúdo (Pocket Terço e outras fontes) — cuidados

> Referência: `docs/liturgia/verificacao-cnbb-pocketterco.md`. Fonte primária CNBB:
> `https://pocketterco.com.br/liturgia/DD/MM/AAAA`. **Cruzar com outras fontes confiáveis.**

### 12.1 O que o Pocket Terço NÃO garante
- **Nem toda celebração tem a liturgia completa no site.** Em dias com **mais de um
  formulário** (Natal — Vigília/Noite/Aurora/Dia; vigílias de solenidades; Vigília Pascal),
  o site costuma exibir **apenas um ou dois**. **Anotar as celebrações/dias que ficarem
  faltando** e buscar a liturgia em outra fonte.
- **Exemplo real (24/12/2025):** o Pocket Terço exibe **"Dia"** = féria do Advento
  (**Lc 1,67-79**) e **"Noite"** = Missa da Noite (**Lc 2,1-14**). **Não** exibe a
  **Missa da Vigília** (Mt 1) nem a **Aurora** (Lc 2,15-20).
- **Cuidado ao associar**: casar a liturgia exibida com o **dia certo do BD**. No exemplo,
  o "Dia" **não** é a "Missa do Dia do Natal" — é a **féria** (`adv-d24`); e a "Noite" é a
  `natal-noite` (não a `natal-vigilia`). Erro comum: colar o "Dia" em `natal-do-senhor` ou
  a "Noite" em `natal-vigilia`.

### 12.2 Verificação cruzada (obrigatória)
- Conferir **leituras, salmo, aclamação (versículo), evangelho, antífonas e orações** em
  **pelo menos duas fontes** confiáveis, além do Pocket Terço (edições oficiais
  CNBB/Missal Romano; lecionário/liturgia das horas citando a fonte).
- Registrar **fonte** e **observação** em cada registro (`DiaConteudo.fonte/observacao`).
- Só cadastrar após o conteúdo **bater** entre as fontes; em divergência, anotar e **não**
  cadastrar.

### 12.3 Processo sugerido (não é cadastro automático)
1. Coletar **por data** (`DD/MM/AAAA`) e **salvar em arquivo** nomeado pela **data
   litúrgica** (ex.: `2025-12-24.json`/`.md` ou `<dia-slug>-<ano>.<ext>`), cobrindo
   **2021 → atual** (e anos variáveis relevantes).
2. Buscar **vários dias por vez** (ex.: um mês) para agilizar, mas **sem** gravar direto
   no BD.
3. **Análise humana/assistida** decidindo o que é próprio do dia, qual ciclo (A/B/C) ou
   par/ímpar, e qual antífona/formulário corresponde — **antes** de gerar o dataset.
4. Gerar `docs/liturgia/dias-conteudo.csv` e sincronizar no mesmo padrão do `db:sync`
   (upsert **não-destrutivo**, por chave).

---

## 13. Regras de ciclo (A/B/C e par/ímpar) aplicadas ao conteúdo

> Regras litúrgicas na íntegra em `docs/calendario-liturgico-brasil.md` §8.

| Tipo de dia | Leituras | Salmo | Evangelho | Antífonas | Campo no conteúdo |
|---|---|---|---|---|---|
| Domingo / Solenidade | **A/B/C** | A/B/C | A/B/C | entrada **fixa**; comunhão A/B/C só no Advento/Quaresma | `ciclo = 'A'\|'B'\|'C'` |
| Féria (2ª–sáb) | **I/II** (par/ímpar) na 1ª leitura; demais próprias | I/II (1ª leitura) | **próprio** (não varia por ciclo) | **estáticas** (não variam por par/ímpar) | `ferial = 'I'\|'II'` |
| Memória/Festa/Próprio | próprio | próprio | próprio | próprio/Comum | `ciclo`/`ferial` nulos |

- **A/B/C** = ciclo do **ano litúrgico** (`utils/liturgia.ts` → `anoLiturgico`), não o civil.
- **I/II (par/ímpar)** = paridade do **ano litúrgico** (`anoParImpar`); aplicar **somente**
  à **1ª leitura e ao salmo** das férias — **evangelho e antífonas não mudam**.
- **Tempo Comum/Natal/Páscoa (féria)**: sem textos próprios → **regra da extensão**
  (repetem as antífonas do domingo anterior) — referenciar em vez de duplicar.
- **Modelo**: relação `DiaConteudo` (§3), **aditiva** — mantém `DiasLiturgicos` enxuto
  (1:N dia → conteúdo; cada linha tem `ciclo`/`ferial`/`tipo`/`ordem`). Colocar tudo em
  colunas de `DiasLiturgicos` incharia a tabela (vários tipos × ciclos por dia).
- **Consultar sempre pelo dia + ciclo/ferial da data** no servidor
  (`utils/liturgia.ts`), como já é feito para os cantos (`CantoDia.anos`).
