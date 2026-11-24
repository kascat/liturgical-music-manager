# Arquitetura do Módulo de Liturgia — especificação e decisões

> **Fonte de verdade** da modelagem do conteúdo litúrgico (dias + Missal/Gradual/Leccionário +
> Comuns) e do motor que resolve a liturgia por data. Consolida:
> [`conteudo/motor de conteudo e arquitetura.md`](conteudo/motor%20de%20conteudo%20e%20arquitetura.md),
> [`conteudo/infos atifonas comum e ad libitum.md`](conteudo/infos%20atifonas%20comum%20e%20ad%20libitum.md)
> e [`conteudo/hierarquia comuns.md`](conteudo/hierarquia%20comuns.md), já **com as decisões travadas**.
>
> **Status:** decisões fechadas (2026-10-16); implementação por fases (§10).

---

## 0. Como retomar (nova sessão)

**Leia, nesta ordem:** (1) este doc; (2) [`conteudo/PROCESSO-NORMALIZACAO.md`](conteudo/PROCESSO-NORMALIZACAO.md)
(como os dados foram normalizados: regras, scripts, relatórios); (3) [`conteudo/HANDOFF-GAPFILL.md`](conteudo/HANDOFF-GAPFILL.md)
(o que já foi extraído/validado/importado — **estado**); (4) os planos
[`../plans/conteudo-liturgico-por-dia.md`](../plans/conteudo-liturgico-por-dia.md) e
[`../plans/conteudo-liturgico-faltantes.md`](../plans/conteudo-liturgico-faltantes.md).

**Onde está cada coisa:**
- **Canônico (materializado):** `docs/liturgia/conteudo/dias/<slug>.json` (um por dia litúrgico,
  **498** arquivos) + `docs/liturgia/conteudo/comuns/<slug>.json` (7 Comuns). Em **2026-10-17** o
  antigo canônico "v1" foi **removido** e o staging `dias-v2` (**validado**) tornou-se o canônico.
- **BD:** `DiaConteudo` (**reimportado**; **7.226 itens / 505 dias**).
- **Scripts (vigentes):** `liturgia-faltantes.ts` (worklist), `liturgia-validar-conteudo.ts`
  (validador), `importar-dia-conteudo.ts` (`--dry`/`--commit`), `normalizar-variantes.ts`,
  `liturgia-info.ts`/`liturgia-view.ts`/`liturgia-progresso.ts`/`liturgia-assemble-feria.mjs`,
  `coletar-pocketterco.ts` (coleta de dias novos). **Removidos (obsoletos):** extrator/normalizador
  PT antigos, coletor/normalizador da API v3, `sync-dia-conteudo.ts` e os datasets
  `dias-conteudo.csv`/`dias-conteudo-textos.json`/`mapeamento-conteudo.json`/`conteudo-faltantes.csv`.
- **Dados-fonte dos Comuns (textos):**
  [`conteudo/infos atifonas comum e ad libitum.md`](conteudo/infos%20atifonas%20comum%20e%20ad%20libitum.md).
  **NÃO arquivar** antes de migrar os textos para os arquivos/tabelas de Comum (senão perde-os).
- **Decisões e nuances:** §9–§11 + [`conteudo/PENDENCIAS.md`](conteudo/PENDENCIAS.md)
  (#12–#17) + [`estado-atual.md`](../estado-atual.md).

**Não perder de vista (nuances):**
- O refactor de Comuns é **evolutivo**: o canônico atual **permanece**; os Comuns entram **por
  adição** (só marcar) e a **dedup** (remover dos dias o que é Comum) vem depois, com validador
  antes/depois. **Não** reescrever tudo de uma vez.
- **Custo de IA:** **não** carregar todo o canônico (7.070 itens / ~1,7–2,2M tokens). Usar
  **inventário determinístico** + IA **só no recorte ambíguo**. Há duas passadas baratas pendentes:
  (a) normalizar os ~380 itens `"opção N"` em `variante` (missal×gradual) + `ordem`;
  (b) **marcar candidatos a Comum** (clustering determinístico de textos repetidos entre santos +
  IA só nos candidatos).
- **Idioma/estilo:** UI e docs em **pt-BR**; campos/slugs em inglês/slug. Datas em UTC no motor.

---

## 1. Objetivo

Transformar o atual “conteúdo por dia” num **módulo de liturgia** coeso, que:
- organiza os textos do Missal/Gradual/Leccionário **por `slug`/dia** (quando próprios) e por
  **Comuns** (para herança/fallback);
- resolve a liturgia de **uma data civil** (dias litúrgicos que caem no dia + heranças);
- seja **headless e reutilizável** (biblioteca TS), com **adapters** de conteúdo (arquivos JSON
  **ou** BD);
- mantenha os **cantos desacoplados** (referenciam `slugs`/`semanas`/`comuns`/`tempo`).

`Calendario` (data → `DiaLiturgico`) já é a **tabela intermediária** prevista; a API
`GET /api/dia/conteudo` já é o embrião do motor.

---

## 2. Modelo de dados

### 2.1 Dias litúrgicos
- **Temporal** (`tc-sNN-*`, `quar-*`, `adv-*`, `pas-*`) e **Sanctoral** (`sao-*`): já separados por
  `slug` em `DiasLiturgicos` (`tipo`: `fixo|movel|estrutural`).
- **Comuns = “Dias Litúrgicos Sintéticos”**: mesma tabela, `tipo = "comum"`, `dataFixa = null`,
  `semanaSlug = null`, `ordemDestaque = 0`. **Não entram no `Calendario`** nem em listagens de
  dias (filtrar `tipo != 'comum'`). Os textos ficam em `DiaConteudo` ligados a esses `diaId`.

### 2.2 Item de conteúdo (`DiaConteudo` / JSON por dia)
| Campo | Papel |
|---|---|
| `slot` | identificador semântico (papel litúrgico): `antifona_entrada`, `coleta`, `primeira_leitura`, `salmo_1`, `antifona_comunhao`, `extra_exulte`… |
| `tipo` | **classe do conteúdo** (o “o quê”): `leitura`, `salmo`, `canto`, `evangelho`, `aclamacao`, `sequencia`, `oracao`, `antifona_*`, `coleta`, `sobre_oferendas`, `apos_comunhao`, `extra` |
| `variante` | **fonte** (de onde vem): `missal` \| `gradual` \| `gradual_simplex` \| `''` |
| `ordem` | **ordinal litúrgico**: nº da leitura/salmo/oração (`1..7`); `0` nas antífonas/presidenciais e `8` na Epístola |
| `opcao` | **índice da opção** dentro do mesmo `slot|variante|ordem` (`0` = principal; `1,2…` = alternativas) |
| `uso` *(novo — proposta)* | marcação de uso: `ad_libitum` \| `''` (extensível) |
| `ciclo` | `A`/`B`/`C`/`*` (domingos/solenidades) |
| `ferial` | `I`/`II`/`*` (férias do TC) |
| `referencia`/`titulo`/`refrao`/`texto`/`textoLatim`/`fonte`/`observacao` | conteúdo |

- **`tipo` continua específico** (`coleta`/`sobre_oferendas`/`apos_comunhao`). “Oração presidencial”
  é **agrupamento derivado** (conjunto/prefixo), **não** um `tipo` armazenado.
- **`variante` sem `ad_libitum`**: fonte é `missal|gradual|gradual_simplex|''`; o “ad libitum” vai
  em **`uso`**.
- **Chave única:** `@@unique([diaSlug, ciclo, ferial, slot, variante, ordem, opcao])` — `ordem` é
  o ordinal litúrgico e **`opcao`** distingue as alternativas (ex.: duas antífonas `missal` =
  `opcao` 0 e 1; nas leituras, `ordem` = nº da leitura e `opcao` = forma alternativa). As 7
  Antífonas Eucarísticas Gerais usam `ordem` 1–7 (`opcao` 0).
- **Coleta da Vigília**: `coleta` com `ordem`>0 vai após as leituras (rank `100+ordem·10+8`).

### 2.3 Fallback do santo → Comum (na raiz do dia)
- Campo **`categorias`** em `DiasLiturgicos` (JSON-string de slugs de Comuns) — **array**, pois um
  santo acumula categorias (ex.: Bispo **e** Mártir). Aplica-se ao **dia inteiro**.
- **Sem** `categoria_padrao` (evita redundância): o **padrão é calculado em runtime**.

---

## 3. Catálogo de Comuns

Slugs de controle:
`comum-geral-tempo-comum`, `comum-martires`, `comum-pastores`, `comum-doutores`,
`comum-virgens`, `comum-santos-santas`, `comum-nossa-senhora`.

- **`comum-geral-tempo-comum`** — antífonas gerais **ad libitum** (as **7 Antífonas Eucarísticas
  Gerais** de comunhão + opções gerais de entrada). **Não** entra na hierarquia do sanctoral
  (serve às férias).
- **Hierarquia oficial** (padrão do sanctoral, do maior para o menor):
  1. `comum-nossa-senhora`
  2. `comum-martires`
  3. `comum-pastores`
  4. `comum-doutores`
  5. `comum-virgens`
  6. `comum-santos-santas`
- **Padrão do santo** = o 1º do `categorias` conforme a hierarquia:
  `obterComumPadrao(categorias) = HIERARQUIA.find(c => categorias.includes(c))` (Opção B —
  ordenação em runtime; é a mais segura).
- **Variação pastoral**: o front pode pedir outro Comum do array
  (`obterLiturgiaPorData(data, { usarComum })`), validando que o slug está em `categorias`.
- **Conteúdo (textos)** dos Comuns: ver
  [`conteudo/infos atifonas comum e ad libitum.md`](conteudo/infos%20atifonas%20comum%20e%20ad%20libitum.md)
  (Módulos 1–7; orações presidenciais + antífonas, PT/LA). Os itens marcam `uso` quando aplicável.

---

## 4. Motor de runtime (regras)

Ordem de resolução **por `slot`**: **próprio do dia > Comum (`categorias`) > herança (féria→domingo)**.

- **Regra I — Herança da féria (féria → domingo).** Na férie do Tempo Comum, se faltar um
  **`slot|variante`**, herda do **Domingo da mesma semana** (`semanaSlug`). É **por `slot|variante`**,
  então a féria pode ter o **gradual próprio** e **herdar** o missal do domingo (e vice-versa).
  **Aplicada:** as férias foram **deduplicadas** (1.500 itens iguais ao domingo removidos —
  `scripts/remover-duplicados-ferias.ts`); leituras/salmo/aclamação/evangelho **não** herdam.
- **Regra II — Fallback do santo (santo → Comum).** Ativa-se a memória/festa: as orações
  presidenciais próprias do santo sobrepõem-se às da féria; o que faltar vai ao **Comum padrão**
  (`categorias` + hierarquia) — **não** cai para a féria.
- **Regra III — Fluxo bíblico.** As leituras/salmo/aclamação continuam sendo os do **dia
  (féria)** — salvo se o santo tiver leituras próprias.
- **Regra IV — Ordinários dinâmicos.** Glória: Domingo/Solenidade/Festa (com as exceções já
  implementadas em `server/utils/regras-cantos-dia.ts`). Creio: Domingo/Solenidade. Memórias/férias
  omitem.
- **Regra V — Santos coincidentes no mesmo dia.** Se a data tem **dois ou mais** dias litúrgicos
  que compartilham o **mesmo Comum padrão**, o motor busca esse Comum **uma vez** (mesmas antífonas
  para ambos), **concatena os nomes no marcador `(Nome)`** e **flexiona as orações presidenciais
  para o plural** (ex.: `São Cornélio e São Cipriano`). *(Anotado; implementação no montador de
  saída, não na busca por `slug`.)*
- **Regra VI — Aleluia Pascal (montador de saída).** Durante os **50 dias do Tempo Pascal**, as
  **antífonas** (entrada/ofertório/comunhão) terminam com **“Aleluia”**; fora da Páscoa, o Aleluia é
  **omitido** (salvo se fizer parte do texto bíblico). Aplicar **dinamicamente pelo `tempo`** da data
  (o calendário já expõe `tempo`). Dias com **formulário pascal distinto** (texto diferente, não só
  +Aleluia — ex.: Santos Carlos Lwanga, São Bonifácio) exigem um **eixo de contexto/tempo** no item
  — ver **§11** (pendência).

**Output — montador de saída.** O formato exato (`padrao` + `opcoes_alternativas`) é
responsabilidade do **montador de saída** (etapa de merge/render), **não** da busca por `slug`.
Fica uma **estrutura inicial provisória** (ajustável depois sem afetar o restante da lógica):
```jsonc
"antifona_comunhao": {
  "padrao": { "texto": "…", "textoLatim": "…", "referencia": "…", "variante": "gradual", "origem": "proprio|herdado-domingo|comum" },
  "opcoes_alternativas": [
    { "titulo": "Antífona de Comunhão (Ad Libitum)", "texto": "…", "textoLatim": "…",
      "referencia": "…", "variante": "gradual", "uso": "ad_libitum",
      "fonte_reaproveitada_slug": "santo-tomas-de-aquino" }
  ]
}
```
- `fonte_reaproveitada_slug` liga mídias/melodias compartilhadas (herança do Comum).
- **Marcador `(Nome)`/`(N.)`** nos textos de Comum é substituído **em runtime** pelo nome do santo
  (`DiasLiturgicos.nome`; ou nome curto, a definir). O **texto base nunca é alterado** — a troca
  (e a flexão de número da Regra V) ocorre **só na montagem da saída**.

---

## 5. Graduale Simplex (evolução nativa, já preparada)
- Três fontes de antífonas: `missal`, `gradual`, `gradual_simplex`.
- O **Missal Romano não tem antífona de Ofertório** (só Entrada e Comunhão). O ofertório vem do
  **Gradual Romano** (`variante=gradual`, próprio por domingo) ou do **Graduale Simplex**
  (`variante=gradual_simplex`, schemas Missa I/II/III, uso ad libitum nas férias).
- Ofertórios extraídos do Pocket Terço → **`variante=gradual`**.
- Acervo do Simples irá para `comum-geral-tempo-comum` (ou `comum-gradual-simplex`) com `uso`.
- UI: **abas por `variante`** (Missal / Gradual / Gradual Simples).

---

## 6. Cantos (desacoplados)
- Cantos referenciam **`slugs`/`semanas`/`tempos`/`comuns`** — compartilham as **constantes** do
  módulo (tempos, semanas, comuns, slugs), **sem** lógica de dias/liturgia.
- Futuro: vínculo **canto ↔ Comum** (análogo a `CantoDia`) e, na tela do dia, ao selecionar uma
  celebração/Comum, exibir também os cantos daquele Comum.
- **Badge de proveniência** em cada canto sempre visível (semana, dia, comum, tempo, quaresma…).

## 7. Biblioteca (contrato headless)
`lib/liturgia/` (TS puro):
- **constantes**: `tempos`, `semanas`, `comuns` (+ hierarquia), `slugs`, prioridades;
- **resolvedor de calendário**: `data → dias litúrgicos` (`Calendario`/`DiasLiturgicos`);
- **store de conteúdo**: adapter **arquivos** (JSON, com índice + lazy por dia) **ou** **BD**;
- **motor**: merge + heranças (§4);
- **API pública**: `obterLiturgiaPorData(data, opts?)`, `variantesDoDia(data)`, `tempos()`,
  `semanas()`, `comuns()`, `cantosDoDia(...)`.
O Nuxt consome a lib (primeiro mantendo o comportamento atual; depois migrando).

---

## 8. UI
- **Aba da liturgia**: mostra a liturgia do **dia de procedência** (principal) e permite trocar
  para **memórias/Comuns/outros dias** que caem na mesma data (badges; principal selecionado por
  padrão).
- **Ordem** de exibição por `slot` (já implementada em `ORDEM_SLOT`, incluindo `extra` na posição
  da celebração).
- **Abas por variante** (Missal/Gradual/Simples) e botões de `opcoes_alternativas`.

---

## 9. Decisões travadas
1. `variante` = **fonte** (`missal|gradual|gradual_simplex|''`); **sem** `ad_libitum`.
2. “Ad libitum” = **`uso`** no item (proposta de nome; extensível).
3. `tipo` = **classe** (mantém `coleta`/`sobre_oferendas`/`apos_comunhao`); “oração presidencial”
   é agrupamento **derivado**.
4. Chave única inclui **`ordem`**: `(diaSlug, ciclo, ferial, slot, variante, ordem)`.
5. Comuns = **dias sintéticos** (`DiasLiturgicos.tipo='comum'`), na **mesma** tabela; fora do
   `Calendario`/listagens.
6. Fallback do santo = **`categorias`** (array) na raiz do dia; **padrão calculado em runtime**.
7. Herança por `slot`: **próprio > comum > féria/domingo**.
8. Regras I–V do motor (§4) — a **V** (santos coincidentes/plural) fica no **montador de saída**.
9. Missal **não** tem ofertório → ofertório é `gradual`/`gradual_simplex`.
10. Cantos **desacoplados**, com **badge de proveniência** sempre visível.
11. O **formato de saída** (`opcoes_alternativas`) é do **montador de saída** — estrutura inicial
    provisória, ajustável sem afetar a busca por `slug`.

## 10. Implementação (fases)

### ✅ Fase 1 — modelo (executada em 2026-10-16)
- **Migration** `20261016120000_add_uso_categorias_unique_ordem`: `DiaConteudo.uso`;
  `DiasLiturgicos.categorias`; chave única → `(diaSlug, ciclo, ferial, slot, variante, ordem)`.
- **Comuns** como arquivos canônicos em `docs/liturgia/conteudo/comuns/<slug>.json` (**7 arquivos,
  43 itens**), extraídos do doc-fonte por script (transcrição fiel; `tipo: oracao_presidencial` →
  `coleta`/`sobre_oferendas`/`apos_comunhao`). `comum-geral-tempo-comum` com `uso: "ad_libitum"`
  (as **7 Antífonas Eucarísticas Gerais**, `ordem` 1–7).
- **Dias sintéticos**: 7 `DiasLiturgicos` com **`tipo='comum'`** (fora do `Calendario`).
- **Import** (`scripts/importar-dia-conteudo.ts`, `--dry`/`--commit`): lê `dias-v2` **+** `comuns/`,
  cria os dias sintéticos e usa a chave com `ordem`. **Resultado no BD: 7.113 itens / 505 dias**
  (498 reais + 7 comuns). Backup: `data/liturgy.db.bak-pre-comuns-*`.
- **`categorias`** populado em **14 santos-exemplo** (chave `categorias` no JSON de `dias-v2` **e**
  coluna no BD), cobrindo os 6 Comuns da hierarquia.
- **Ajustes correlatos**: admin `admin/dia-conteudo` (chave `..._slot_variante_ordem` + `uso`);
  API `GET /api/dia/conteudo` (dedup por `slot|variante|ordem`; devolve `uso`); validador
  (evidências exigidas só p/ `fonte=pocketterco`; valida também `comuns/` → 505 arquivos, 0 erros).
- **Pendências desta fase (deferidas):**
  (a) normalizar os ~380 itens `"opção N"` em `variante`+`ordem` (IA no recorte ambíguo);
  (b) popular `categorias` para **todos** os santos (curadoria);
  (c) **dedup** dos textos de Comum/domingo hoje repetidos nos dias (só após o motor da Fase 2).

### ✅ Fase 2 — motor (executada em 2026-10-17)
- **`server/utils/liturgia-motor.ts`** (partes puras): `comumPadrao` (hierarquia),
  `SLOTS_FALLBACK`, `slotKey`, `rank`/`ORDEM_SLOT`/`comparar`, `nomeCurto`/`substituirNome`,
  `parseArr`.
- **`GET /api/dia/conteudo`** refeito sobre o motor:
  - **Regra I** (féria do TC → Domingo da mesma `semanaSlug`): antífonas/orações ausentes são
    herdadas do domingo (`origem:"domingo"`, `fonte_reaproveitada_slug`). Validado em `tc-s15-qua`
    (herdou de `tc-s15-dom`; leituras próprias).
  - **Regra II** (santo → Comum padrão via `categorias` + hierarquia): `origem:"comum"`.
    Validado (São Camilo como título → `comum-pastores`).
  - **Regra III**: leituras/salmo/aclamação ficam ferais (não entram no fallback).
  - **`(Nome)`/`(N.)`** substituído em runtime pelo **nome curto** (`nomeCurto`: remove honorífico
    e sufixo após a primeira vírgula).
  - **`usarComum=<slug>`** (query): troca o Comum do dia (validado com `comum-santos-santas`).
  - **`alternativas`** (no payload): ad libitum gerais (`comum-geral-tempo-comum`, `uso="ad_libitum"`)
    + os **outros Comuns** do santo; cada item traz `slot`/`origem`/`fonte_reaproveitada_slug`.
  - Cada item do `mesclado` agora traz **`origem`** e **`fonte_reaproveitada_slug`** (proveniência).
- **Deferido:** **Regra V** (santos coincidentes + plural) — exige **variantes de plural** nos textos
  de Comum (ainda não temos); fica no montador de saída. O valor do marcador (nome curto) é
  heurístico — se preciso, criar um campo de **nome litúrgico curto** por dia.
### ✅ Fase 3 — UI (executada em 2026-10-17)
- **`GET /api/dia/conteudo`** aceita **`?dia=<slug>`** (resolve a liturgia *daquele* dia específico,
  com suas heranças) além do merge por prioridade; e `?usarComum=<slug>`.
- **`/dia/[data]`** (aba Liturgia):
  - **Seletor de celebração** (chips dos dias litúrgicos da data; principal por padrão) → troca o
    dia exibido (`?dia=`).
  - **Seletor de Comum** (chips) quando o dia tem `categorias` (`?usarComum=`).
  - **Filtro de fonte/variante** (Todas/Missal/Gradual/Simples) para as antífonas.
  - **Badge de proveniência** por item (`origem`: Comum / Do Domingo / Ad libitum + `fonte`).
  - **“Opções alternativas”** (colapsável): ad libitum + outros Comuns.
- Validado em SSR (`/dia/{data}` 200): Santo Agostinho mostra chips de celebração + Comum
  (Pastores/Doutores) + Fonte; São Camilo (facultativa) resolvido via `?dia=`.
- **Fase 4 (lib):** extrair `lib/liturgia` + adapters (arquivo/BD) e migrar o Nuxt.
- **Fase 5 (Simples):** acervo do Graduale Simplex.

## 11. Pendências/propostas
- Nome do campo de uso: **`uso`** (proposta).
- Formato de `opcoes_alternativas` e a **Regra V** (plural/concatenar nomes): definidos na etapa do
  **montador de saída** (estrutura inicial já esboçada em §4).
- Valor da substituição de `(Nome)`: `DiasLiturgicos.nome` (proposta; ou nome curto).
- **Juntar dias litúrgicos que hoje são separados no cadastro** (desafio de exibição) — **anotado**:
  a **Regra V** cobre santos que compartilham o **mesmo Comum** (usa o Comum uma vez, plural).
  Se forem de Comuns **diferentes**, cada um mantém a própria liturgia (alternável na tela).
  Decidir depois se criar-se-á um “dia combinado”.
- **Normalização do `variante`**: feita (406 itens; campo `opcao`). Restam **13 contextuais**
  (`(Tempo Pascal)`/`(Comum)`) e **25 `longa`/`breve`** (forma de leitura — avaliar campo `forma`).
- **Eixo de contexto/tempo no item** (ex.: `tempo` = `pascal`): necessário para os **formulários
  pascais distintos** (`santos-carlos-lwanga`, `sao-bonifacio`), hoje com **chave duplicada** (2
  arquivos com erro no validador). Alternativa: representar só o texto-base e aplicar a **Regra VI**.
- **Regra VI — Aleluia Pascal** (dinâmica por `tempo`): implementar no montador de saída.
- **Duplicação féria↔domingo**: **✅ resolvida** — **1.500 itens** removidos (iguais ao domingo);
  a **Regra I** (por `slot|variante`) herda. **8 casos mistos** anotados em
  [`conteudo/DUPLICADOS-FERIAS.md`](conteudo/DUPLICADOS-FERIAS.md). Ver `PENDENCIAS.md` #20.
- **Divergências féria×domingo** (#23): **306** itens de férias que **não** coincidem com o domingo
  — analisar (variação legítima × item deslocado). Relatório:
  [`conteudo/DIVERGENCIAS-FERIAS.md`](conteudo/DIVERGENCIAS-FERIAS.md).
- **Vincular Comuns/ad libitum aos dias** (#22): comparar textos **tolerando diferenças de tradução**
  (mesma origem bíblica), associar via `categorias` e **remover de férias/domingos** o que for de
  Comum (ex.: `tc-s27-ter` — ad libitum de São João Batista).
