# Plano: Conteúdo litúrgico por dia (leituras, salmos, antífonas, orações)

**Status:** 🔶 em andamento (execução; ver o **[handoff](conteudo-liturgico-handoff.md)** para o
pipeline, as armadilhas da extração do PT, a prova cruzada por ciclo, o estado e as pendências).
**Área:** `prisma/schema.prisma`, `prisma/migrations/`, `scripts/*`, `server/api/dia/*`,
`server/api/admin/*`, `pages/dia/[data].vue`, `pages/admin/dias/*`, `constants/liturgia.ts`,
`utils/liturgia.ts`, `Dockerfile`, `data/liturgia/conteudo/` (volume, fora do git).
**Relacionado:** `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md` (§15),
`docs/liturgia/verificacao-cnbb-pocketterco.md`, `docs/calendario-liturgico-brasil.md`
(§§4, 8, 9), `docs/calendario-liturgico.md`, `docs/banco-de-dados.md`.

> A normalização dos dias (`slug` único, dataset canônico, `CantoDia.anos`) já está pronta.
> Esta etapa é **aditiva**: não muda o modelo de dias. O conteúdo é **ancorado ao dia por
> `slug`** (sync) e ligado por `id` (leitura em runtime).

---

## 1. Objetivo

Guardar, exibir e permitir curadoria do **conteúdo litúrgico de cada dia**: leituras,
salmo responsorial (com refrão), aclamação ao Evangelho, Evangelho, sequência, antífonas
(entrada/ofertório/comunhão) e orações (coleta, sobre as oferendas, após a comunhão),
além de textos extras (Exulte, bênção do fogo, anúncio do Natal…). Deve suportar:

- **Ciclo dominical A/B/C** (domingos e solenidades — leituras, salmo, Evangelho,
  aclamação e a antífona de comunhão no Advento/Quaresma).
- **Ciclo ferial I/II (par/ímpar)** — **apenas 1ª leitura e salmo** das férias.
- **Antífonas** com suas regras de variação (§4).
- **Formulários de Missa** (Vigília/Noite/Aurora/Dia) em dias próprios.
- (Fase 2) **Comum dos santos** e vínculo do canto a Comuns.

Exibir na coluna **"Liturgia do dia"** (`/dia/[data]`) e permitir curadoria no admin.

## 2. Decisões travadas (dono, 2026-09-29)

1. **Persistência:** tabela filha **`DiaConteudo`** (aditiva), com **`diaId` (FK, leitura em
   runtime/GET)** **+ `diaSlug` (espelho do slug do dia, usado como chave de
   sincronização/paridade)**. A sincronização casa por `diaSlug`; o app consulta por
   `diaId`. Assim a relação não se perde mesmo que a sincronização rode muitas vezes.
2. **Fonte de dados:** **API `liturgia-diaria` v3** (JSON estruturado) como fonte primária,
   com **Pocket Terço** para completar **aclamação ao Evangelho** e **antífona do
   ofertório** (campos ausentes na API). Cruzamento com as duas fontes nos dias-chave.
3. **Direitos autorais (revisado 29/09):** decisão do dono — **comitar todo o conteúdo
   necessário para popular PROD, inclusive os textos das leituras**. O dataset canônico passa
   a **incluir `texto`/`textoLatim`** e é a fonte do `db:sync-conteudo` em PROD
   (`docs/liturgia/dias-conteudo.csv` + `docs/liturgia/dias-conteudo-textos.json`, ambos
   **versionados**). Os **HTMLs brutos** do Pocket Terço seguem em `data/` (fora do git),
   como **insumo de análise**.
4. **Ciclos:** A/B/C = ano litúrgico (`utils/liturgia.ts → anoLiturgico`);
   ferial I/II = **paridade do ano civil** (`anoParImpar`) — ver §4 (confirmado na fonte).

## 3. Pesquisa de fontes (2026-09-29)

### 3.1 API `liturgia-diaria` v3 (fonte primária) — `https://liturgia.up.railway.app/v3/`

Repositório: `github.com/Dancrf/liturgia-diaria` (217★, ativo). Serviço hospedado
(Railway), **não** é open-source (só a doc). Retorna **JSON limpo** em pt-BR.

- Consulta: `GET /v3/?dia={d}&mes={m}&ano={a}` (ou rota `/v3/{d}-{m}-{a}`).
- Resposta: `{ data, celebracoes: [ { id, liturgia, cor, principal, oracoes, antifonas,
  leituras } ] }`.
  - `oracoes`: `coleta`, `oferendas`, `comunhao`, `extras[] {titulo,texto}`.
  - `antifonas`: **`entrada`**, **`comunhao`** (⚠️ **não** traz ofertório nem aclamação).
  - `leituras[]`: `ordem`, `tipo` (`leitura|salmo|evangelho|extra`), `rotulo`
    ("Primeira Leitura", "Salmo Responsorial", "Evangelho", "Proclamação da Páscoa"…),
    `opcoes[] { referencia, titulo, refrao, texto }` (opções = forma longa/breve; Vigília
    Pascal traz 7 leituras + salmos + Exulte).
  - **Múltiplas celebrações por dia** (`principal: true|false`) — cobre memória facultativa
    × féria e formulários (ex.: 24/12 devolve "Missa da Manhã" e "Missa da Noite").
- **Cobertura verificada:** **2024 em diante** (2023 e anteriores retornam 404; 2027 OK).
  - **2024** ⇒ ciclo **B** (jan–nov) e **C** (Advento/dez).
  - **2025** ⇒ ciclo **C** (jan–nov) e **A** (Advento/dez).
  - **2026** ⇒ ciclo **A** (jan–nov) e **B** (Advento/dez).
  - **Logo, 2024+2025+2026 cobrem A, B e C completos** (inclusive Advento/Natal de dezembro).
- **Limitações:** sem aclamação e sem antífona de ofertório; **não indica nem isola o
  Comum** dos santos (§5.2); dias com vários formulários aparecem parcialmente (ex.: 24/12
  sem a Vigília nem a Aurora); serviço de terceiros (sem SLA) — **coletar uma vez e
  guardar**, nunca consultar em runtime.

### 3.1.1 Cobertura por prioridade (importante)

A fonte devolve **as celebrações que vencem o dia**, não todas as do calendário. Verificado
em 29/09/2026:

- **Solenidade/festa/memória que assume o dia** (domingo substituído por solenidade/festa, ou
  féria substituída por festa/memória) ⇒ **1 celebração** (a principal). Ex.: Imaculada
  08/12/2024 (domingo), SP&Paulo 29/06/2025 (domingo), Todos os Santos 01/11/2026 (domingo),
  São José 19/03/2025 (féria da Quaresma), S. Filipe e Tiago 03/05/2024 (Tempo Pascal).
- **Memória facultativa que coexiste com a féria** ⇒ **2 celebrações** (féria principal +
  memória secundária). Ex.: 03/01/2024 (féria do Natal + Santíssimo Nome de Jesus).
- **Memória que cai no domingo** ⇒ a fonte devolve **só o domingo** (a memória **não** vem).
  O projeto decidiu **exibir** memórias no domingo, mas isso é secundário e a fonte não
  fornece esse texto (**gap conhecido**; opcionalmente buscar a seção "Santo do dia" do
  Pocket Terço).

**Consequência:** a liturgia do dia **suprimido** não existe naquele ano (é o correto
liturgicamente). Como o motor **sempre gera** o dia estrutural (domingo/féria), esse
registro pode ficar **sem `DiaConteudo` naquele ano**. Mitigação:

- Coletar **3 anos**: um domingo suprimido num ano (ex.: `tc-s14-dom` em 2025 por causa de
  SP&Paulo) normalmente **tem conteúdo nos outros anos**.
- O app deve exibir o conteúdo do **dia de maior `ordemDestaque`** (título) e, se ele não
  tiver, **cair para o dia que tiver** — nunca assumir que o dia estrutural tem conteúdo.
- Relatório (§7.3) lista os **dias estruturais sem conteúdo em nenhum ano** = gaps reais.

### 3.2 Pocket Terço — fonte **primária de conteúdo** (HTML) · `pocketterco.com.br/liturgia/DD/MM/AAAA`

Textos **© CNBB**. HTML estático **rico** — mais completo que a API. Estrutura verificada
(29/09/2026):

- Existe **`<main>`**; o miolo é salvo sem scripts/menu/ads.
- Seções rotuladas em `<strong>`: Antífona de entrada · Coleta · Primeira Leitura · Salmo
  Responsorial (refrão + estrofes) · **Aclamação ao Evangelho** · Evangelho · **Antífona do
  Ofertório** · Sobre as Oferendas · **Antífona da Comunhão** · Depois da Comunhão · Homilia
  · Santo do dia.
- **Antífonas com variantes**: entrada e comunhão trazem **Missal _e_ Gradual** em divs
  separadas (`id='antifonaEntradaMissal'/'antifonaEntradaGradual'`; idem comunhão), com
  **latim + vernáculo**. O ofertório vem em bloco único (latim + vernáculo + link do Gradual).
- **Salmo**: refrão + estrofes e o **vídeo (YouTube embed) logo após o salmo** (extraível).
- **`<h1>` resolve a celebração do dia** (féria × memória × solenidade) e aplica a **regra da
  extensão** (nas férias, o Gradual aponta para o domingo). Ex.: 13/08/2024 = "Santa Dulce"
  (memória, com leituras ferais); 16/10/2024 = "4ª feira da 28ª Semana" (féria, memória
  facultativa só no "Santo do dia").
- **`Comum` não é rotulado** (dos Mártires/Virgens/…) → **inferir** por comparação/referência
  e mandar para a **fila de revisão**.
- **Uma celebração por data** (o `<h1>`); a API v3 complementa os dias com **mais de uma**
  (féria + memória; Vigília/Noite).
- **Cobertura desde 01/01/2021** (confirmado).

**Coleta (feita):** o script salva **só o `<main>`** por dia em
`data/liturgia/conteudo/pocketterco-html/YYYY-MM-DD.html` (2021→hoje; ~2.095 dias, ~104 MB,
fora do git), **sem** extrair JSON agora — a estrutura do site mudou entre 2021 e 2026, então
a extração/estruturação é feita na **etapa de análise dia a dia** (§7.6).

- Uso no plano: **fonte primária** de conteúdo (todas as leituras, antífonas com variantes,
  aclamação, ofertório, vídeo); a API v3 segue como **apoio/verificação**.

### 3.3 Direitos autorais

Textos completos **não vão para o git** (§2.3). O artefato canônico distribuído é o **`.db`**
(backup/restore do admin, regra de ouro 9). O JSON coletado fica em
`data/liturgia/conteudo/` (gitignored) como fonte reprocessável local.

## 4. Regras litúrgicas (confirmadas)

Regras de negócio em `docs/calendario-liturgico-brasil.md` §§8–9. Resumo aplicado ao
conteúdo:

| Tipo de dia | Leituras | Salmo | Evangelho | Aclamação | Antífonas | Orações |
|---|---|---|---|---|---|---|
| **Domingo / Solenidade** | **A/B/C** (1ª e 2ª) | A/B/C | A/B/C | A/B/C | entrada **fixa**; comunhão A/B/C só no **Advento/Quaresma** | próprias (fixas) |
| **Féria (2ª–sáb)** | **1ª leitura I/II**; demais próprias | 1º salmo I/II | próprio (não varia) | próprio (não varia) | estáticas (não variam por par/ímpar) | próprias (fixas) |
| **Memória / Festa** | próprio; se sem próprio → férias/Comum | idem | idem | idem | próprio ou Comum | próprias |

- **Ciclo ferial = paridade do ano civil**: ímpar ⇒ **I**, par ⇒ **II**. **Confirmado na
  fonte**: `2ª feira da 34ª Semana` em **2024** = `Ap` (ano II) e em **2025** = `Dn`
  (ano I), com o **mesmo Evangelho** (`Lc 21,1-4`) nos dois — isto é, muda só a 1ª
  leitura/salmo. Portanto `anoParImpar` (ano civil) já é a base correta.
- **A/B/C** = `anoLiturgico(data)` (o ciclo começa no Advento). Ex.: Advento 2024 → C;
  2025 → A; 2026 → B.
- **Advento 17–24/12:** organização **por data fixa** (dias `adv-d17..d24`) — antífonas do
  Ó na aclamação, entrada e comunhão próprias (ver §10). Par/ímpar não afeta antífonas.
- **Formulários de Missa** (Vigília/Noite/Aurora/Dia) já são `DiasLiturgicos` próprios
  (ver §11) — o conteúdo é vinculado ao `slug` de cada formulário.
- **Férias do Tempo Comum/Natal/Páscoa**: **regra da extensão** (repetem antífonas do
  domingo anterior). Guardamos o que a fonte devolve para o dia (duplicado) — simples e sem
  lógica especial no runtime.

## 5. Modelo de dados (aditivo)

### 5.1 `DiaConteudo`

```prisma
model DiaConteudo {
  id         Int      @id @default(autoincrement())
  diaId      Int
  dia        DiasLiturgicos @relation(fields: [diaId], references: [id], onDelete: Cascade)
  diaSlug    String   // espelho estável do slug do dia (chave de sync/paridade)

  ciclo      String   @default("*")  // 'A' | 'B' | 'C' | '*' (= todos/indiferente)
  ferial     String   @default("*")  // 'I' | 'II'      | '*' (= não varia por par/ímpar)
  tipo       String                  // ver enum abaixo
  ordem      Int      @default(0)    // posição/ordem (leituras múltiplas, salmos, opções)
  variante   String   @default("")   // 'longa' | 'breve' | '1'..'7' | 'vigilia' | ...
  referencia String?                 // "Jr 20,10-13"
  titulo     String?                 // "Leitura da Profecia de Jeremias"
  refrao     String?                 // exclusivo do salmo
  texto      String?                 // texto completo (© CNBB) — fica no volume/BD
  textoLatim String?                 // opcional (Pocket Terço; antífonas)
  fonte      String?                 // 'liturgia-diaria-v3' | 'pocketterco' | 'manual'
  fonteId    String?                 // id da celebração na fonte (rastreabilidade)
  observacao String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@unique([diaSlug, ciclo, ferial, tipo, ordem, variante])
  @@index([diaId])
  @@index([diaSlug])
}
```

Em `DiasLiturgicos`: `conteudos DiaConteudo[]`.

**`tipo` (valores):** `leitura`, `salmo`, `evangelho`, `aclamacao`, `sequencia`,
`antifona_entrada`, `antifona_ofertorio`, `antifona_comunhao`, `coleta`, `sobre_oferendas`,
`apos_comunhao`, `extra`.

> **Por que sentinelas `'*'`/`''` e não `NULL`:** o SQLite trata `NULL` como distinto em
> índices únicos, o que impediria o **upsert por chave** (`@@unique`). Usando `'*'` (ciclo/
> ferial) e `''` (variante), a chave composta deduplica corretamente. No app/API, `'*'` é
> traduzido para "serve a todos / não se aplica".
>
> **Ordem das leituras:** `tipo='leitura'` + `ordem` (1 = 1ª leitura, 2 = 2ª…; a Vigília
> Pascal chega a 7 leituras + Epístola). `tipo='salmo'` usa a mesma `ordem` do seu canto.
> `tipo='extra'` usa `titulo` (Exulte, bênção do fogo, anúncio do Natal).
>
> **Como os três casos se representam:**
> - **Liturgia única** (santos/festas/memórias e itens fixos de qualquer dia: antífona de
>   entrada, ofertório, orações) → `ciclo='*'`, `ferial='*'`. **Não varia por ano.**
> - **Domingo/solenidade** (1ª/2ª leitura, salmo, evangelho, aclamação; comunhão no
>   Advento/Quaresma) → uma linha por `ciclo='A'|'B'|'C'`.
> - **Féria** (1ª leitura + salmo) → uma linha por `ferial='I'|'II'`; o restante `'*'`.
>
> **Referência e texto** ficam em colunas próprias (`referencia`, `titulo`, `refrao`,
> `texto`) — sem problema em guardar os dois; o `texto` é o campo completo (© CNBB).

### 5.2 Comuns (fase 2 — modelar agora, popular depois)

```prisma
model Comum {
  id        Int     @id @default(autoincrement())
  slug      String  @unique  // comum-martires, comum-virgens, comum-pastores...
  nome      String
  tipo      String?          // agrupamento/ordem
  conteudos?                 // decidir: ComumConteudo (ver abaixo) ou reusar DiaConteudo
  dias      DiaComum[]
  cantos    CantoComum[]
}
model DiaComum {                 // N:N dia × Comuns aplicáveis
  diaId   Int
  comumId Int
  ordem   Int @default(0)
  @@id([diaId, comumId])
}
model CantoComum {               // canto × Comum (análogo a CantoDia)
  cantoId  Int
  comumId  Int
  anos     String @default("[]")  // A/B/C
  paridade String @default("[]")  // ['par','impar']
  @@id([cantoId, comumId])
}
```

O conteúdo do Comum pode usar `DiaConteudo` (seção 5.1) ancorado a um dia sintético
(ou uma tabela `ComumConteudo` equivalente). **Decisão adiada** para a fase 2.

> **A fonte NÃO indica o Comum (verificado 29/09/2026):** nem a API v3 nem o Pocket Terço
> dizem qual Comum se aplica. A API devolve apenas `id/liturgia/cor/principal/oracoes/
> antifonas/leituras` — isto é, os textos (possivelmente já resolvidos do Comum), mas
> **sem informar** se é "Comum dos Mártires", "das Virgens", "dos Pastores" etc. Logo o
> **Comum tem de ser registrado por nós** (não vem da coleta). Fase 2:
> **(a)** guardar o(s) Comum(ns) no dia — via **`DiaComum` (N:N, recomendado**, pois um dia
> pode usar mais de um, ex.: mártir virgem) **ou** uma coluna `DiasLiturgicos.comuns`
> (JSON de slugs, no padrão do projeto);
> **(b)** definir uma **fonte para alimentar** esse vínculo (Missal Romano / Comum dos
> Santos da CNBB) e um script de sync dedicado.

### 5.3 Campos do canto (fase 2)

- `CantoDia` ganha **`paridade`** (JSON `['par']|['impar']`, vazio = ambos), análogo a
  `anos`; a tela do dia filtra também por `anoParImpar(data)`.
- `CantoComum` (acima) para o canto aparecer nos dias que usam um Comum.

### 5.4 Migration

- `add_dia_conteudo` (tabela `DiaConteudo` + relação). Aditiva, sem backfill.
- `add_comum_e_canto_paridade` (fase 2). `CantoDia.paridade` com default `"[]"`.

## 6. Sincronização (padrão `db:sync`)

Espelha o padrão de `docs/liturgia/dias-liturgicos.csv` → `db:sync`, mas os **textos** ficam
fora do git (`data/liturgia/conteudo/` — §2.3).

### 6.1 Dataset canônico (duas camadas)

Como o projeto decide **não versionar os textos completos** (§2.3), a base se divide em:

- **`docs/liturgia/dias-conteudo.csv`** (**commitado**) — **estrutura/referências**, sem
  `texto`: `dia_slug,ciclo,ferial,tipo,ordem,variante,referencia,titulo,refrao,fonte,observacao`.
  É o **arquivo base** análogo a `dias-liturgicos.csv`: diffável e fonte de verdade da
  **estrutura** (o que existe, em que ordem, em que ciclo). Gerado por `normalizar-conteudo.ts`.
- **`docs/liturgia/dias-conteudo-textos.json`** (**versionado** — decisão 29/09) — mapa
  `chave → { texto, textoLatim }` (© CNBB), para popular PROD junto do CSV. (O HTML bruto do
  Pocket Terço permanece em `data/` como insumo.)
- (Opcional) **`prisma/referencia-dia-conteudo.ts`** gerado do CSV (estrutura, sem texto),
  espelhando `referencia-dias-liturgicos.ts`, caso um dia o sync precise rodar no container.

`db:sync-conteudo` **funde as duas camadas** (CSV = estrutura + JSON = textos) e faz o
upsert. Para **correções futuras** basta editar o CSV (estrutura/referências) e/ou o
`textos.json` (texto) e rodar o sync — não-destrutivo por chave. Se um dia se preferir
reproduzibilidade total em repo privado, é só incluir o campo `texto` no CSV.

**Passos da sincronização:**

1. **`db:sync-conteudo`** (`scripts/sync-dia-conteudo.ts`): lê `docs/liturgia/dias-conteudo.csv`
   (estrutura) + `data/liturgia/conteudo/textos.json` (texto), resolve **`diaSlug → dia.id`**
   e faz **upsert não-destrutivo** pela chave `[diaSlug, ciclo, ferial, tipo, ordem, variante]`
   (grava `diaId` e `diaSlug` juntos). Nunca deleta por padrão.
2. **`--prune`** (opcional): remove linhas de conteúdo que não constam do dataset, após
   relatório e confirmação (para limpar conteúdo que saiu da fonte).
3. **Dry-run/relatório**: imprime totais (inseridos/atualizados/inalterados/órfãos de slug)
   antes de gravar.
4. **Produção:** o `.db` populado é o artefato (backup/restore). Como os scripts de coleta
   usam o motor (`server/utils/liturgical-calendar.ts`), eles são **dev-local**; o estágio
   `production` do `Dockerfile` **não copia `server/`**. Se no futuro quisermos rodar o sync
   no container, adicionar `COPY --from=base /app/server/utils ./server/utils` e colocar o
   dataset no volume. Por ora: rodar local → subir o `.db`.

## 7. Pipeline de coleta e normalização (dev-local)

Scripts em `scripts/` (executados via `tsx`, como os demais). Entrada/saída em
`data/liturgia/conteudo/` (gitignored). Etapas:

### 7.1 `coletar-liturgia-api.ts` — API v3

- Percorre **2024-01-01 → 2026-12-31** (opcional 2027) e salva o JSON bruto em
  `data/liturgia/conteudo/api/YYYY-MM-DD.json` (resume-safe: pula existentes).
- Throttle (ex.: 300–500 ms/req) e tolerância a 404/erro (registra em log/relatório).
- Guarda `id`/`liturgia`/`cor`/`principal` para o mapeamento.

### 7.2 `coletar-pocketterco.ts` — Pocket Terço (HTML do `<main>`) · ✅ feito

- **2021-01-01 → hoje** (default `--de 2021-01-01 --ate <hoje>`), `--conc N` (concorrência,
  default 4) e `--delay ms`; resume-safe; salva o **`<main>` limpo** (sem scripts/estilos) em
  `data/liturgia/conteudo/pocketterco-html/YYYY-MM-DD.html`.
- **Não** extrai JSON nesta etapa: a extração/estruturação é feita na **análise dia a dia**
  (§7.6), porque a estrutura do site variou entre 2021 e 2026.
- Resultado: **2.095 dias** (~104 MB).

### 7.3 `normalizar-conteudo.ts` — consolidação e derivação de ciclos

Para **cada data**:
1. Resolve os dias do BD pela data (motor: `obterQueryDiaLiturgico`/`Calendario`; gera o ano
   se preciso) → candidatos com `slug`, `nome`, `ordemDestaque`, `grau`.
2. **Mapeia cada `celebracao` da fonte → `diaSlug`**:
   - 1 celebração → dia de **maior `ordemDestaque`** (título), salvo regra de nome.
   - Heurísticas de nome normalizado (ex.: "2ª feira da 34ª Semana do Tempo Comum" →
     `tc-s34-seg`; "Santa Dulce Lopes Pontes, Virgem, Memória" → `santa-dulce-lopes-pontes`).
   - `principal` da fonte ajuda a escolher o título.
   - **Tabela de overrides manual** em `data/liturgia/conteudo/mapeamento.json`
     (`data + liturgia-da-fonte → diaSlug`), para os casos ambíguos e formulários
     (24/12: "Missa da Manhã" → `adv-d24`; "Missa da Noite" → `natal-noite`).
3. **Deriva `ciclo`/`ferial` do ano** da data (`anoLiturgico`/`anoParImpar`):
   - Compara as ocorrências do **mesmo `diaSlug`** nos 3 anos:
     - conteúdo idêntico nos 3 → gravado uma vez com `ciclo='*'`/`ferial='*'`;
     - divergente por ano dominical → três linhas `A`,`B`,`C`;
     - divergente por paridade (férias) → linhas `I`/`II`.
   - Isto **deduz automaticamente** onde o ciclo importa (e valida 2024×2026, ambos
     ferial II, para detectar divergências).
4. **Funde** os campos do Pocket Terço (`aclamacao`, `antifona_ofertorio`, latim).
5. **Confronta com as regras** (§4): avisa se uma leitura ferial vier fora de I/II, se
   antífonas ferais variarem, etc.
6. Emite o **dataset em duas camadas** (§6.1):
   - `docs/liturgia/dias-conteudo.csv` (estrutura/referências, **commitado**);
   - `data/liturgia/conteudo/textos.json` (textos © CNBB, **gitignored**);
   - `data/liturgia/conteudo/relatorio.md` com: dias **não mapeados**, **sem aclamação**,
     **dias estruturais sem conteúdo em nenhum ano** (gaps reais) e **divergências** entre as
     fontes — inclui pendências de formulário (ex.: Vigília/Aurora do Natal, memória no
     domingo).

> **Leituras ferais × próprias (regra descoberta/implementada):** em dia de semana,
> memórias/festas geralmente usam o **lecionário feral** (varia por dia da semana e ciclo
> I/II); algumas têm **leituras próprias** (ex.: Anjos da Guarda, N. Sra. do Rosário). O
> normalizador decide **por celebração**: se as leituras **variam** entre os anos coletados →
> ferais (roteadas para a **féria estrutural** `tc-sNN-x`); se **estáveis** → próprias (ficam
> na celebração). Leituras **diretas** da féria/domingo têm **precedência** sobre as
> roteadas. Casos ambíguos vão para o relatório de **conflitos** para curadoria (na amostra
> out–dez: 51 de 1.350 linhas).

### 7.4 `db:sync-conteudo` — gravar no BD

Conforme §6. Depois: inspecionar em `/dia/[data]` e no admin.

### 7.5 Cobertura e esforço

- **Pocket Terço (feito):** 2.095 dias (2021→hoje), `--conc 4`, ~104 MB, **0 erros**.
- **API v3 (feito):** 2024–2026 (~1.096 dias) para apoio/verificação e ciclos A/B/C.
- Dias com formulários faltantes na fonte (Vigília/Aurora do Natal) entram no **relatório**
  para complemento manual/consulta em outra fonte.

### 7.6 Análise assistida dia a dia (etapa posterior — parser **assistido**, não script fixo)

> ⚠️ **VIGENTE (09/10/2026):** esta é a abordagem ativa. O processo operacional completo,
> autossuficiente para retomar em nova sessão, está em
> **[`../liturgia/conteudo/INSTRUCOES.md`](../liturgia/conteudo/INSTRUCOES.md)** (+ ledger
> [`conteudo/PROGRESSO.md`](../liturgia/conteudo/PROGRESSO.md)). Diferenças em relação ao
> texto abaixo: o canônico é **um JSON por dia litúrgico**
> (`docs/liturgia/conteudo/dias/<slug>.json`), não o CSV; o schema ganhou `DiaConteudo.slot`
> (identificador semântico) e os tipos `canto`/`oracao`; a extração vai **do mais recente ao
> mais antigo**, **10 dias por etapa**, com ledger. O texto de 2026-09-29 abaixo fica como
> referência histórica.

> O `<main>` de cada dia já está salvo (2021→hoje). Como a estrutura do site mudou entre
> 2021 e 2026, a extração/estruturação **não** é um parser rígido: é feita **lendo dia a dia**
> (assistida por IA), decidindo com base nas regras e no calendário local, e **alimentando o
> arquivo central** (`docs/liturgia/dias-conteudo.csv`) + textos no volume.

Para cada `YYYY-MM-DD`:
1. Ler `data/liturgia/conteudo/pocketterco-html/YYYY-MM-DD.html` e extrair **todas** as
   seções/estilos do dia: antífonas (entrada/comunhão: **Missal + Gradual**, com latim;
   ofertório: latim + vernáculo), leituras, salmo (refrão + estrofes + **vídeo**), aclamação,
   orações, extras.
2. Cruzar com o **`<h1>`** (celebração do dia) e com os **dias do `Calendario` local** na
   data. Se houver mais de um dia, decidir a qual pertence cada item (féria × memória ×
   solenidade × domingo × móvel), usando a **mesma data em outro ano** e **outras fontes**
   (ex.: Missal/CNBB) para provar. Aplicar a **regra da extensão** (férias repetem antífonas
   do domingo) e a regra de **17–24/12 por data fixa**.
3. Sinalizar **possível Comum** (texto de antifona compartilhado por vários santos) → fila de
   revisão.
4. Gravar no dataset (`docs/liturgia/dias-conteudo.csv`, sem texto) + `textos.json` (volume),
   com `fonte`/`observacao`.
5. Relatório por lote: não mapeados, conflitos reais, pendências (Vigília/Aurora, Comum).

> **Tarefas futuras registradas (fazer depois, dados já ficam disponíveis):**
> - **Canto do Salmo** por dia: `nome` = "Salmo - Sl X(Y) [refrão]", `fonteBiblica` =
>   referência + refrão, `cifra` = texto puro do salmo, `artistas` = `["Somente letra"]`,
>   `momentos` = `["Salmo"]`, vinculado ao dia (anos A/B/C; paridade I/II). Dedup por
>   referência+refrão (recomendado). Exige `CantoDia.paridade` (fase 2).
> - **Canto da Aclamação** seguindo a mesma ideia, vinculado ao dia correspondente.
> - Detalhes/regras finais a decidir quando a tarefa for executada.

### 7.7 Formato canônico do conteúdo do Pocket Terço (mapeamento → `DiaConteudo`)

| Conteúdo PT | `tipo` | `variante` | Observação |
|---|---|---|---|
| Antífona de entrada — Missal | `antifona_entrada` | `missal` | vernáculo em `texto` |
| Antífona de entrada — Gradual | `antifona_entrada` | `gradual` | latim em `textoLatim`; vernáculo em `texto` |
| Antífona da comunhão — Missal/Gradual | `antifona_comunhao` | `missal`/`gradual` | idem |
| Antífona do ofertório | `antifona_ofertorio` | `''` | latim em `textoLatim`, vernáculo em `texto` |
| Leituras / Evangelho | `leitura`/`evangelho` | `''`/`longa`/`breve` | `ordem` 1..n |
| Salmo | `salmo` | `''` | `refrao` + `texto` (estrofes); **vídeo** guardado para o futuro canto |
| Aclamação | `aclamacao` | `''` | verso + referência |
| Coleta / Sobre as oferendas / Depois da comunhão | `coleta`/`sobre_oferendas`/`apos_comunhao` | `''` | |

- **Ancoragem:** prender o conteúdo ao **dia de maior `ordemDestaque`** (título) da data; se o
  **`<h1>` do PT divergir**, encaminhar para revisão. Aplicar as dimensões empíricas
  (ciclo A/B/C; ferial I/II) como no §7.3.
- **Possível Comum:** quando a mesma antífona/oração aparecer para **vários santos**, marcar
  como provável Comum → fila de revisão (não gravar como próprio sem confirmação).
- **Vídeo do salmo:** campo novo a definir quando implementar o **canto do Salmo** (tarefa
  futura registrada no §7.6).

> **Extração ✅ (2021→hoje):** `scripts/extrair-pocketterco.ts` gerou JSON rico dos **2.098
> dias** (`data/liturgia/conteudo/pocketterco-json/`), tolerante às variações de estrutura:
> entrada ~365/ano, leituras ~365/ano, salmo ~365/ano (refrão+estrofes+vídeo), aclamação
> ~357–362/ano (2021: 305 — formato antigo `<b>V./R.</b>` e Quaresma). Antífonas com
> variantes **Missal/Gradual** + latim capturadas.

> **Próxima etapa:** `normalizar-pocketterco.ts` — consolida esses JSONs no dataset canônico
> (associação ao dia-título, dimensões empíricas A/B/C e I/II, flag de provável Comum),
> **substituindo** o conteúdo vindo da API onde o PT for mais completo (§7.7), e grava
> `docs/liturgia/dias-conteudo.csv` + `dias-conteudo-textos.json` (versionados).

## 8. API

- **Leitura pública:** nova rota `GET /api/dia/conteudo?data=YYYY-MM-DD`.
  - Calcula `anoLiturgico(data)` e `anoParImpar(data)`; busca `DiaConteudo` dos dias da data
    e filtra `ciclo ∈ {anoData, '*'}` e `ferial ∈ {paridade, '*'}` (o registro específico
    tem precedência sobre o universal quando ambos casam).
  - Devolve os itens **ordenados** (por `dia`/`ordemDestaque` e por `tipo`+`ordem`), com
    `diaId`/`nome` do dia, seções prontas para a UI e um resumo (ciclo/paridade).
  - Não incluir no `/api/dia/cantos` (evita engordar o payload); a página busca em paralelo.
- **Admin (escrita, `requireAuth`):** `server/api/admin/dia-conteudo/`
  (`index.get`/`index.post`/`[id].put`/`[id].delete`), filtro por `diaId`/`slug`; grava
  `diaSlug` a partir do dia informado.

## 9. UI

### 9.1 Público — `/dia/[data]`, coluna "Liturgia do dia"

(hoje só badges + link Pocket Terço) Renderizar seções na ordem litúrgica — Antífona de
entrada · Coleta · 1ª Leitura · Salmo (refrão destacado) · Aclamação (aleluia + verso) ·
Evangelho · 2ª Leitura/Sequência (quando houver) · Antífona do ofertório · Sobre as
oferendas · Antífona da comunhão · Depois da comunhão · Extras. Badges de **A/B/C** e
**Par/Ímpar** (já existem). Referência copiável; sanfoninha/colapsável; manter o link do
Pocket Terço. Exibe o conteúdo do **dia de maior `ordemDestaque`** com fallback para o dia
que tiver (ver §3.1.1).

> **Implementado (30/09):** o bloco lateral passou a ser **mesclado por prioridade** (`mesclado`
> na API) e o conteúdo principal ganhou **abas Cantos | Liturgia**. No bloco lateral aparecem
> **antífonas (texto)**, **salmo (referência + refrão)**, **aclamação (texto)** e
> **leituras/evangelho (só referência)**; **orações não aparecem** ali. A aba **Liturgia** mostra
> o conteúdo **completo, sem expansores**. O seletor de celebração foi removido.

### 9.2 Admin — formulário do dia (`/admin/dias/[id]`), seção "Conteúdo litúrgico"

Cada `DiasLiturgicos` é **um** cadastro (féria/domingo/santo **ou** um formulário de Missa),
então cada formulário edita **somente o seu** conteúdo. Para não poluir, **não** se mostram
todos os campos de todos os ciclos: usam-se **abas contextuais**.

**Abas de variante** (só aparecem as que fazem sentido para o dia):

| Aba | Quando aparece | `ciclo`/`ferial` gravados |
|---|---|---|
| **Único (todos)** | sempre | `ciclo='*'`, `ferial='*'` |
| **Ciclo A / B / C** | domingo/solenidade (ou se já houver conteúdo A/B/C) | `ciclo='A'/'B'/'C'` |
| **Ferial I / II** | féria de 2ª–sáb (ou se já houver conteúdo I/II) | `ferial='I'/'II'` |

- **Santo / memória / festa (liturgia única):** só a aba **Único** — tudo `*`, **não varia
  por ano**. É o caso mais simples; o formulário abre limpo e enxuto.
- **Domingo/solenidade:** `Único` (entrada fixa, orações; comunhão fixa no Tempo Comum) +
  `A`/`B`/`C` (1ª/2ª leitura, salmo, evangelho, aclamação; comunhão no Advento/Quaresma).
- **Féria:** `Único` (evangelho, aclamação, antífonas, orações) + `I`/`II` (1ª leitura + salmo).
- **Formulários de Missa** (Vigília/Noite/Aurora/Dia) são dias separados → cada um com sua
  própria seção/abas.

**Dentro de cada aba**, os itens seguem a **ordem litúrgica** e cada um tem:
`tipo` (select) · `ordem` (1ª/2ª leitura, salmo n, quando houver mais de um) ·
`referencia` · `titulo` · `refrao` (só salmo) · **`texto`** (textarea) · `variante`
(longa/breve…) · `observacao`. **Referência e texto são salvos em colunas próprias.**
Ações: **Adicionar item**, **Duplicar**, **Remover** e **Aplicar a…** (copiar de A → B/C, ou
"marcar como Único" gravando `*`).

**Resumo/cobertura** no topo da seção: listagem read-only (variante × tipo) com destaque de
gaps (ex.: "Ciclo B: falta o Salmo; Ferial I: falta 1ª Leitura"), para ver de relance o que
está preenchido e o que falta.

- **Listagem `/admin/dias`:** coluna/ícone de **cobertura** (ex.: "A/B/C ✓", "I/II —") e
  filtro "com/sem conteúdo", para achar dias pendentes.
- **Preview:** link "ver no site" → `/dia/[data]` (data de exemplo do ciclo) para conferir o
  resultado final.
- Reaproveitar `RemoteSelect`, `ConfirmDialog`, `BaseModal`, `useAppToast` e as classes
  globais de UI (`main.css`).
- **Alternativa de layout** (se preferirem): **matriz** linhas = tipo/ordem, colunas =
  Único/A/B/C/I/II. Compacta para conferência, porém ruim para textos longos — por isso a
  recomendação é **abas + lista por seção**.

### 9.3 Cantos

Avaliar `Preces` em `MOMENTOS` (§ roadmap) — independente deste plano.

## 10. Advento 17–24/12 e antífonas (já ancorado)

- Dias fixos `adv-d17..adv-d24` já existem no dataset/motor (implementados). O conteúdo
  (antífonas do Ó na aclamação, entrada/comunhão) será cadastrado nesses `slug`s, com
  `ciclo='*'` e `ferial='*'` (não variam).
- Cantos com a letra da antífona vinculam-se ao dia fixo via `CantoDia` (`anos=[]`).

## 11. Formulários de Missa (Vigília/Noite/Dia)

- Já modelados como `DiasLiturgicos` próprios (`natal-noite`, `natal-vigilia`,
  `natal-aurora`, `natal-do-senhor`, `pentecostes-vigilia`, `epifania-vigilia`, vigílias de
  solenidades — ver `docs/calendario-liturgico-brasil.md` §9).
- O conteúdo é vinculado ao `slug` de cada formulário. O mapeamento da fonte para os
  formulários (ex.: 24/12 "Missa da Manhã" → `adv-d24`, "Missa da Noite" → `natal-noite`)
  fica na tabela de overrides (§7.3).
- Pendente (etapa futura): **seletor de celebração** no dia (troca o título/conteúdo entre
  os formulários disponíveis).

## 12. Fases de execução

> **Status:** iniciado em 2026-09-29. ✅ feito · 🔶 parcial.

1. ✅ **Schema:** migration `20260929223204_add_dia_conteudo`; `DiasLiturgicos.conteudos`.
2. ✅ **Coleta:** API v3 2024–2026 (`npm run liturgia:coletar`) + **Pocket Terço `<main>`
   2021→hoje** (`scripts/coletar-pocketterco.ts`, 2.095 dias, ~104 MB) concluídas.
3. 🔶 **Normalização (API v3):** `normalizar-conteudo.ts` ✅ (mapeia `diaSlug`, deriva
   ciclo/ferial empiricamente, roteia ferais × próprias, ferramenta de conflitos, gera
   CSV/textos/relatório). Falta: **overrides de mapeamento** (ex.: 24/12 Vigília/Aurora) e
   curadoria dos conflitos.
3b. ✅ **Pocket Terço (fonte primária) → canônico:** coletor (`<main>` 2021→hoje), extrator
   (`pocketterco-json/`, tolerante às eras) e `normalizar-pocketterco.ts` (associa ao
   dia-título, deriva A/B/C e I/II, antífonas em linhas `missal`/`gradual`, salmo, aclamação).
   Grava **`docs/liturgia/dias-conteudo.csv`** + **`dias-conteudo-textos.json`** (versionados)
   e **`conteudo-faltantes.csv`** (151 dias sem liturgia). Pendente: **revisar na fila** os 114
   conflitos de leitura + 40 mismatches (`data/liturgia/conteudo/pt/relatorio.md`) e decidir a
   fonte dos faltantes (vigílias/formulários, férias estruturais duplicadas, memórias
   facultativas). A API v3 deixou de ser a fonte do canônico (apoio/verificação).
4. ✅ **Sync:** `db:sync-conteudo` (CSV + `textos.json` → `DiaConteudo`; `--prune` opcional).
5. ✅ **API:** `GET /api/dia/conteudo` (público, filtra ciclo/ferial, ordena e devolve os dias
   com conteúdo) + `GET/PUT /api/admin/dia-conteudo` (bulk por dia, com prune).
6. ✅ **UI:** `/dia/[data]` — bloco "Liturgia do dia" **mesclado por prioridade** (antífonas/
   salmo/aclamação com texto; leituras/evangelho só referência; orações fora) e conteúdo
   principal em **abas Cantos | Liturgia** (aba Liturgia completa, sem expansores);
   `/admin/dias` — seção **"Conteúdo litúrgico"** no modal, com **abas Único/A·B·C/I·II**,
   adicionar/remover item e salvamento junto do dia.
7. ⬜ **Validação/refino:** §13; rodar coleta completa, Pocket Terço (aclamação/ofertório),
   overrides e curadoria dos conflitos; atualizar `docs/estado-atual.md`, `docs/api/*`,
   `docs/banco-de-dados.md`.
8. ⬜ **(Fase 2)** Comuns (`Comum`/`DiaComum`/`CantoComum`) + `CantoDia.paridade` + vínculo do
   canto ao Comum; `Preces` em `MOMENTOS`.

### 12.1 Como rodar (dev, dentro do container)

```bash
# 1) coletar a fonte (pode rodar na máquina; usa só HTTP)
npx tsx scripts/coletar-liturgia-api.ts            # 2024-01-01 a 2026-12-31 (resume-safe)
# 2) normalizar (precisa do Prisma/Calendario)
docker compose -f docker-compose.dev.yml exec app npm run liturgia:normalizar
# 3) gravar no banco (upsert; --prune remove o que saiu do dataset)
docker compose -f docker-compose.dev.yml exec app npm run db:sync-conteudo
```

## 13. Validação

- **Dias-chave:** um domingo do Tempo Comum nos 3 ciclos (A/B/C) — conferir 1ª/2ª leitura,
  salmo, Evangelho e antífonas; uma **féria** em ano **par (II)** e **ímpar (I)** — conferir
  que só 1ª leitura/salmo mudam; **Advento 17–24/12** (antífonas do Ó); **Vigília Pascal**
  (7 leituras + Exulte); **24/12** (féria + Noite) e **25/12** (Aurora + Dia); **Finados**
  (variantes).
- **Cobertura × prioridade:** confirmar que dias suprimidos (ex.: domingo substituído por
  solenidade) **não** dependem de conteúdo próprio — o app exibe o do dia titular; e que o
  relatório **não** acusa gap para dias que têm conteúdo em **ao menos um** dos 3 anos.
  Conferir um caso de **memória facultativa com féria** (2 celebrações mapeadas) e um de
  **memória no domingo** (gap conhecido).
- **Cruzamento:** ≥ 2 fontes nos dias-chave; registrar `fonte`/`observacao`; divergências
  viram pendência (não gravar).
- **Testes leves:** `npm run test:liturgical` e `npm run test:regras-cantos` (garantir que
  nada do calendário/cantos regrediu); `npm run build` ao final.
- **Conferência visual:** `/dia/[data]` em datas representativas (domingo A/B/C, féria
  I/II, Natal, Páscoa).

## 14. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| API de terceiros instável/sem SLA | Coleta **única** e armazenamento local; nunca consultar em runtime; JSON bruto preservado para reprocessar |
| Perda de referência na sincronização | Chave de sync por **`diaSlug`** + `diaId` para leitura (§2.1); upsert não-destrutivo por padrão |
| `NULL` quebrar unique/upsert no SQLite | Sentinelas `'*'`/`''` (§5.1) |
| Direitos autorais (© CNBB) | Textos completos só no volume/BD; repo sem texto integral (§2.3) |
| Mapeamento fonte → `diaSlug` ambíguo | Relatório de não mapeados + tabela de overrides manual (§7.3) |
| Formulários ausentes na fonte | Relatório dedicado; complemento manual/outra fonte (§7.3, §11) |
| Scripts importam `server/utils` (não copiado em prod) | Scripts de coleta **dev-local**; `.db` é o artefato; opcional copiar `server/utils` no Dockerfile (§6.4) |
| Grande volume de requisições | Throttle + resume-safe + janela 2024–2026 (~2.200 req) |

## 15. Fora de escopo (por ora)

- **Comuns** e vínculo do canto ao Comum / por paridade (`CantoDia.paridade`,
  `CantoComum`) — **fase 2**.
- **Seletor de celebração** no dia (Vigília/Noite/Dia) — etapa futura.
- Novo momento `Preces` — item separado do roadmap.
- Importação/uso do conteúdo na `/lista` e no `.docx`.

## 16. Referências

- Regras: `docs/calendario-liturgico-brasil.md` (§§4, 8, 9), `docs/calendario-liturgico.md`.
- Fonte primária: API `liturgia-diaria` v3 — `https://liturgia.up.railway.app/v3/`
  (`github.com/Dancrf/liturgia-diaria`, doc `docs/v3/README.md`).
- Complemento/verificação: `https://pocketterco.com.br/liturgia/DD/MM/AAAA` (textos © CNBB)
  e `docs/liturgia/verificacao-cnbb-pocketterco.md`.
- Modelo de dias: `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md` (§15).
