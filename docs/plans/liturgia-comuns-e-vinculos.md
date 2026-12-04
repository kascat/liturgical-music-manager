# Plano — Liturgia, Comuns e vínculos de cantos (implementação limpa)

**Status:** 🔶 **estrutura implementada em 2026-11-24** (schema, importador/validador, API e
bloco na tela do dia) com **amostra de 28 dias + 7 Comuns = 399 itens**. O conteúdo completo
ainda **não foi revisado/importado**; a importação em massa fica para depois da revisão.
**Próxima etapa:** revisão completa dos cantos dos lotes 33º/Cristo Rei — ver
[`cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md`](cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md).
**34ª semana/santos:** ver [`liturgia-santos-34-semana.md`](liturgia-santos-34-semana.md).
**Modo “Missa do dia”:** sem `dia`, a API mistura antífonas/orações do principal com leituras da féria (memória obrigatória); com `dia`, mostra só a liturgia própria.
**Objetivo:** deixar o sistema 100% pronto para importar a liturgia por dia, os Comuns e os
conteúdos especiais (Vigília Pascal etc.), com os cantos vinculados corretamente — e só então
retomar os cadastros em massa.
**Base:** documentação e curadoria da branch `liturgia-vinculada-ao-dia` + decisões já travadas em
`docs/liturgia/arquitetura-conteudo-liturgico.md`.

> **Regra desta entrega:** estrutura aprovada e implementada; **o conteúdo só será importado
> em massa após revisão**. O que está no banco é uma **amostra de validação** (ver
> [`liturgia-conteudo-local.md`](liturgia-conteudo-local.md)).

---

## 1. Fontes de verdade consultadas

| Assunto | Fonte |
|---|---|
| Datas, precedência, transferências, formulários | [`docs/calendario-liturgico-brasil.md`](../liturgia/calendario-liturgico-brasil.md) §8–§9 |
| Modelo, motor, Comuns, decisões travadas | [`docs/liturgia/arquitetura-conteudo-liturgico.md`](../liturgia/arquitetura-conteudo-liturgico.md) |
| Vocabulário de `slot`/`tipo` e extração | [`docs/liturgia/conteudo/INSTRUCOES.md`](../liturgia/conteudo/INSTRUCOES.md) + [`CHAVES.md`](../liturgia/conteudo/CHAVES.md) |
| JSON v3 (proveniência, `forma`, `contexto`, `faltantes`) | [`docs/liturgia/curadoria-multifonte/MODELO-DADOS.md`](../liturgia/curadoria-multifonte/MODELO-DADOS.md) + [`MAPA-IMPORTACAO.md`](../liturgia/curadoria-multifonte/MAPA-IMPORTACAO.md) |
| Regras dos Comuns/plural | [`regras/15-comuns-regras-missal.md`](../liturgia/curadoria-multifonte/regras/15-comuns-regras-missal.md), [`05`](../liturgia/curadoria-multifonte/regras/05-comuns-hierarquia.md), [`06`](../liturgia/curadoria-multifonte/regras/06-comuns-multiplos-santos.md) |
| Estado/cobertura e pendências | [`ESTADO.md`](../liturgia/curadoria-multifonte/ESTADO.md), [`PENDENCIAS.md`](../liturgia/curadoria-multifonte/PENDENCIAS.md), [`conteudo/PENDENCIAS.md`](../liturgia/conteudo/PENDENCIAS.md) |
| Plano anterior (histórico) | [`conteudo-liturgico-por-dia.md`](conteudo-liturgico-por-dia.md), [`conteudo-liturgico-faltantes.md`](conteudo-liturgico-faltantes.md) |
| Reconstrução do código | [`docs/liturgia/NOTAS-REFAZER-CODIGO.md`](../liturgia/NOTAS-REFAZER-CODIGO.md) |

---

## 2. Estado real (importante)

- A branch tem a **documentação/curadoria** e os **JSONs canônicos** (v2 em
  `docs/liturgia/conteudo/dias` + `comuns`; v3 em `docs/liturgia/curadoria-multifonte/dados`).
- A implementação limpa **já foi feita** (schema `DiaConteudo`/`CantoConteudo`, Comuns,
  `categorias`, motor/resolver, API, UI, importador/validador). O código experimental antigo
  segue só como referência em `docs/liturgia/referencia-codigo/`.
- O banco local **tem** `DiaConteudo` (399 itens), 7 Comuns, **141 `CantoConteudo`** e
  **395 cantos**, além de `naoListar`/`paridades`. A 34ª semana (6 dias) foi importada.
- A branch já **incorporou a `main`** (merge `17fbd94`) e está pronta para a revisão dos cantos.
- O plano anterior falava em 7.226 itens/505 dias, mas isso é de um **banco de referência** que não
  está no DB local. A importação em massa continua pendente; a amostra atual é de 28 dias + 7 Comuns.
- Os textos integrais estão versionados hoje; a licença ainda é **pendência aberta** (#3/#25).
  Decidir antes de publicar/redistribuir.

---

## 3. Decisões de arquitetura (recomendadas)

> Marcar ✅ quando aprovado. As alternativas ficam registradas para não se perder o histórico.

### 3.1 Modelo de conteúdo

Adotar o modelo do `arquitetura-conteudo-liturgico.md` + campos do `MODELO-DADOS.md` v3:

```prisma
model DiasLiturgicos {
  // ...campos atuais...
  categorias         String  @default("[]") // JSON: slugs de Comuns
  nomeLiturgicoCurto String?                // substitui (Nome)/(N.) em runtime
  conteudos          DiaConteudo[]
}

model DiaConteudo {
  id            Int      @id @default(autoincrement())
  diaId         Int
  dia           DiasLiturgicos @relation(fields: [diaId], references: [id], onDelete: Cascade)
  diaSlug       String

  slot          String   // papel litúrgico (antifona_entrada, salmo_1, extra_exulte...)
  tipo          String   // classe (leitura, salmo, canto, oracao, antifona_*, extra...)
  ordem         Int      @default(0)
  opcao         Int      @default(0) // alternativa dentro do slot|fonte|ordem
  variante      String   @default("") // fonte: missal|gradual|gradual_simplex|''
  uso           String   @default("") // ad_libitum|''
  forma         String   @default("") // longa|breve|''
  contextoTempo String   @default("") // pascal|''

  ciclo         String   @default("*") // A|B|C|*
  ferial        String   @default("*") // I|II|*

  referencia    String?
  titulo        String?
  refrao        String?
  texto         String?
  textoLatim    String?
  fonte         String?
  fonteId       String?
  observacao    String?

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@unique([diaSlug, ciclo, ferial, slot, variante, ordem, opcao, forma, contextoTempo])
  @@index([diaId])
  @@index([diaSlug])
}
```

**Decisões:**
- `variante` = **fonte** (`missal|gradual|gradual_simplex|''`); “opção” vai em `opcao` e
  `ad libitum` em `uso`. (Decisão já travada em `arquitetura` §9.)
- `forma` (`longa|breve`) e `contextoTempo` (`pascal|''`) entram na **chave única**.
- Sentinela `'*'`/`''` — **nunca `NULL`** em campos de chave (SQLite).
- `fonte`/`fontes`/`evidencias`/`status`/`cobertura`/`faltantes`/`divergencias` ficam no **JSON**
  como auditoria; o BD guarda o conteúdo final + `fonte`/`observacao` (v1). Persistir proveniência
  em tabelas é opcional para uma fase futura.
- `texto`/`textoLatim` no BD; o **JSON canônico** continua sendo a fonte de edição/sync.
- **Mídia (`video`, `melodia`, `partitura`) NÃO entra em `DiaConteudo`.** São informações de
  **canto/apoio**, não de liturgia; vão para um **artefato paralelo** (§3.4) e serão processadas
  pelo pipeline de cantos, não pelo importador da liturgia.

### 3.2 Comuns = dias sintéticos

- **Manter** os 7 Comuns como `DiasLiturgicos` com `tipo='comum'`, fora do `Calendario` e das
  listagens de dias (filtrar `tipo != 'comum'`).
- Slugs: `comum-nossa-senhora`, `comum-martires`, `comum-pastores`, `comum-doutores`,
  `comum-virgens`, `comum-santos-santas`, `comum-geral-tempo-comum`.
- Hierarquia oficial (default em runtime):
  1. `comum-nossa-senhora`
  2. `comum-martires`
  3. `comum-pastores`
  4. `comum-doutores`
  5. `comum-virgens`
  6. `comum-santos-santas`
  - `comum-geral-tempo-comum` **não** entra na hierarquia do sanctoral; serve às férias/ad libitum.
- `DiasLiturgicos.categorias` = JSON array com **todos** os Comuns aplicáveis ao santo (sem
  `categoria_padrao`; o default é calculado em runtime).
- **Mesmo Comum em dois santos**: usar o Comum **uma vez**, concatenar os nomes e flexionar
  plural no **montador de saída**; o texto-base não é reescrito.
- **Comuns diferentes**: cada santo mantém a sua liturgia; a data mostra o dia-título e as
  alternativas; prevalece o maior grau/próprio.
- **Canto ↔ Comum**: na v1, usar **`CantoDia` para o dia sintético do Comum** (reaproveita
  `anos`/`paridades` e o motor existente). Se no futuro precisar de metadados por Comum, criar
  `CantoComum` (aditivo). A UI/admin separa “Dias” e “Comuns”.
- **Canto ↔ conteúdo específico** (antífona/salmo/leitura de um dia): tabela aditiva
  `CantoConteudo` (`cantoId`, `diaConteudoId`, `observacao`) — necessária para a Vigília Pascal e
  para “canto desta antífona”. Pode entrar na fase de vínculos (ver §7).

#### Por que dia sintético (e não enum/tabela separada)

- **Enum/campo único não serve:** um santo pode ter **vários** Comuns (ex.: pastor **e** mártir),
  e cada Comum tem **conteúdo próprio** (`DiaConteudo`), opções, ad libitum, marcadores `(Nome)`.
  Um enum não representa múltiplos valores nem o conteúdo.
- **Tabela `Comum` separada** (com `DiaComum`/`ComumConteudo`/`CantoComum`) é válida, mas cria um
  **modelo de conteúdo paralelo** (os mesmos `slot`/`tipo`/`texto`) e mais joins/código.
- **Dia sintético** reutiliza `DiasLiturgicos` + `DiaConteudo` + `CantoDia`; o conteúdo do Comum é
  o mesmo modelo do dia, e o canto do Comum usa a mesma relação com `anos`/`paridades`.
- **Custo:** é preciso filtrar `tipo='comum'` em calendário/listagens e ter um seletor separado no
  admin. Mitigação: guardas/validadores + UI “Dias” × “Comuns”.
- **Decisão:** **dia sintético** na v1. Se no futuro os Comuns exigirem metadados próprios que não
  caibam em `DiasLiturgicos`, aí sim evoluir para tabela separada (migração aditiva).

### 3.3 Cantos (desacoplados)

- `CantoDia`: vínculo a **dia real** ou **Comum sintético**; `anos`/`paridades`.
- `Canto.semanas`: vínculo à **semana** (já existe).
- `Canto.genericoTempos`: canto **genérico do tempo** (Advento, Quaresma, TC etc.); um ou vários.
- `CantoConteudo` (novo): vínculo a um **item de conteúdo** (antífona, salmo, leitura, extra).
- **Precedência de exibição**: dia próprio > Comum (via `categorias`) > semana > tempo; itens de
  conteúdo aparecem sob o item correspondente. Deduplicar por canto, com badge de proveniência.
- **Regra de ouro**: não duplicar canto; enriquecer vínculos. O canto genérico do tempo **não**
  precisa de vínculo de dia/semana.
- O importador de cantos (`docs/plans/cadastro-automatico-cantos/`) passa a consultar
  `categorias`/Comuns/conteúdo; `vinculos.json` vira fallback para casos manuais.

### 3.4 Mídia (vídeo/melodia/partitura) — artefato paralelo, **fora** da liturgia

- `DiaConteudo` guarda **somente liturgia/textos** (e metadados de slot/dimensão).
- `video`/`melodia`/`partitura` são **informações de canto/apoio**; vão para arquivos paralelos
  (ex.: `data/liturgia/midia/<slug>.json`), **não** para o banco da liturgia.
- Formato sugerido por item:
  ```jsonc
  {
    "diaSlug": "quar-s6-sab",
    "itens": [
      {
        "slot": "salmo_3",
        "tipo": "canto",
        "ordem": 3,
        "opcao": 0,
        "variante": "",
        "uso": "",
        "forma": "",
        "contextoTempo": "",
        "video": "",
        "melodia": "",
        "partitura": "",
        "fonte": "pocketterco",
        "observacao": ""
      }
    ]
  }
  ```
- O **pipeline de cantos** lê esse arquivo, cria/enriquece `Canto`/`Link` e vincula ao
  `DiaConteudo` via `CantoConteudo`/`CantoDia`. A liturgia **não** depende disso para funcionar.
- O arquivo de mídia entra no mesmo regime de conteúdo (§6.1): **fora do git** por hora, com
  manifesto/inventário nas docs.

---

## 4. Liturgias especiais e conteúdo com muitas partes

O modelo acima suporta os casos especiais **sem tabela nova**, usando `slot`/`tipo`/`ordem`/
`opcao`/`forma`/`contextoTempo`.

### 4.1 Vigília Pascal (`quar-s6-sab`)

- **7 leituras** (`primeira_leitura`…`setima_leitura`; `tipo='leitura'`, `ordem=1..7`) + **orações**
  após cada uma (`oracao_1`…`oracao_7`, `tipo='oracao'`) + **salmos/cânticos**
  (`salmo_1`…`salmo_7` **ou** `canto_1`…`canto_3` — Ex 15, Is 12, Dn 3) + **Epístola** Rm 6
  (`epistola`, `ordem=8`) + **Evangelho** A/B/C + **Exulte**/bênção do fogo como `extra_*`.
- As 7 leituras são **fixas** (`ciclo='*'`); o Evangelho varia A/B/C.
- O **Exulte** e a **bênção do fogo** são `extra_<nome>`; a ordem de exibição usa `ORDEM_SLOT`
  (e/ou `ordem` no extra).
- **Não** colapsar itens por `tipo|ordem`: a API deve deduplicar por
  `slot|variante|ordem|opcao|forma|contextoTempo`.

### 4.2 Semana Santa / Tríduo

- Ramos (procissão + missa), Quinta-feira Santa (Lava-pés, transladação), Sexta-feira Santa
  (Paixão, Adoração da Cruz, Oração Universal, extras), Sábado Santo (Vigília).
- Itens que não são leitura/salmo entram como `extra_<nome>` (ex.: `extra_adoracao_da_cruz`,
  `extra_oracao_universal`), com `titulo` e posição.

### 4.3 Formulários de Missa (Vigília/Noite/Aurora/Dia)

- Já são `DiasLiturgicos` próprios: `natal-vigilia`, `natal-noite`, `natal-aurora`,
  `natal-do-senhor`, `pentecostes-vigilia`, `epifania-vigilia`, `...-vigilia` etc.
- O conteúdo fica no `slug` do formulário; a data mostra os formulários coexistentes e um
  **seletor de celebração** (dia-título por `ordemDestaque`).
- Vigílias móveis na véspera; vigílias fixas na mesma data (transferem em grupo).
- O **Páscoa** não tem duplicata: a Vigília é a única missa do Sábado Santo (`quar-s6-sab`).

### 4.4 Variações de texto

- `forma` (longa/breve) para leituras com duas formas.
- `contextoTempo` (ex.: `pascal`) para formulários que mudam no Tempo Pascal.
- `uso=ad_libitum` para antífonas/opções gerais.
- `opcao` para alternativas do Missal/Gradual/Comum.
- `variante` para Missal/Gradual/Simples.
- **Aleluia Pascal**: aplicar dinamicamente pelo `tempo` no montador (Regra VI); não reescrever
  o texto-base.
- **Glória/Creio**: manter a regra já implementada (`regras-cantos-dia.ts`); não duplicar no
  conteúdo.

---

## 5. Comuns — regras e operação

1. **Popular `categorias` para todos os santos** (hoje só 14 exemplos). Processo:
   - determinístico: nome/grau/fonte (Missal/Comum) + listas de papéis;
   - IA só no recorte ambíguo; revisão do dono;
   - gravar no JSON do dia e em `DiasLiturgicos.categorias` (JSON-string);
   - validar contra os 6 Comuns da hierarquia (+ geral).
2. **Dedup dos textos de Comum** que hoje estão repetidos nos dias: só depois do motor implementado;
   comparar textos tolerando tradução; remover do dia o que é do Comum; manter próprios; registrar
   movimentações em `historico`/`PENDENCIAS`.
3. **Comum padrão**: runtime pela hierarquia; `usarComum` permite trocar para outro Comum do array.
4. **Dois santos no mesmo dia**:
   - mesmo Comum: uma vez + plural + nomes concatenados;
   - Comuns diferentes: cada um com sua liturgia/alternativas; prioridade decide o título;
   - se houver formulário próprio combinado no Missal, capturar como item/variante.
5. **Cantos de Comum**: `CantoDia` no dia sintético; ao exibir um dia real, incluir os cantos dos
   Comuns de `categorias`; agrupar “Cantos do Comum”; permitir revisão manual.
6. **Cantos de santo específico**: `CantoDia` no dia real; não confundir com Comum.
7. **Cantos genéricos do tempo**: `genericoTempos`; não vincular a dia/Comum só para “aparecer”.

---

## 6. Pipeline de dados (v2 → v3 → BD)

### 6.1 Fonte dos conteúdos e localização (git × máquina)

- **v2** atual: `docs/liturgia/conteudo/dias/*.json` (498) + `comuns/*.json` (7). Base histórica;
  o validador estrutural deu 0 erros, mas **o conteúdo e os vínculos ainda precisam de revisão**.
- **v3** staging: `docs/liturgia/curadoria-multifonte/dados/dias/*.json` + `comuns/*.json`
  (498+7), com `schemaVersion`, `cobertura`, `faltantes`, `divergencias`, `fontes`, `status`,
  `forma`, `contexto`, `video`/`melodia`/`partitura`, `nomeLiturgicoCurto`.
- **Recomendação:** **v3 é o alvo**; v2 é fallback/conferência.
  - Rodar validador v3 + **paridade v2×v3** (slots/textos/refs).
  - Importar v3 depois de aprovar as decisões e resolver as pendências críticas.
  - Não reescrever o canônico v2; congelar como referência.

**Regime de conteúdo (decisão do dono):**
- O **conteúdo textual** fica no **BD**; os arquivos de conteúdo **não sobem no git por hora**.
- A **área de trabalho** dos JSONs v3 revisados passa a ser `data/liturgia/conteudo/`
  (`dias/`, `comuns/`, `midia/`), **gitignored**, com um **manifesto local** versionado só com
  caminhos/contagens/status (sem textos) para as próximas sessões saberem o que existe na máquina.
- Os JSONs v2/v3 já rastreados em `docs/liturgia/` ficam **legado/read-only** até a importação
  revisada; depois, removê-los do git e manter apenas **regras, vocabulário, exemplos e notas**
  (sem textos integrais). O conteúdo definitivo fica no BD.
- **Mídia** (`video`/`melodia`/`partitura`) vai para `data/liturgia/midia/<slug>.json`, também
  gitignored, e é consumida pelo pipeline de cantos (§3.4), nunca por `DiaConteudo`.
- **Gate de confiança:** implementar estrutura/API/UI pode começar já; **importar conteúdo** só
  depois de revisão/validação (v2/v3 são sementes, não verdade final).

### 6.2 Validador

- Adaptar `liturgia-validar-conteudo.ts` ao v3:
  - schema/chaves obrigatórias, `null` proibido, sentinelas;
  - chave única (incluindo `forma`/`contextoTempo`), duplicatas;
  - `slot`/`tipo` coerentes; `ordem`/`opcao`/`variante`/`uso`/`forma`/`contexto`;
  - `ciclo`/`ferial` válidos; `texto`/`referencia`; tamanho/truncamento;
  - Comuns: marcadores `(Nome)`/`(N.)`, `categorias` válidas;
  - Vigília: 7 leituras/salmos/orações, Epístola, Evangelho, extras;
  - **mídia** (`video`/`melodia`/`partitura`) validada no arquivo paralelo, não em `DiaConteudo`;
  - relatório de `faltantes`/`divergencias`.

### 6.3 Importador

- `scripts/importar-dia-conteudo.ts` **reescrito** (não copiar o experimento):
  - `--dry` (padrão) / `--commit`, **transacional** por dia/arquivo;
  - **upsert idempotente** pela chave única; `--prune` opcional só para o escopo;
  - cria/atualiza **7 Comuns sintéticos** (sem `Calendario`);
  - atualiza `categorias`/`nomeLiturgicoCurto` em `DiasLiturgicos`;
  - resolve `diaId` por `slug`; falha se não existir;
  - não apaga conteúdo fora do escopo; backup obrigatório;
  - relatório de contagens/erros/avisos.
- Ordem: **(1)** validar; **(2)** criar/atualizar Comuns; **(3)** `categorias`; **(4)** `DiaConteudo`.
- **Separar mídia:** ao ler o v3, `video`/`melodia`/`partitura` **não** vão para `DiaConteudo`;
  são gravados em `data/liturgia/midia/<slug>.json` para o pipeline de cantos.
- Não persistir `fontes`/`evidencias`/`status` no BD v1 (ficam no JSON); `fonte`/`observacao` sim.
- **Conteúdo não confiável:** o importador não corrige texto; ele importa o que foi revisado.
  Divergências/faltantes ficam no JSON e no relatório; importar em lotes com aceite.

### 6.4 Cobertura, pendências e inventário local

- **Inventário local (sem textos)** versionado para retomada: caminho dos JSONs/mídia, contagens,
  status de revisão, hash/data. Serve para a IA saber o que existe na máquina mesmo com os
  arquivos gitignored.
- Usar `cobertura`/`faltantes` do v3 + `PENDENCIAS.md`:
  - 6 formulários sem fonte (Vigília de Natal/Assunção/Epifania/SP&Paulo/Todos os Santos…);
  - 23 `nao-ocorre-no-ciclo`;
  - 306 divergências féria×domingo;
  - 8 casos mistos de férias;
  - Vigília Pascal (ordem completa);
  - Aleluia pascal/contexto;
  - `forma` longa/breve;
  - Comuns/categorias.
- Cada lacuna: resolver com 2ª fonte ou registrar `faltantes`/`status`; **nunca inventar texto**.

---

## 7. Motor, API e UI

### 7.1 Motor (`server/utils/liturgia-motor.ts`, puro/testável)

- Constantes: `ORDEM_SLOT` (incluindo Vigília/extras), `SLOTS_FALLBACK`, `HIERARQUIA_COMUNS`,
  `comumPadrao`, `nomeCurto`, `substituirNome`.
- Resolução por `slot`/`variante`/`ordem`/`opcao`/`forma`/`contexto`:
  - **próprio do dia > Comum (`categorias`) > herança féria→domingo**;
  - leituras/salmo/aclamacão/evangelho **não** herdam do domingo (Regra III);
  - santo → Comum (Regra II); férias do TC → domingo (Regra I);
  - plural/`(Nome)` no montador (Regra V);
  - Aleluia pascal dinâmico (Regra VI);
  - Glória/Creio já implementados.
- `obterLiturgiaPorData(data, { dia?, usarComum?, variante?, forma?, contexto? })`:
  - resolve `Calendario`/`DiasLiturgicos`;
  - devolve `dias`, `mesclado`, `alternativas`, `origem`, `fonte_reaproveitada_slug`;
  - nunca consulta rede em runtime.

### 7.2 API

- `GET /api/dia/conteudo` (público):
  - parâmetros `data`, `dia`, `usarComum`, `variante`, `forma`, `contexto`;
  - **não** colapsar itens especiais; chave de dedup correta;
  - `mesclado` com proveniência; `alternativas` (Comuns/ad libitum/opções);
  - incluir `extra` na posição correta.
- `GET /api/dia/cantos` (público):
  - cruzar `CantoDia` (dias + Comuns sintéticos), `Canto.semanas`, `Canto.genericoTempos`,
    `CantoConteudo` (itens de conteúdo);
  - dedup, filtros `naoListar`, proveniência, agrupamento por momento/conteúdo;
  - cantos de Comum aparecem quando o dia tem `categorias`;
  - prioridade dia > comum > semana > tempo.
- `GET/PUT /api/admin/dia-conteudo`:
  - CRUD por dia/Comum; validação; `--dry`-like; permissões; auditoria.
- Admin de Comuns/categorias e cobertura.

### 7.3 UI

- `/dia/[data]`:
  - abas **Cantos | Liturgia**;
  - seletor de **celebração** (dias da data), **Comum** (`usarComum`), **fonte/variante**, **forma**;
  - exibe antífonas/leituras/salmos/orações/evangelho/extras na ordem correta;
  - **Vigília Pascal completa** (7 leituras/salmos/orações + extras), sem colapsar;
  - badges de proveniência (próprio/Comum/domingo/ad libitum);
  - “Opções alternativas” colapsável.
- Admin:
  - matriz de cobertura por dia (A/B/C, I/II, formulários, Comuns);
  - editor de `DiaConteudo` (texto/ref./título/refrão/variante/forma/contexto/uso);
  - mídia/vídeo/melodia/partitura **não** no editor da liturgia: fica no artefato paralelo e no
    cadastro de canto;
  - `categorias` do santo, `nomeLiturgicoCurto`;
  - Comuns e ad libitum;
  - validação/avisos.
- **Não** quebrar o comportamento atual enquanto o conteúdo não estiver completo; feature flag/rollout
  por fases.

---

## 8. Integração com o cadastro automatizado de cantos

Depois da estrutura pronta:

1. **Dia específico**: `CantoDia` no dia real (santo/festa/domingo).
2. **Semana**: `Canto.semanas` quando a fonte/antífona indicar (ex.: antífona do domingo no TC que
   vale para a semana — decidir pela antífona do dia, não por heurística).
3. **Comum**: `CantoDia` no dia sintético do Comum quando o canto é do Comum; quando o dia real cai
   no calendário, o canto aparece via `categorias`.
4. **Tempo genérico**: `Canto.genericoTempos` para cantos fixos do tempo (Advento, Quaresma, TC…),
   não dia/semana.
5. **Conteúdo específico**: `CantoConteudo` para “canto desta antífona/salmo” (inclusive Vigília
   Pascal: salmo_1…salmo_7, canto_i).
6. **Descrição/letra**: interpretar a descrição (checklist do processo de cantos) e só usar
   letra/cifra quando inequívoco; não copiar automaticamente.
7. **Dedup/enriquecimento**: repetição entre posts enriquece; versões separadas por crédito/ref/vídeo;
   auditoria de similares.
8. **`vinculos.json`**: fallback para casos manuais; a decisão padrão passa a usar
   `DiaConteudo`/`categorias`/antífonas.

---

## 9. Fases de implementação e aceite

> Cada fase só avança com aceite da anterior. Sempre backup do `.db` antes de migration/import.

### Fase 0 — Preparação (bloqueante)
- [ ] Aprovar decisões do §3/§10.
- [ ] **Merge/rebase da `main`** na branch da liturgia (traz `naoListar`, `paridades`, home).
- [ ] Backup `data/liturgy.db`; branch de implementação.
- [ ] Congelar v2; validar v3 e gerar relatório de paridade.
- [ ] Definir `data/liturgia/conteudo` + `data/liturgia/midia` (gitignored) e o **inventário local**
      (caminhos/contagens/status, sem textos).
- **Aceite:** branch compila (`npm run build`), DB backup, decisões registradas, inventário criado.

### Fase 1 — Schema/migrations
- [ ] Migration única/aditiva: `DiaConteudo`, `DiasLiturgicos.categorias`,
      `nomeLiturgicoCurto`, `CantoConteudo` (se aprovado).
- [ ] `prisma generate`; testar em banco limpo e no DB atual (sem DELETE).
- **Aceite:** migrations aplicam do zero e no DB atual; schema final documentado.

### Fase 2 — Validador/importador
- [ ] Validador v3 (schema, chaves, `null`, duplicatas, Vigília, Comuns).
- [ ] Importador `--dry`/`--commit` idempotente/transacional; cria Comuns; `categorias`.
- [ ] Separar mídia (`video`/`melodia`/`partitura`) em `data/liturgia/midia` — **não** no
      `DiaConteudo`.
- [ ] `--dry` nos 498+7; contagens/erros; relatório. Conteúdo só entra após revisão.
- **Aceite:** `--dry` limpo (0 erros); import em cópia do DB com contagens conferidas.

### Fase 3 — Importação real do conteúdo (após revisão)
- [ ] Importar v3 revisado no DB (backup + `--commit`); 7 Comuns sintéticos; `categorias`.
- [ ] Mídia fica no artefato paralelo para o pipeline de cantos.
- [ ] Conferir `DiaConteudo` por slot/dimensão; `Calendario` intacto.
- **Aceite:** 498+7 importados; 0 erros; contagens; nenhuma data órfã.

### Fase 4 — Motor/API
- [ ] Motor puro com Regras I–VI; testes unitários.
- [ ] `GET /api/dia/conteudo` (seletores, proveniência, alternativas, extras).
- [ ] `GET /api/dia/cantos` incluindo Comuns/conteúdo.
- **Aceite:** matriz de datas (domingo A/B/C, féria I/II, Advento 17–24, Natal 4 formulários,
  Vigília Pascal, Pentecostes vigília, dois santos, `usarComum`).

### Fase 5 — UI/admin
- [ ] `/dia/[data]` com abas/seletores/badges; Vigília completa; alternativas.
- [ ] Admin de `DiaConteudo`, Comuns/categorias, cobertura/validação.
- **Aceite:** conferência visual nas datas-chave; nenhuma regressão nas telas de cantos.

### Fase 6 — Comuns/categorias/dedup
- [ ] Popular `categorias` para todos os santos (determinístico + IA).
- [ ] Dedup dos textos de Comum repetidos nos dias; validador antes/depois.
- [ ] Regra V (plural/nomes) e `nomeLiturgicoCurto`.
- **Aceite:** santos com Comum padrão correto; `usarComum`; dois santos; 0 erros.

### Fase 7 — Vínculos de cantos
- [ ] `CantoDia` para Comuns; `CantoConteudo`; `genericoTempos`; semanas por antífona.
- [ ] Processar `data/liturgia/midia` no pipeline de cantos (vídeo/melodia/partitura).
- [ ] Atualizar importador de cantos (posts) para consultar `categorias`/conteúdo.
- [ ] Revisar os cantos já importados (33º/Cristo Rei) e ajustar vínculos.
- **Aceite:** canto de santo, de Comum, de semana, de tempo e de antífona específica aparecem nos
  lugares corretos, sem duplicar.

### Fase 8 — Cobertura/liturgias especiais
- [ ] Resolver `faltantes`/`divergencias` prioritárias (6 formulários, 23 não-ocorrências,
      306 divergências, 8 mistos, Vigília, Aleluia pascal, `forma`).
- [ ] Validador 0 erros; QA amostral.
- **Aceite:** cobertura acordada; lacunas documentadas; Vigília/Natal/Pentecostes corretos.

### Fase 9 — Rollout/documentação
- [ ] Atualizar `docs/banco-de-dados.md`, `docs/api/*`, `docs/frontend.md`,
      `docs/calendario-liturgico.md`, `docs/estado-atual.md`, `AGENTS.md`.
- [ ] Remover os textos integrais do git (se a licença permitir); manter regras/vocabulário/
      exemplos e o **inventário local**. Conteúdo definitivo = BD.
- [ ] `npm run build`, `test:liturgical`, `test:regras-cantos`, QA; backup/rollback documentado.
- **Aceite:** build/testes verdes; docs atualizados; PR revisada.

---

## 10. Decisões que o dono precisa confirmar

| # | Decisão | Decisão final |
|---|---|---|
| 1 | Fonte canônica: v2 ou v3 | **v3** como alvo; v2 como fallback/paridade |
| 2 | Comuns: dias sintéticos, enum ou tabela | **Dias sintéticos** (`tipo='comum'`), com guardas; ver §3.2 |
| 3 | Canto↔Comum: `CantoDia` ou `CantoComum` | **`CantoDia` no dia sintético** na v1; `CantoComum` só se precisar de metadados |
| 4 | Canto↔conteúdo: criar `CantoConteudo`? | **Sim**, para antífonas/salmos/Vigília |
| 5 | Chave única | **(diaSlug, ciclo, ferial, slot, variante, ordem, opcao, forma, contextoTempo)** |
| 6 | Proveniência no BD | **JSON** v1; tabelas opcionais depois |
| 7 | Conteúdo/textos no git | **BD é a fonte**; JSONs de trabalho e mídia em `data/liturgia/` (gitignored); docs só regras/exemplos/manifesto |
| 8 | `nomeLiturgicoCurto` | **Criar coluna nullable**; preencher por heurística e ajustar só quando necessário |
| 9 | `DiaConteudo.status` no BD | **Não persistir** v1; status/proveniência ficam no JSON |
| 10 | Importar tudo agora ou por lotes | **Por lotes**, sempre com `--dry` e revisão antes do `--commit` |
| 11 | `ORDEM_SLOT`/extras | **Mapa declarativo** + posição de `extra_*` por slot/ordem; testes na Vigília/Natal |
| 12 | UI do dia: seletor de celebração | **Sim**, necessário para Vigília/Noite/Aurora e dois santos |

### 10.1 Glossário das decisões

- **Comum sintético:** um registro em `DiasLiturgicos` com `tipo='comum'` que representa o
  “Comum dos Mártires”, “dos Pastores” etc. Ele **não** entra no `Calendario`/listagens; serve para
  pendurar `DiaConteudo` (textos) e `CantoDia` (cantos do Comum). Um santo real aponta para ele via
  `categorias`.
- **`nomeLiturgicoCurto`:** nome curto para substituir `(Nome)`/`(N.)` nos textos do Comum em
  runtime (ex.: “São Cornélio” em vez de “São Cornélio, Papa e Mártir”). **Não** é o nome completo;
  se não for preenchido, o motor usa uma heurística a partir de `DiasLiturgicos.nome`.
- **`DiaConteudo.status`:** marca de curadoria (`confirmado`/`corroborado`/`revisar`/`conflito`)
  usada no JSON para indicar confiança/proveniência. **Não** é uma regra de exibição nem precisa
  ir para o BD v1; o runtime usa `fonte`/`observacao`.
- **`ORDEM_SLOT`:** tabela de ordenação dos `slot`s na tela/API (entrada, coleta, leituras, salmos,
  evangelho, ofertório, comunhão, pós-comunhão…). **`extra_*`** são itens que não cabem na ordem
  padrão (Exulte, bênção do fogo, Adoração da Cruz, Oração Universal) e recebem posição explícita
  na Vigília/Semana Santa/Natal; não são “lixo” nem entram no fim por acaso.
- **Mídia paralela:** `video`/`melodia`/`partitura` **não** são liturgia; ficam em
  `data/liturgia/midia/<slug>.json` para o pipeline de cantos. O `DiaConteudo` não guarda esses
  campos.
- **`CantoConteudo`:** relação opcional canto ↔ item de conteúdo (ex.: canto que é a antífona de
  entrada, o salmo 3 da Vigília). Não substitui `CantoDia`; complementa para vínculos específicos.

---

## 11. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Branch da liturgia atrás da `main` | Merge/rebase antes; resolver migrations; backup |
| DB local sem conteúdo/Comuns | Reimportar do JSON; não depender do DB de referência |
| Divergência v2×v3 | Paridade + validador; congelar v2; importar v3 só após aprovação |
| SQLite/unique com `NULL` | Sentinela `'*'`/`''`; chave com `forma`/`contextoTempo` |
| Perda de texto | Nunca apagar; upsert; `faltantes`/`divergencias`; backup |
| Direitos autorais | Decidir licença; não publicar textos sem autorização |
| Vigília/Igreja especial | Testes dedicados; não colapsar `slot`/`ordem`; extras |
| Comuns/categorias incompletos | Popular todos; validador; revisão por amostragem |
| Plural/nomes | `nomeLiturgicoCurto` + montador; não reescrever texto-base |
| Aleluia pascal/contexto | `contextoTempo` + Regra VI; testar dias distintos |
| Custo/contexto da IA | Determinístico primeiro; IA só no recorte; lotes |
| UI complexa | Fases; manter comportamento atual até validar; testes de regressão |

---

## 12. Definition of Done (visão 100%)

- [ ] 498 dias + 7 Comuns importados; 0 erros no validador.
- [ ] Dimensões A/B/C e I/II cobertas onde aplicável; formulários separados.
- [ ] Vigília Pascal completa (7 leituras/salmos/orações + Epístola + Evangelho + extras).
- [ ] Natal (4 formulários), Pentecostes/Epifania vigílias e demais formulários corretos.
- [ ] Comuns: 7 sintéticos, `categorias` de todos os santos, hierarquia, plural/`(Nome)`,
      `usarComum`, ad libitum.
- [ ] Motor/API/UI corretos na matriz de datas; proveniência/alternativas.
- [ ] Cantos vinculados a dia, Comum, semana, tempo e conteúdo específico, sem duplicar.
- [ ] `Canto.naoListar`/`rascunho`/`sugestao` preservados; cantos de Comum aparecem.
- [ ] Conteúdo textual definitivo **somente no BD**; nenhum texto integral no git; mídia em
      `data/liturgia/midia` (gitignored); docs só regras/exemplos/manifesto.
- [ ] `npm run build`, `test:liturgical`, `test:regras-cantos` verdes.
- [ ] Docs atualizados; backup/rollback; PR revisada.

---

## 13. Fora de escopo (por ora)

- Recalcular o calendário/datas (já implementado; só consumir).
- Coletar/cadastrar cifras e partituras de cantos (fase separada).
- Publicar/licenciar textos de terceiros.
- Reescrever o motor de calendário.
- Importar instruções para músicos (`InstrucaoMusica`) — fase futura, se o dono quiser.

---

## 14. Próximo passo imediato

1. Aprovar as decisões do §10 (principalmente v3, Comuns sintéticos, `CantoDia` para Comum e
   `CantoConteudo`).
2. Fazer o merge/rebase da `main` e backup do DB.
3. Implementar a Fase 1 (schema/migration) em branch própria.
4. Rodar a Fase 2 em `--dry` e revisar o relatório antes de qualquer import real.


---

## 15. Execução 2026-11-24 (estrutura + amostra)

**Feito:**
- Merge da `main` na branch da liturgia (preserva `naoListar`, `paridades`, home).
- Backup do banco antes da migration/import.
- Migration `20261124170000_add_liturgia_conteudo_comuns`:
  `DiaConteudo`, `CantoConteudo`, `DiasLiturgicos.categorias`, `nomeLiturgicoCurto`.
- Scripts:
  - `scripts/lib/liturgia-conteudo.ts` (normalização/validação compartilhada);
  - `scripts/validar-conteudo-liturgia.ts`;
  - `scripts/importar-conteudo-liturgia.ts` (dry-run/`--apply`, Comuns sintéticos,
    `categorias`, mídia paralela, `--only`/`--prune`);
  - `scripts/test-liturgia-conteudo.ts`.
- Motor `server/utils/liturgia-motor.ts` (hierarquia de Comuns, `ORDEM_SLOT`, nome curto,
  `(Nome)`); resolver `server/utils/liturgia-resolver.ts` (próprio > Comum > domingo).
- API `GET /api/dia/conteudo`.
- Tela `/dia/[data]`: bloco “Liturgia do dia” colapsável com o conteúdo do BD, badges
  A/B/C vs Par/Ímpar só quando cabível, alternador **Latim/Vernáculo** por item e seletores de
  **celebração** (dias da data) e **Comum**. Fallback do dia selecionado para o **dia principal**
  preenche leituras/salmos que faltarem.
- npm: `liturgia:validar`, `liturgia:importar`, `test:liturgia-conteudo`.

**Amostra importada:** 28 dias + 7 Comuns = **399 itens** (`DiaConteudo`).
Casos: `tc-s33-dom`, `cristo-rei`, `quar-s6-sab` (Vigília), `natal-noite`,
`natal-do-senhor`, `santo-agostinho` (Comum), `tc-s15-qua` (herança) e `tc-s15-dom`.
Mídia extraída para `data/liturgia/midia` (fora do `DiaConteudo`).

**Testes (`npm run test:liturgia-conteudo`):** todos passaram — Vigília com 7 leituras/
orações + Epístola + Evangelho; Natal Noite/Dia; fallback de Comum; herança féria→domingo.

**Revisão do 33º Domingo (2026-11-24):**
- Liturgia da semana 33 importada (7 dias `tc-s33-*` + 3 santos com JSON v3; faltam 4 santos
  sem JSON no staging). Total de teste: **399 itens / 28 dias + 7 Comuns** (a 34ª semana
foi importada nesta sessão).
- **33º Domingo:** **58 próprios** mantidos no dia (54 completos + 4 sem vídeo), **41 genéricos
  do TC** desvinculados do dia/semana (agora em `genericoTempos`), **29 vínculos de semana** e
  **58 de conteúdo**.
- **Cristo Rei (revisão):** **87 próprios** (80 com vídeo + 7 sem vídeo), **29 genéricos do
  TC**, **1 da 34ª semana** (`#318`), **0 incertos**; 37 cifras; 141 vínculos de conteúdo.
- **`#227`** e **`#360`**: cifra/letra extraídas das descrições dos vídeos.
- **`#318`** “O Senhor vai falar-nos de paz”: 34ª semana/34º Domingo, **A/B/C**; `Canto.semanas`
  restaurado + `CantoDia` em `tc-s34-dom`; a antífona é estável, variam as leituras.
- Relatórios: [`revisao-genericos-2026-11-24.md`](cadastro-automatico-cantos/dados/revisao-genericos-2026-11-24.md)
  e [`revisao-cristo-rei-34-2026-11-24.md`](cadastro-automatico-cantos/dados/revisao-cristo-rei-34-2026-11-24.md).

**Pendente:** revisar/importar todo o conteúdo, popular `categorias` de todos os santos,
resolver `faltantes`/divergências, UI/admin completa, vínculo de cantos aos Comuns/conteúdo
além do 33º, e limpeza dos textos do git.
