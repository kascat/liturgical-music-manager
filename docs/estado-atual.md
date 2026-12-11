# Estado atual e histórico recente

Registro **mutável** do que foi entregue recentemente e do que está em andamento. Atualize
ao finalizar tarefas relevantes. Para o funcionamento em si, ver `docs/frontend.md`,
`docs/arquitetura.md`, `docs/api/` e `docs/plans/`.

## Contexto da entrega atual (handoff)

> **Branch:** `feat/advento-2-admin-cantos` (a partir de `main`).
> **PR:** descrição em [`docs/pr/feat-advento-2-admin-cantos.md`](pr/feat-advento-2-admin-cantos.md)
> (a PR é aberta manualmente pelo dono).
> **Escopo:** importação/revisão da **2ª semana do Advento** (2026-12-06…12) + melhorias de
> **filtros/classificação**, **Configurações**, **lista/formulário de dias** e **vínculos de conteúdo**.
> **Migration:** `20261204120000_add_configuracoes` (tabela `Configuracao`).

### Importação (2ª semana do Advento)
- **Dias:** `adv-s2-dom` (ano B) + `adv-s2-seg`…`adv-s2-sab`; paralelos **Santo Ambrósio**,
  **Imaculada**, **São João Diego**, **N. S. de Loreto**, **São Dâmaso I**, **N. S. de Guadalupe**.
- **Liturgia:** `adv-s2-sab` completado com o Missal (p. 109); Loreto/Dâmaso criados com Coleta
  própria (Missal p. 875) + Comum + leituras da féria; Guadalupe importada. Reimportação:
  **115 criados + 90 atualizados**; `liturgia:validar` 0 erros.
- **Cantos:** post `DgVDc4QFagS` + playlist `PLVOCtzagiCr8` (Leonardo Filgueira): **115 itens**
  (73 criados + 42 enriquecidos; 109 com vídeo, 6 sem vídeo, 7 cifras). **4 duplicatas
  mescladas** (Eis que de longe, Maria do sonho, Ave Rainha, Salmo 147 B). `anos` dos salmos
  corrigido para **B** e aclamações para **A/B/C**.
- **Fontes complementares:** gradualromano (54 melodias/10 salmos + 1 salmo do sábado),
  Hinário Católico (partituras), Edições CNBB (Drive de cadernos/áudios + playlist
  `PLA3udg3vLd08`); criados “Por ele esperem” (#679) e “Vem, Espírito Santo, Vem” (#680).
- **HTML do PT:** ampliado até **2026-12-12** (manifesto com **2.172** arquivos), nos dois
  espelhos; regra local × online em `INSTRUCOES.md` §2.1 e `FONTES-WEB.md`.
- **Base atual (2026-12-11):** `DiasLiturgicos` 653 · `Canto` 671 · `CantoDia` 623 ·
  `CantoConteudo` 283 · `DiaConteudo` 768 · `Calendario` 6068 · `Configuracao` 1.
  Na 2ª semana: `adv-s2-dom` 21 itens/126 cantos; férias 12/1; Guadalupe 12/12;
  Loreto/Dâmaso 5/0.

### Funcionalidades entregues
- **Filtros admin/público:** dias em multi-seleção; tempo expandido (genérico + semanas +
  dias do tempo, sem santos); semana litúrgica; badges de vínculos; data de cadastro no
  admin; busca pública sem filtros internos e sem data.
- **Configurações:** `/admin/configuracoes` (abas Geral/Drive/Backup); flag
  `exibirLiturgiaDia`; Drive no BD; `/admin/backup` e `/admin/drive` redirecionam.
- **Dias:** lista em linhas multi-linha (com `_count` de liturgia/cantos/datas); formulário
  com todos os campos (`nomeLiturgicoCurto`, `categorias`), **Liturgia vinculada** para
  editar/adicionar `DiaConteudo`; `slot`/`tipo`/`variante`/`uso`/`forma` em selects;
  `regra`/textos em **auto-grow**.
- **Cantos:** `CantoConteudo` visível/editável (add/editar/remover); `ConteudoPicker` com
  título/referência/prévia (sem texto integral no seletor); observação/nota auto-grow.

### Regras/decisões importantes
- `CantoDia` = “usado neste dia”; `CantoConteudo` = “é este item da liturgia (antífona/salmo/…)
  deste dia”. O segundo é uma **relação** com `DiaConteudo`, não texto livre.
- `semanaSlug` e `tempo` **não são exclusivos**: a semana localiza/herda; o tempo classifica,
  filtra e resolve dias avulsos. O runtime recompõe o tempo pela data; o formulário
  autopreenche o tempo ao escolher a semana.
- `regra` é **documentação** (não entra no cálculo); `slot` é vocabulário canônico
  (`SLOTS_CONTEUDO`); novos slots/tipos entram nas constantes.
- `sugestao` = “Sem cifra”; `rascunho` = Pendente (não oculta); `naoListar` = oculta listagens.
- `Configuracao` é singleton (id=1); o antigo `data/drive-config.json` é migrado no primeiro acesso.

### Deploy/build
- `.dockerignore` (sem `data/`, `docs/`, `node_modules`, `.nuxt`, `.output`, `.git`, `.env`) e
  `NODE_OPTIONS=--max-old-space-size=2048` no `Dockerfile` para evitar OOM de heap no Nitro
  (default ~512 MB). O swap de 2 GB é suficiente para o build; se o host tiver pouca RAM,
  aumentar o swap ou reduzir o heap.

### Validação e comandos
- `docker exec liturgical-music-dev npm run liturgia:validar -- --dir=data/liturgia/conteudo`
- `npm run test:liturgical`, `test:regras-cantos`, `test:liturgia-conteudo` e `npm run build`
- `curl '/api/cantos?tempo=advento'`, `/api/dias/select`, `/api/admin/dias/:id/conteudos`,
  `/api/dia/conteudo?data=2026-12-06` (flag `config.exibirLiturgiaDia`).

### Pendências conhecidas
- 6 cantos do post da 2ª semana sem vídeo; antífonas do gradualromano com nomes genéricos
  (`rascunho`); vídeos CNBB em inglês anotados; Loreto/Dâmaso sem cantos do Comum vinculados;
  `adv-s2-sab` é férias suprimida por Guadalupe; `tc-s34-dom` estrutural vazio (Cristo Rei);
  leituras pt-PT provisórias (PENDENCIAS #26/#27/#36). Detalhes:
  [`2026-advento-2/revisao-vinculos.md`](plans/cadastro-automatico-cantos/dados/2026-advento-2/revisao-vinculos.md)
  e [`PENDENCIAS.md`](liturgia/conteudo/PENDENCIAS.md).

## Entregue recentemente

- **Tempo litúrgico em dias com semana (2026-12-11):**
  - Corrigida a regra do formulário que dizia “preencher apenas quando não houver semana”:
    **semana e tempo podem ser preenchidos juntos**. O motor usa a semana para
    localização/herança e o tempo para classificação/filtros, resolução de dias avulsos e
    regras de cor/conteúdo; o runtime do dia recompõe o tempo pela data.
  - Ao escolher uma semana, o formulário **autopreenche** o tempo com o tempo da semana
    (antes ele era limpo), mantendo o campo editável. `docs/banco-de-dados.md` e
    `docs/frontend.md` atualizados.

- **Liturgia do dia: campos padronizados/auto-expansíveis e adicionar conteúdo (2026-12-11):**
  - `regra` virou `AutoGrowTextarea` e foi documentada como **não usada no cálculo** (o motor
    usa slug/tipo/semana/diaSemana/tempo/dataFixa).
  - O editor de `DiaConteudo` (`DiaConteudoEditor`) usa **selects** para `slot`/`tipo`/`variante`/
    `uso`/`forma` (constantes `SLOTS_CONTEUDO`, `TIPOS_CONTEUDO`, …) e **textareas auto-expansíveis**
    para `refrão`/`texto`/`textoLatim`/`observação`.
  - É possível **adicionar manualmente** itens de liturgia ao dia (`POST
    /api/admin/dias/:id/conteudos`), além de editar os existentes.
  - A observação dos vínculos de conteúdo do canto também é auto-expansível e preserva quebras de linha.

- **Dias litúrgicos — lista/formulário reformulados + edição da liturgia (2026-12-11):**
  - Lista de dias em **linhas multi-linha** (nome/nome curto/slug; badges de tipo, grau,
    tempo, semana, data fixa, prioridade, cor; regra; Comuns e contagens `_count` de itens de
    liturgia/cantos/datas). Filtros: busca, tempo, tipo e Comum.
  - Formulário com **todos os campos** de `DiasLiturgicos`, incluindo `nomeLiturgicoCurto` e
    `categorias` (checkboxes dos 7 Comuns).
  - Seção **Liturgia vinculada** no formulário do dia: lista os `DiaConteudo` com prévia e
    permite **editar inline** todos os campos do item (via `PUT /api/admin/dias/:id/conteudos/:id`).
  - Formulário do canto: o seletor de conteúdo virou `ConteudoPicker` (lista multi-linha com
    título/referência/prévia) e os vínculos já existentes agora podem ser **editados**
    (trocar item/observação), não só removidos. A prévia usa
    `GET /api/admin/dias/:id/conteudos?preview=1` (sem texto integral).
  - API/`DiasLiturgicos`: `POST/PUT` gravam `categorias`/`nomeLiturgicoCurto`; listagem traz
    `_count`; novos endpoints de conteúdos do dia. Build/testes OK.

- **Vínculos `CantoConteudo` visíveis e editáveis (2026-12-11):**
  - As listas admin/pública agora trazem `conteudos` e o `CantoVinculos` exibe badges
    “Dia — Conteúdo” (ex.: “2º Domingo do Advento — Antífona de entrada (Gradual)”).
  - Formulário admin ganhou a seção **Conteúdo litúrgico**: lista os vínculos atuais e
    permite adicionar (escolher dia → `DiaConteudo` via `GET /api/admin/dias/:id`) e remover;
    `POST/PUT` gravam `CantoConteudo` (`diaConteudoId` + `observacao`) e o clone copia.
  - `/canto/[id]` ganhou o card **Vínculos litúrgicos** (conteúdos, dias com anos/paridade,
    semanas e data de cadastro) e o cabeçalho passou a usar `genericoTempos`.
  - APIs de detalhe (admin/pública) e listagem incluem `conteudos`; documentação atualizada.

- **Filtros/classificação de cantos + tela de Configurações (2026-12-11):**
  - **Admin:** dia litúrgico em **multi-seleção** (busca remota, chips, dropdown flutuante);
    **tempo litúrgico** expandido no backend (genérico + semanas do tempo + dias do tempo,
    sem santos com `tempo` nulo); filtro de **semana litúrgica**; cada item agora tem uma
    3ª linha com badges de dias/anos A/B/C/paridade/semanas/tempos e a data de cadastro.
  - **Público:** mesmos filtros (sem Pendentes/SC/NL) e mesmos badges (sem data).
  - **Configurações:** nova tela `/admin/configuracoes` com abas **Geral/Drive/Backup**;
    flag `exibirLiturgiaDia` (quando desligada, `/dia` mostra só o link do Pocket Terço);
    Drive migrado de `data/drive-config.json` para o banco (model `Configuracao`).
    `/admin/backup` e `/admin/drive` redirecionam para as abas.
  - Migration `20261204120000_add_configuracoes`; `npm run build` e testes OK.

- **2ª Semana do Advento — liturgia + cantos (2026-12-04):**
  - **Liturgia:** `adv-s2-*` conferidos/importados; `adv-s2-sab` completado com o Missal
    (p. 109) + extensão do domingo; **Loreto** e **Dâmaso** criados (Coleta própria p. 875 +
    Comum + leituras da féria); **Guadalupe** importada. 115 itens criados + 90 atualizados;
    `liturgia:validar` 0 erros. Nota em `PENDENCIAS.md` #36.
  - **Fonte PT:** HTML de **2026-12-06 → 2026-12-12** coletado e salvo nos dois espelhos;
    manifesto atualizado para **2.172 arquivos** (até 2026-12-12).
  - **Cantos (post + playlist):** 115 itens (109 com vídeo, 6 sem vídeo, 7 cifras); 73 criados
    + 42 enriquecidos; 4 duplicatas mescladas (Eis que de longe, Maria do sonho, Ave Rainha,
    Salmo 147 B); `anos` dos salmos corrigido para **B** e aclamações para **A/B/C**.
  - **Fontes complementares:** `cantos:gradual` (54 melodias/10 salmos), **Hinário Católico**
    (partituras), **Edições CNBB** (Drive de cadernos/áudios + playlist `PLA3udg3vLd08`);
    criados “Por ele esperem” (#679) e “Vem, Espírito Santo, Vem” (#680). Catálogo em
    [`fontes/FONTES-WEB.md`](plans/cadastro-automatico-cantos/fontes/FONTES-WEB.md).
  - Relatório: [`2026-advento-2/revisao-vinculos.md`](plans/cadastro-automatico-cantos/dados/2026-advento-2/revisao-vinculos.md).

- **Revisão das 3 últimas importações + cantos (2026-12-03):**
  - **Liturgia:** os 5 arquivos sinalizados da 34ª semana (`santa-catarina`,
    `santa-cecilia`, `santos-andre-dung-lac`, `sao-clemente`, `sao-columbano`) foram
    corrigidos (refrão do salmo em `refrao`; `(R.)`/“Refrão”/“Ou:”/cabeçalhos removidos;
    aclamação colada recortada; Evangelho até “Palavra da salvação.”). **Canônicos
    sincronizados** com o work (Catarina, Isabel, Clemente, Columbano, Francisco Xavier,
    Ambrósio, Alberto Magno, Gertrudes, Margarida, Dedicação, João Damasceno, João Diego,
    Nicolau), `adv-s1-seg` com primeira leitura A/B/C e as férias da 33ª que faltavam
    (`tc-s33-qui` ferial II; `tc-s33-sex` ferial I), com referências de salmo completadas.
    Reimportados com `--apply` e
    validados (`liturgia:validar`, `test:liturgia-conteudo`, `test:liturgical`,
    `test:regras-cantos`). PENDENCIAS #35 resolvida; relatório
    [`REVISAO-TEXTOS-3-IMPORTACOES.md`](liturgia/conteudo/REVISAO-TEXTOS-3-IMPORTACOES.md).
  - **Fonte do PT:** local só ia até 2026-11-18; os HTMLs de **2026-11-19 → 2026-12-05**
    foram buscados no site, salvos nos dois espelhos e o manifesto foi atualizado (2.165
    arquivos). Regra documentada em `INSTRUCOES.md` §2.1, `fontes/pocketterco.md` e
    `fontes/pocketterco/README.md`: local para datas cobertas; datas atuais/novas → buscar
    online e **salvar antes de extrair**.
  - **Cantos:** 1ª do Advento revisada (119 itens; 112 com vídeo, 7 sem vídeo; Velas/Final
    liberados; `#517` corrigido para “Vigia esperando a aurora”); ver
    [`2026-advento-1/revisao-vinculos.md`](plans/cadastro-automatico-cantos/dados/2026-advento-1/revisao-vinculos.md).
    33ª/CR mantêm as revisões existentes (36 dúvidas de vínculo do 33º e cantos sem vídeo).

- **Cantos — artistas por papel, liberação por vínculo certo e status no admin (2026-11-28):**
  - **Artistas por papel:** quando a fonte explicita (ex.: “Tradução: Lucas Cardoso”, “Música:
    Marcela Buback”), o papel vai no array `artistas`; sem explicitação, só o nome. O #537 já
    está nesse formato.
  - **Ascensão:** a importação da liturgia **não** cascateia cantos. Rodei
    `npm run cantos:gradual -- --dias=ascensao --apply` → **6 URLs, 1 salmo, 18 melodias**,
    com `anos`/`CantoConteudo` por ciclo (A/B/C). “Data est mihi” verificado: não está no
    Comum dos Pastores; é próprio da Ascensão A (vínculo com o santo removido).
  - **Liberação por vínculo certo:** cantos importados por antífona/salmo/evangelho passaram
    a `naoListar=false` e `rascunho=true`: **51** do gradualromano/salmo (35 atualizados) +
    **91** do post do 1º Advento nos momentos Abertura/Oferiório/Salmo/Aclamação/Comunhão.
    Em **2026-12-03** os **18** Velas/Final restantes foram revisados e liberados
    (`naoListar=false`); restam sem vídeo apenas 7 do Advento (mantidos listados com
    `rascunho`). `sugestao`
    agora significa **“SC = Sem cifra”** (`sugestao = !cifra`); o #537 tem cifra → sem SC.
  - **Admin:** filtro **“Não listado (NL)”**; coluna **Status** com **Ok** (verde) ou badges
    **P** (amarelo escuro), **SC** (azul) e **NL** (vermelho). Labels do front: “Sem cifra
    (SC)” no form e nos filtros; o campo no banco segue `sugestao`.
  - Documentado em `PROCESSO.md` §9.8/§15.5, skill §3.6, `docs/frontend.md` e `AGENTS.md`.

- **Cantos/liturgia — decisão multi-dia FX × Ascensão × São José (2026-11-28):**
  - **Liturgias importadas/confirmadas:** `ascensao` (21 itens) e `sao-jose` (15 itens) no
    `DiaConteudo`; Ascensão corrigida (2ª leitura A/C `Ef 1,17-23`; B `Ef 4,1-7.11-13` breve;
    coleta alternativa `opcao=1`). Calendário já tinha as datas.
  - **#537 “Estes são os sinais”:** título = “Estes são os sinais”; papel litúrgico na
    referência; **letra da descrição no `cifra`**; autores “Lucas Cardoso / Marcela Buback”;
    vínculo com **Ascensão (Ano B)** + **São Francisco Xavier** (todos os anos); removido link
    errado de “Partitura” que apontava para o YouTube.
  - **#536 “EIS OS SINAIS”:** referência `R.: Mc 16,17.18 (GR); E.: Sl 88,2-7.20-23.25.29 (LH)`
    e observação ao usuário; vínculo Ascensão (B).
  - **#538 “Data est mihi”:** é a comunhão da **Ascensão (Ano A)** (`Mt 28,18-19`), não o
    próprio de São Francisco Xavier; vínculo com o santo removido.
  - **#534/#535 (São José/Oferiório):** vinculados também a **São José** (`Sl 88,25`), mantendo
    São Francisco Xavier.
  - **Processo atualizado:** `PROCESSO.md` §9.8 (etapas obrigatórias) e §15.5 (caso), skill
    §3.6 — YouTube sempre, multi-dia, nome × referência × dia, letra/cifra, nada se perde.

- **Cantos — gradualromano + salmos do PT na 1ª semana do Advento (2026-11-28):**
  - Novo importer `scripts/importar-gradualromano.ts` (`npm run cantos:gradual`): lê os links
    de melodia do **gradualromano.com.br** dos JSONs do PT e os vídeos dos **salmos** do PT.
  - **40 melodias**: 28 cantos do gradualromano (entrada/ofertório/comunhão) + 10 salmos;
    alguns enriqueceram cantos do post do Instagram (dedup por vídeo). Vínculos:
    Gradual do domingo → domingo + `Canto.semanas=["advento-1"]`; variantes de dia
    (`quarta-feira`/`sexta-feira`) → só o dia; santos → o santo; salmos → `salmo_1`
    (`CantoConteudo`; domingo A/B/C).
  - Links de **vídeo, partitura e cifra** (site + descrição do YouTube); novos cantos com
    `naoListar=true`, `rascunho=true`, `sugestao=true`.
  - **Santo André** sem melodias no gradualromano; só o salmo. Salmos do PT viram cantos
    com `momentos=["Salmo"]`.
  - Documentado em `fontes/gradual-romano.md` §7 e `PROCESSO.md` §15.4.

- **Cantos — 1º Domingo do Advento, Ano B (post `DgC3zUkFTeB`, playlist `PLe4xSo2E7DCM`)
  (2026-11-28):**
  - Post de 18 slides transcrito em `extracao.md`; playlist de **121 vídeos**; descrições de
    **77 vídeos** extraídas; casamento por título/autor/posição + `overrides.json` manuais.
  - **119 itens** processados → **116 cantos** após **3 mesclagens** do mesmo canto em
    momentos diferentes (Marcela Buback, Gabriel Coelho Soares e Marcelo Koychi) e **1
    renomeação** (salmo A12). **7 sem vídeo** (não estão na playlist), **31 pendentes**
    (score baixo/manual), **5 com cifra** extraída da descrição e **144 links** (vídeos/
    partituras/cifras).
  - Vínculos: todos no `adv-s1-dom`; **salmo 79(80) só Ano B** (`anos=["B"]`); antífonas e
    aclamação **sem restrição de ano** (estáveis A/B/C). **Semana `advento-1` não vinculada**:
    no Advento cada féria tem antífona própria do Missal (regra do Tempo Comum não se aplica);
    o Gradual repetido pode ser ligado à semana depois via `CantoConteudo`.
  - Novos cantos criados com `rascunho=true`, `sugestao=true`, `naoListar=true` (revisão no
    admin). Notas técnicas em `nota`; `observacoes` permanece para o usuário final.
  - QA: auditoria de similares **0 duplicatas novas** (restam 4 pares antigos do 33º/Cristo
    Rei, todos versões intencionais); `cantos:limpar-links` dry-run **0 duplicados**.
  - Artefatos: `docs/plans/cadastro-automatico-cantos/dados/2026-advento-1/` (`extracao.md`,
    `matches.md`, `relatorio.md`, `decisao.*.json`, `vinculos.json`, `overrides.json`,
    `youtube*.json*`).

- **Cantos — separação observação pública × nota interna (2026-11-28):**
  - Nova coluna `Canto.nota` (migration `20261128120000_add_canto_nota`) para **notas
    internas de IA/Admin** (importação, correções, pendências técnicas). `Canto.observacoes`
    continua sendo o texto **visível ao usuário final**.
  - Admin: novo campo **“Nota interna (IA/Admin)”** abaixo de “Outras informações”, exibido
    só no cadastro/edição. A API pública `GET /api/cantos/:id` **não** expõe `nota`; o
    `GET /api/admin/cantos/:id` (auth) expõe.
  - Importador `scripts/importar-cantos-instagram.ts` passou a gravar as notas técnicas em
    `nota` (e lê créditos de `nota`, com fallback para `observacoes` legado).
  - **Migração aplicada (2026-11-28):** `npm run cantos:migrar-notas -- --apply` moveu as
    notas técnicas (`[auto …]` e `[revisão …]`) de **206 cantos** dos 2 últimos posts/listas
    para `nota`; `observacoes` ficou só com texto público (0 marcadores técnicos restantes).
  - Regra de vínculo de antífonas documentada (Advento × Tempo Comum) no `PROCESSO.md` §9.7 e
    na skill de importação (§3.3.2).

- **Pendências resolvidas com o Missal (2026-11-28):**
  - **#30 Cecília:** o Missal traz só a **Coleta própria** e remete ao **Comum dos Mártires IV
    (para uma virgem mártir)**; o JSON já contém esses textos com o nome aplicado. As
    leituras são do Lecionário (pt-PT provisório). Era proveniência, não conteúdo.
  - **#31 Imaculada:** `ordemDestaque` passou de 70 para **90** (CSV + referência + DB via
    `db:sync`); em **2024-12-08** ela é o principal, sobre o 2º Domingo do Advento.
  - **#32 flexão de gênero:** os Comuns ficam com **um registro** e o marcador `(Nome)`;
    onde o Comum é masculino e a santa é mulher, o texto do Missal foi **flexionado no
    próprio dia** (Santa Catarina — Comum IV; Santa Margarida — Comum III obras de
    misericórdia).
  - **#33 33ª semana completada:** **Santo Alberto Magno**, **Santa Gertrudes**, **Santa
    Margarida da Escócia** e **Dedicação das Basílicas** importados com Missal (coletas/
    próprios) + leituras do Lecionário; **Santa Isabel** recebeu as leituras próprias.
    **Roque González** não tem leituras próprias no Lecionário pt-PT local (a Missa do dia
    usa as da féria).
  - **#27** segue **bloqueada**: o Missal não tem leituras e não há Lecionário pt-BR local;
    os textos dos santos continuam em pt-PT provisório (artefatos de OCR normalizados).
  - `DiaConteudo` = **613 itens**; `liturgia:validar` 0 erros/avisos; testes passaram.
- **Missal Romano (Brasil, 2023, pt-BR) como fonte de verdade (2026-11-28):**
  - PDF (1270 pp.) + texto extraído (`pdftotext -layout`) movidos para
    `docs/liturgia/curadoria-multifonte/dados/fontes/missal-romano/` (`bruto/` e `texto/`).
    Ambos **locais e ignorados no git** (`.gitignore` raiz + staging); só o README e o
    mapeamento são versionados.
  - Documentação: `dados/fontes/missal-romano/README.md` e
    `fontes/missal-romano.md` (com trechos normativos), `dados/fontes/README.md`,
    `docs/liturgia/README.md` e `AGENTS.md`.
  - **Regra:** o Missal é verdade para antífonas/orações/rubricas/Comuns/precedência; **não
    contém as leituras bíblicas** (continuam no PT/Lecionário).
  - **Comuns (7) refeitos** a partir do Missal (antes eram paráfrases): Pastores (III.B.1),
    Doutores (I.1), Mártires (B.1), Virgens (II.1), Santos (I.B.1), Nossa Senhora (1.1);
    antífonas do Missal em `variante=missal`, Gradual mantido. PENDENCIAS #29 ✅.
  - **Coletas próprias adicionadas:** João Damasceno, Nicolau e João Diego (1ª semana) e
    Clemente, Columbano e Catarina (34ª semana), conforme o Missal (#28 ✅).
  - Conferidos sem alteração: André, Francisco Xavier, Ambrósio, Imaculada, Cecília (Coleta),
    André Dũng Lạc, Isabel, Roque González, Apresentação, 33º Domingo e Cristo Rei.
  - Novas pendências: #30 (Cecília próprio × Comum), #31 (Imaculada vence o domingo em 8/12) e
    #32 (flexão de gênero/número nos Comuns). `DiaConteudo` = **576 itens**.
- **Liturgia — 1ª semana do Advento, A/B/C + par/ímpar, domingo/férias e santos paralelos
  (2026-11-27):**
  - **7 dias da semana** (`adv-s1-dom` A/B/C + `adv-s1-seg`…`sab`) importados. As **férias do
    Advento têm um único conjunto** de leituras (não variam por paridade), válido para Par e
    Ímpar; só o domingo varia A/B/C.
  - **Variação de ciclo corrigida:** a **segunda-feira da 1ª semana** usa **Is 4, 2-6 no Ano A**
    e **Is 2, 1-5 nos Anos B/C** (o domingo A já leu Is 2,1-5). Antes estava gravada só como
    `*`; agora há variantes A/B/C confirmadas no PT (2021–2025) e no Lecionário.
  - **Santos que caem na 1ª semana** (todos com `categorias`): Santo André (festa, próprio
    PT-BR; suprimido em 2025 pelo domingo), São Francisco Xavier e Santo Ambrósio (antífonas/
    orações próprias PT-BR + **leituras próprias pt-PT**), Imaculada Conceição (solenidade,
    próprio PT-BR) e as memórias facultativas São João Damasceno, São Nicolau e São João Diego
    (**Comum** + **leituras pt-PT**). Ambrósio teve as leituras ferais removidas (ficam em
    `adv-s1-sab`).
  - **Import:** 14 dias, **157 itens** criados; `DiaConteudo` passa a **558 itens / 42 dias +
    7 Comuns**. `liturgia:validar`: 0 erros/avisos; `test:liturgia-conteudo`: todos passaram.
  - **Auditoria:** `liturgia:auditar-semana` agora também considera os JSONs de trabalho em
    `data/liturgia/conteudo/dias`.
  - **Pendências:** #27 (leituras pt-PT provisórias dos santos) e #28 (confirmar próprios das
    memórias facultativas no Missal).
  - **Fontes:** Pocket Terço (antífonas/orações e leituras PT-BR dos dias) + Lecionário
    pt-PT (`docs/liturgia/curadoria-multifonte/dados/fontes/`) para as leituras próprias dos
    santos.
- **Liturgia/Comuns — estrutura e importador inicial (2026-11-24)**:
  - Migration `20261124170000_add_liturgia_conteudo_comuns`: `DiaConteudo`,
    `CantoConteudo`, `DiasLiturgicos.categorias`/`nomeLiturgicoCurto`.
  - Scripts: validador v3, importador (`--dry`/`--apply`, Comuns sintéticos, `categorias`,
    mídia paralela em `data/liturgia/midia`, `--only`/`--prune`) e teste de fumaça.
  - Motor/resolver: próprio do dia > Comum > herança féria→domingo; `ORDEM_SLOT` inclui
    Vigília Pascal/extras; `(Nome)` substituído no Comum.
  - API `GET /api/dia/conteudo` e bloco “Liturgia do dia” na `/dia/[data]`, com badges
    A/B/C vs Par/Ímpar **só quando cabíveis**, alternador **Latim/Vernáculo** por item e
    seletores de celebração/Comum. Ao trocar para um dia secundário, leituras/salmos que
    faltarem vêm do dia principal (`origem=principal`).
  - **Amostra validada:** 8 dias + 7 Comuns = **199 itens** (Vigília Pascal, Natal Noite/Dia,
    Santo Agostinho via Comum, feria herdando do domingo, 33º Domingo e Cristo Rei).
  - **33º Domingo/Cristo Rei/34ª semana revisados (2026-11-24):** liturgia da semana 33
    importada (7 dias + 3 santos) e, nesta sessão, a **34ª semana** (6 dias) + Cristo Rei;
    total **399 itens / 28 dias + 7 Comuns**.
    - **33º:** 58 próprios (54 completos + 4 sem vídeo), 41 genéricos do TC (dia/semana
      removidos, `genericoTempos=tempo_comum`), 29 vínculos de semana, 58 de conteúdo.
    - **Cristo Rei (revisão):** **87 próprios**, **29 genéricos do TC**, **0 incertos** e
      **#318** como **34ª semana/34º Domingo (A/B/C)**, com `Canto.semanas` + `CantoDia` em
      `tc-s34-dom`. 37 cifras (34 extraídas de descrições);
      7 próprios sem vídeo; 141 vínculos `CantoConteudo`.
    - **Decisões:** `#291` (Cristo Rei C), `#312` (B), `#353` (A), `#383`/`#384`, `#385`
      (C), `#390`/`#391` próprios; `#321`, `#323`/`#324` (Aspersão, todos os tempos),
      `#362`, `#386`, `#396` genéricos. Corrigido: `#318` voltou a `Canto.semanas` e está em
      `tc-s34-dom`, sem restrição de ano (A/B/C).
    - **API:** `/api/dia/cantos` passou a filtrar cantos de `CantoConteudo` por ciclo/ferial,
      evitando que um canto do Ano C apareça no Ano A.
    - **Santos/memórias da 34ª semana (2026-11-24):** Santa Cecília, São Clemente I, São
      Columbano, Santo André Dũng Lạc e Santa Catarina de Alexandria importados com
      **leituras/salmo/aclimação/evangelho** (Lecionário pt-PT provisório), antífonas/orações
      próprias (Cecília/André) ou do **Comum** (`categorias`); cada um tem seu próprio
      conteúdo. A **Missa do dia** (primeiro item) faz a mistura explícita. O principal de
      24/11 (André) deixou de ficar vazio. Total: **399 itens/28 dias**.
    - **Fontes brutas locais:** os 64 PDFs do Lecionário pt-PT, o IGMR e os 2.148 HTMLs do
      Pocket Terço foram movidos para `docs/liturgia/curadoria-multifonte/dados/fontes/`
      (ignorados no git, documentados); não usar a pasta externa.
    - **Auditoria:** `npm run liturgia:auditar-semana -- --inicio=...` lista todos os dias
      litúrgicos/alternativos de cada data e lacunas.
    - **Seletor/API:** o primeiro item é **“Liturgia do dia (Missa)”** (modo `dia`); os demais
      mostram a **liturgia própria** do dia; todos os dias litúrgicos da data aparecem no
      seletor, e o badge de cor acompanha o dia escolhido. Em memória obrigatória com féria, o
      modo `dia` usa antífonas/orações do principal + leituras da féria; o modo `próprio` não
      mistura.
    - **`#318` corrigido:** `Canto.semanas=["tempo-comum-34"]` + `CantoDia` em `tc-s34-dom`,
      sem restrição de ano; antífonas do TC são estáveis em A/B/C (leituras variam).
      Validado com o PT em 2024-11-22, 2025-11-22, 2025-11-24 e 2026-11-24 (par/ímpar).
    - Relatório desta rodada: `docs/plans/liturgia-santos-34-semana.md`.
    - **`#227`** (salmo de Reginaldo Veloso) e **`#360`** (“Salmo 8”): cifra/letra extraídas
      da descrição do vídeo.
    - Relatórios:
      `docs/plans/cadastro-automatico-cantos/dados/revisao-genericos-2026-11-24.md` e
      `revisao-cristo-rei-34-2026-11-24.md`.
    - **Próxima sessão:** revisão completa dos **206 cantos** (33º + Cristo Rei + #318),
      com liturgia, título, autores, descrição, letra/cifra, links, ano/paridade e flags.
      Handoff: `docs/plans/cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md`;
      inventário: `docs/plans/cadastro-automatico-cantos/dados/inventario-33-cristo-rei.csv`.
  - Conteúdo completo **não** foi importado: os JSONs ainda precisam de revisão. Inventário e
    operação em `docs/plans/liturgia-conteudo-local.md`; plano em
    `docs/plans/liturgia-comuns-e-vinculos.md`; revisão do 33º em
    `docs/plans/cadastro-automatico-cantos/dados/2026-tempo-comum-33/revisao-vinculos.md`.

- **Cadastro automatizado de cantos — 2ª importação (Cristo Rei, 2026-11-22)**:
  - **118 itens**: **107 criados** (`rascunho`+`sugestao`+`naoListar`) e **11 enriquecidos**
    (inclusive cantos do post anterior, como “Bendito sejas, Senhor Deus!”).
  - **1 canto da 34ª semana** (“O Senhor vai falar-nos de paz”) vinculado a
    `tc-s34-dom` + `tempo-comum-34`, **não** a `cristo-rei`, via `vinculos.json` (mecanismo
    interino até a liturgia/antífonas existirem). Ver a revisão de 2026-11-24 acima.
  - **1 mesclagem**: “Jesus Cristo ontem, hoje e sempre” (Abertura/Final) unificado em um
    canto com dois vídeos/momentos.
  - QA: **0 duplicatas** no lote; 1 par de versões intencionais (Sl 28 × Sl 71).
  - Docs: `docs/plans/cadastro-automatico-cantos/dados/2026-cristo-rei/` e
    [`dados/INDICE.md`](plans/cadastro-automatico-cantos/dados/INDICE.md).

- **Cadastro automatizado de cantos — primeira importação (33º Domingo do TC, 2026-11-15)**:
  - Fluxo em `docs/plans/cadastro-automatico-cantos/`: extração do post do Instagram,
    playlist do YouTube, casamento post ↔ vídeo, enriquecimento por descrições e cadastro.
  - Scripts: `scripts/preparar-cantos-instagram.ts` (parser/casamento),
    `scripts/extrair-descricoes-youtube.ts` (autores/refs/links das descrições),
    `scripts/importar-cantos-instagram.ts` (dry-run/`--apply`, Prisma),
    `scripts/limpar-links-duplicados.ts` (normalização YouTube/Drive) e
    `scripts/auditar-cantos-similares.ts` (QA de deduplicação).
  - Resultado: **95 cantos criados** (todos `rascunho`+`sugestao`+`naoListar`) e
    **4 enriquecidos** (flags preservadas); **6 sem vídeo** com observação.
  - Ajuste manual: “Anunciaremos teu Reino, Senhor!” complementado com **Pe. José Weber**
    (letra, conforme título do vídeo) e anotado na observação.
  - QA de similares: **0 duplicatas novas** (as 218 ocorrências de mesmo título são versões
    intencionais); no BD antigo há 1 duplicata (#33/#34) e vídeos genéricos compartilhados.
  - Runbook e análise: `docs/plans/cadastro-automatico-cantos/PROCESSO.md` e
    `ANALISE-PRE-CADASTRO.md`.

- **Home: acesso rápido aos dias próximos**:
  - Novo card **Acesso rápido** abaixo do hero, com carrossel horizontal mostrando **duas
    semanas**: do **domingo da semana atual** até o sábado da semana seguinte (14 dias,
    `GET /api/calendario/proximos?inicio=&fim=`).
  - Cada item (menor, ~64px) exibe `QUA` / `18/NOV`, usa a cor efetiva do dia principal
    (fallback para a cor do tempo) e navega para `/dia/<data>`. O trilho abre no domingo.
  - O botão **Liturgia e cantos de hoje** passou a mostrar a data curta e veio antes de
    **Ver calendário litúrgico**.
  - Componente: `components/AcessoRapidoDias.vue`.

- **Cantos: filtro por paridade do ano, "Não listar", clonagem e ajustes de UX**:
  - `CantoDia.paridades` (JSON `Par`/`Ímpar`) ao lado de `CantoDia.anos` (A/B/C). A tela
    do dia e a listagem por dia filtram as duas dimensões em **AND**; vazio ou todos os
    valores = todos. Migration `20261120000702_canto_nao_listar_e_paridades`.
  - `Canto.naoListar`: oculta o canto de **todas as listagens públicas** (busca geral e tela
    do dia), mantendo o acesso direto `/canto/:id`. `Canto.rascunho` (Pendente) virou apenas
    marcador interno e **não oculta mais** cantos.
  - Tags do dia mostram a restrição (`" - Ano: Par"`, `" - Ano: A, C"`).
  - `Sugestão` não esconde mais a cifra; `Canto.tempos` está **deprecado** (usar
    `genericoTempos`) e a seção "Tags informativas" foi removida; "Momentos da missa" foi
    para o card "Uso litúrgico".
  - Links agora podem ser **editados** (mesmo formulário de adicionar). Artistas usam
    autocomplete com busca no backend (debounce e sem acentos). Botão **Clonar** cria uma
    cópia com sufixo `" (Cópia)"` e todos os vínculos.
  - Tela do dia: checkbox à direita e botão **Ouvir** (só com áudio/vídeo) reutilizando
    `CantoMidiaModal`; a `/lista` também usa o rótulo **Ouvir**.
  - Documentação: `docs/plans/concluidos/cantos-filtros-ano-paridade-e-nao-listar.md`.

- **Curadoria multifonte — fonte de cantos (Hinário Católico) — 2026-11-09**:
  - Analisado o **Hinário Católico** (`indice-biblico.html`): ~1.537 itens (antífonas de entrada,
    cantos, arranjos, salmos, ordinário, coro), com partituras PDF, estudo por naipe, celebração e
    referências; mapeamento em `fontes/hinario-catolico.md`.
  - Criado o módulo **`cantos/`**: modelo do canto/associação, processo de curadoria por dia,
    mapeamento para `Canto`/`Link`/`CantoDia`, templates, fontes e prompt (`PROMPT-CANTOS.md`).
  - A associação canto × dia é **decidida pela IA** por referência bíblica/celebração/momento, nunca
    por script fixo. Licença pendente (#30): metadados/links por padrão; conteúdo integral só com
    autorização.

- **Curadoria multifonte — Fase 1: fontes analisadas — 2026-10-30**:
  - Analisadas 5 fontes + GCatholic em `docs/liturgia/curadoria-multifonte/fontes/`:
    Pocket Terço (base), CDML/Música Litúrgica (antífonas/orações/Comuns, PT+LA),
    Gradual Romano (antífonas do Gradual/melodias), Paulus (leituras/evangelho/formulários de Natal),
    Hoje é dia de Liturgia (texto completo/secundária) e GCatholic (calendário/precedência).
  - **Nenhuma descartada**; papéis e matriz fonte × slot em `fontes/README.md` §2. Criada a regra
    `regras/15-comuns-regras-missal.md` (combinação de Comuns, singular/plural, dois santos).
  - **PT ampliado**: +50 dias (2026-09-30 → 2026-11-18), total **2.148 HTMLs**; worklist em
    `dados/inventario/worklist-novos-pt.csv`.
  - Criados `PROCESSO-CORRECAO.md` (auditoria item a item/movimentações) e `MAPA-IMPORTACAO.md`
    (contrato de arquivos/chaves → banco, com colunas novas propostas).
  - Criados o ponto de entrada `COMECE-AQUI.md`, o `PROMPT-INICIAL.md` e o comando
    `/iniciar-importacao-liturgia`: a IA externa já pode começar; regra explícita de que **a IA
    decide cada item** e scripts são só apoio mecânico.
  - Pendências #19–#25 em `curadoria-multifonte/PENDENCIAS.md`; prioridade definida (PT base).

- **Curadoria multifonte do conteúdo litúrgico — preparação — 2026-10-29**:
  - Criada a staging independente [`liturgia/curadoria-multifonte/`](liturgia/curadoria-multifonte/README.md)
    para recurar o conteúdo **por `slug`** a partir de várias fontes, antes do import.
  - Contém: plano/fases, runbook da IA, modelo JSON v3 (proveniência/evidências/lacunas/conflitos),
    plano de importação/colunas, controle de qualidade, templates, mapeamento do PT, cópias das
    regras e dos relatórios do processo antigo, snapshot do canônico (498 dias + 7 Comuns),
    dataset de referência, **HTML do PT em cópia física**, inventário de ocorrências 2018–2030 e
    snapshot do código do sistema (`sistema/`). A pasta é autossuficiente e não usa symlinks.
  - **Nada foi importado/alterado no sistema**; o canônico vigente continua em
    `docs/liturgia/conteudo/`. Próximo passo: o dono indicar os sites/fontes (Fase 1).
  - Ledger: [`liturgia/curadoria-multifonte/ESTADO.md`](liturgia/curadoria-multifonte/ESTADO.md).

- **Exibição da liturgia do dia: itens ocultos e ordem corrigidos — 2026-10-15**:
  - **Bug:** `GET /api/dia/conteudo` deduplicava por `tipo|ordem|variante`, colapsando todos os
    itens `extra_*` em um só (ex.: Sexta-feira Santa mostrava só a Adoração da Cruz; a Oração
    Universal sumia; na Vigília, Bênção do Fogo/Exulte/Introdução). Corrigido para dedup por
    **`slot|variante`** (segue colapsando as variantes A/B/C do mesmo `slot`).
  - **Ordem:** `extra` ia sempre ao fim. Agora o `rank` usa **ordem canônica por `slot`**
    (`ORDEM_SLOT`), com os extras na posição da celebração (Sexta-feira Santa: Oração Universal
    antes da Adoração da Cruz; Vigília: Bênção do Fogo/Exulte antes das leituras). Desempate por
    `variante`. Rótulo de `extra` na tela = o próprio `titulo`.
  - Arquivos: `server/api/dia/conteudo.get.ts`, `pages/dia/[data].vue`. Detalhes: `HANDOFF-GAPFILL.md` §10.1.

- **Fechamento de sessão — objetivo e continuidade — 2026-10-17**:
  - **Correção (#24)**: `quar-s6-sab` antifona_comunhao "Aleluia, aleluia, aleluia." (Sl 33) era
    `missal` → **`gradual`** (opção 2, `opcao=1`) — é a alternativa "Ou:" do PT com link do Gradual.
    Identificados **16 suspeitos** análogos (missal com melodia do Gradual) → `PENDENCIAS.md` #24.
  - **Estado:** BD **5.726 itens / 505 dias**; validador **0 erros**; repositório **limpo** (v1 e
    scripts/datasets antigos removidos; só a nota "não usar o import antigo" citada em
    `liturgia-faltantes.ts`).
  - **Objetivo final + como continuar** em [`liturgia/conteudo/PROCESSO-NORMALIZACAO.md`](liturgia/conteudo/PROCESSO-NORMALIZACAO.md)
    §8; pendências #19–#24 em `conteudo/PENDENCIAS.md`. A próxima sessão começa pelo **§0** da
    arquitetura → PROCESSO → HANDOFF → PENDENCIAS.

- **Processo de normalização registrado + cross-check — 2026-10-17**:
  - Novo [`docs/liturgia/conteudo/PROCESSO-NORMALIZACAO.md`](liturgia/conteudo/PROCESSO-NORMALIZACAO.md):
    como o modelo, as **regras** (variante=fonte, `opcao`, `ordem`, `uso`, contexto), os **scripts**,
    os **relatórios** e as **regras aprendidas** foram aplicados.
  - **#19 (Vigília)**: `canto` (cânticos) agora entram no **roteiro lateral**; ordem auditada contra
    o PT (a `coleta` é a coleta da Missa, após as leituras — correto).
  - **Cross-check** (`scripts/cross-check-ferias.ts` → `CROSS-CHECK-FERIAS.md`): para cada
    divergência da féria, onde mais o texto aparece (Comuns/outros dias) — **267/306** com candidato
    (ex.: `tc-s27-ter` ad libitum → `natividade-de-sao-joao-batista`). Detecção; decisão é do dono (#22).

- **Relatórios de curadoria litúrgica (pendencias #22/#23) — 2026-10-17**:
  - **Divergências féria×domingo** (#23): [`conteudo/DIVERGENCIAS-FERIAS.md`](liturgia/conteudo/DIVERGENCIAS-FERIAS.md)
    (`scripts/relatorio-divergencias-ferias.ts`) — **306** antífonas/orações de férias que divergem
    do domingo, para analisar (variação legítima × item deslocado de outro dia/Comum).
  - **Comuns/ad libitum fora do lugar** (#22): vincular Comuns/ad libitum aos dias (via `categorias`),
    comparando textos **tolerando diferenças de tradução**; e **remover de férias/domingos** o que for
    de Comum. Ex.: `tc-s27-ter` tem `antifona_entrada` ad libitum de São João Batista (Is 49) — que
    em **2026-10-06** convive com São Bruno e Santa Faustina.
  - Ambos **pendentes** (decisão do dono). Ver `PENDENCIAS.md` #22/#23.

- **Herança féria→domingo efetivada (dedup das férias) — 2026-10-17**:
  - `scripts/remover-duplicados-ferias.ts`: **1.500 itens** de antífonas/orações das férias do TC
    (iguais ao Domingo) **removidos** (189 arquivos); passam a ser **herdados em runtime**.
  - **Regra I agora é por `slot|variante`** (permite o **gradual próprio** da féria + o **missal
    herdado** do domingo). Verificado em `2026-10-08`: missal/coleta/ofertório/após-comunhão
    `origem=domingo`; gradual da comunhão `origem=proprio`; leituras ferais intactas.
  - **8 casos mistos** (féria com 2 antífonas do missal, uma = domingo e outra não) ficaram
    **anotados** em `docs/liturgia/conteudo/DUPLICADOS-FERIAS.md` — decisão do dono (PENDENCIAS #20).
  - Reimportado: **5.726 itens / 505 dias**. Backup `*.bak-pre-dedup2-*`.

- **Finalização da sessão + limpeza — 2026-10-17**:
  - **Swap concluído:** o staging `dias-v2` (validado) virou o canônico
    `docs/liturgia/conteudo/dias/`; o **v1 foi removido** (backup em `/tmp/opencode/dias-v1-backup-*`).
    Os scripts já usam o default `LITURGIA_CANON_DIR=docs/liturgia/conteudo/dias`.
  - **Removidos (obsoletos):** scripts `coletar-liturgia-api`, `normalizar-conteudo`,
    `extrair-pocketterco`, `normalizar-pocketterco`, `sync-dia-conteudo`; datasets
    `docs/liturgia/dias-conteudo.csv`, `dias-conteudo-textos.json`, `mapeamento-conteudo.json`,
    `conteudo-faltantes.csv`. `package.json` limpo (novos: `liturgia:validar`,
    `db:normalizar-variantes`). Mantido `coletar-pocketterco.ts` (coleta de dias novos).
  - **Pendências abertas para a próxima sessão:** #19 (ordem/exibição da **Vigília Pascal** —
    revalidar contra o PT; `canto` fora do roteiro lateral), 2ª fonte dos 23 `nao-ocorre-no-ciclo`
    + 6 formulários, 13 contextuais/25 `longa`-`breve`, Fase 4 (biblioteca) e Fase 5 (Graduale Simplex).
  - **Retomada:** ver `docs/liturgia/conteudo/HANDOFF-GAPFILL.md` e o §0 de
    `docs/liturgia/arquitetura-conteudo-liturgico.md`.

- **Normalização do `variante` + barra lateral + Salmo da Vigília — 2026-10-17**:
  - **`variante` normalizado (campo `opcao` novo):** `scripts/normalizar-variantes.ts` converteu
    **406** itens `"opção N"` em **fonte** (`missal`/`gradual`/``) + **`opcao`** (índice da opção;
    `ordem` preservada como ordinal litúrgico) — sem mais `opção N`. Migration
    `20261017120000_add_opcao_dia_conteudo` (chave passa a `(diaSlug,ciclo,ferial,slot,variante,ordem,opcao)`).
    Restam 13 contextuais (`(Tempo Pascal)`/`(Comum)`) e 25 `longa`/`breve` (forma) — curadoria.
    Reimportado. **Corrige a ordem da Vigília** (orações/salmos entre leituras) e a **coleta** da
    Vigília (agora após as leituras).
  - **Barra lateral "Liturgia do dia"** = roteiro: texto **completo só** em antífonas/aclamação;
    leituras/evangelho só referência; salmo referência + refrão; extras/sequência só **título**;
    orações fora (como antes). `rotuloConteudo` deriva o nº da leitura do **`slot`**.
  - **Sábado Santo:** o antigo item `aclamacao` (que era, na verdade, o **Salmo Responsorial**
    Sl 117 com Aleluia, após a Epístola) virou **`salmo_8`** (tipo `salmo`). A Vigília não tem
    aclamação própria. Ver `conteudo/PENDENCIAS.md` #17.

- **Cobertura por ciclo A/B/C (gap-fill) — 2026-10-17**:
  - Descoberta: a API filtra por ciclo; dias **sem o ciclo do ano** tinham itens **descartados** (ex.:
    `quar-s6-sab` evangelho só A/C → sumia em ano B; `pentecostes`, `cristo-rei`, `sagrada-familia`
    etc.). O worklist só checava domingos estruturais e férias do TC.
  - Worklist (`liturgia-faltantes.ts`) estendido p/ checar ciclos de **todos** os dias → **42
    gap-real** preenchidos via subagentes (aditivo): **8 com leituras/evangelho** + 34 antífonas.
  - Reimportado ao BD: **7.226 itens / 505 dias**. Backup `*.bak-pre-ciclos-*`. Validador 0 erros.
  - Restam **23 `nao-ocorre-no-ciclo`** (sem data-título no PT 2021–2026 → 2ª fonte). Ver
    `conteudo/PENDENCIAS.md` #18.

- **Módulo de Liturgia — Fase 3 (UI) executada — 2026-10-17**:
  - `GET /api/dia/conteudo` aceita **`?dia=<slug>`** (liturgia de um dia específico, com
    heranças) e `?usarComum=<slug>`.
  - `/dia/[data]` (aba Liturgia): **seletor de celebração** (dias da data), **seletor de Comum**
    (quando há `categorias`), **filtro de fonte** (Missal/Gradual/Simples), **badge de
    proveniência** por item (Comum / Do Domingo / Ad libitum) e seção **“Opções alternativas”**.
  - Validado em SSR. Detalhes: `arquitetura-conteudo-liturgico.md` §10.

- **Módulo de Liturgia — Fase 2 (motor) executada — 2026-10-17**:
  - Novo `server/utils/liturgia-motor.ts` (puro): `comumPadrao` (hierarquia), `SLOTS_FALLBACK`,
    `slotKey`, `rank`/`comparar`, `nomeCurto`/`substituirNome`, `parseArr`.
  - `GET /api/dia/conteudo` refeito: **Regra I** (féria do TC herda antífonas/orações do Domingo da
    semana — `origem:"domingo"`), **Regra II** (santo usa o Comum padrão via `categorias` +
    hierarquia — `origem:"comum"`), **Regra III** (leituras permanecem ferais), `(Nome)`→nome curto,
    `usarComum=<slug>` (query) e `alternativas` (ad libitum + outros Comuns). Itens do `mesclado`
    ganharam `origem`/`fonte_reaproveitada_slug`. Validado (herança, Comum e `usarComum`).
  - **Deferido:** **Regra V** (santos coincidentes/plural — precisa de variantes de plural nos
    Comuns) e eventual campo de “nome litúrgico curto”. Detalhes: `arquitetura-...md` §10.

- **Módulo de Liturgia — Fase 1 (modelo/Comuns) executada — 2026-10-16**:
  - **Migration** `20261016120000_add_uso_categorias_unique_ordem`: `DiaConteudo.uso`;
    `DiasLiturgicos.categorias`; chave única → `(diaSlug, ciclo, ferial, slot, variante, ordem)`.
  - **7 Comuns** como arquivos canônicos em `docs/liturgia/conteudo/comuns/<slug>.json`
    (43 itens), extraídos do doc-fonte; `comum-geral-tempo-comum` marca `uso: "ad_libitum"`.
  - **Dias sintéticos** (`DiasLiturgicos.tipo='comum'`, fora do `Calendario`). **Import** lê
    `dias-v2` + `comuns/` → BD: **7.113 itens / 505 dias**. `categorias` populado em **14
    santos-exemplo**. Ajustes no admin, na API (`dedup slot|variante|ordem`, `uso`) e no validador.
  - **Fases 2+** (motor/UI/lib) e pendências (normalizar `"opção N"`; `categorias` de todos os
    santos; dedup por herança) — ver `docs/liturgia/arquitetura-conteudo-liturgico.md` §10.

- **Arquitetura do Módulo de Liturgia (especificação consolidada) — 2026-10-16**:
  - Criado [`docs/liturgia/arquitetura-conteudo-liturgico.md`](liturgia/arquitetura-conteudo-liturgico.md):
    **fonte de verdade** da modelagem do conteúdo (dias + Missal/Gradual/Leccionário + **Comuns**) e
    do motor. Consolida os rascunhos `conteudo/motor de conteudo e arquitetura.md`,
    `conteudo/infos atifonas comum e ad libitum.md`, `conteudo/hierarquia comuns.md` e
    `conteudo/mais de um comum em dias juntos.md`.
  - **Decisões travadas:** `variante` = **fonte** (`missal|gradual|gradual_simplex|''`, sem
    `ad_libitum`); `ad_libitum` vira marcação **`uso`**; `tipo` continua **classe** (`coleta`/
    `sobre_oferendas`/`apos_comunhao`); chave única passa a incluir **`ordem`**
    (`diaSlug,ciclo,ferial,slot,variante,ordem`); **Comuns = dias sintéticos**
    (`DiasLiturgicos.tipo='comum'`) na mesma tabela; **`categorias`** (array) na raiz do dia +
    **hierarquia** (N. Sra > Mártires > Pastores > Doutores > Virgens > Santos/Santas), padrão
    calculado em runtime; herança **próprio > comum > féria/domingo**; **Regras I–V** (V = santos
    coincidentes/plural, no **montador de saída**); Missal **não** tem ofertório (→
    `gradual`/`gradual_simplex`); **cantos desacoplados** com badge de proveniência; **biblioteca
    headless** com adapters (arquivo/BD).
  - **Formato de saída** (`opcoes_alternativas`) é responsabilidade do **montador de saída**
    (estrutura inicial provisória). Ver §0 do doc para retomada e nuances (custo de IA etc.).
  - **Próximo:** Fase 1 (chave com `ordem`, `uso`, `categorias`, dias sintéticos dos Comuns +
    popular Módulos 1–7). Os rascunhos de origem podem ser arquivados **só depois** de migrar os
    textos dos Comuns.

- **Import do canônico → `DiaConteudo` (BD) — 2026-10-15**:
  - Substituído o conteúdo antigo (import por script) pelo **canônico por `slug`** (staging
    `dias-v2`). Novo `scripts/importar-dia-conteudo.ts` (`npm run db:import-conteudo`, `--dry`/
    `--commit`); backup antes: `data/liturgy.db.bak-pre-import-diac-conteudo-*`.
  - **Migration** `20261015210000_dia_conteudo_unique_slot`: chave única passou de
    `(diaSlug,ciclo,ferial,tipo,ordem,variante)` para **`(diaSlug,ciclo,ferial,slot,variante)`**
    (a antiga não distinguia múltiplos `extra` da Vigília) e **esvazia** o `DiaConteudo`.
  - Resultado: **7.070 linhas / 498 dias** (antes 6.837/494). `video`/`melodia` (sem coluna) vão
    para `observacao` (`video=…`/`melodia=…`). Verificado na API `GET /api/dia/conteudo`
    (necessário `prisma generate` + restart do dev — client antigo omitia `slot`).
  - `sync-dia-conteudo.ts` (lê o CSV antigo) **obsoleto**. Detalhes: `HANDOFF-GAPFILL.md` §10.

- **Handoff do gap-fill + decisão sobre `variante` — 2026-10-15**:
  - Registro completo da sessão em
    [`docs/liturgia/conteudo/HANDOFF-GAPFILL.md`](liturgia/conteudo/HANDOFF-GAPFILL.md): estratégia
    (3 camadas), staging `dias-v2`, artefatos, números, pendências e próximos passos.
  - **Custo:** carregar o canônico inteiro na IA **não é viável** (7.070 itens, 6,66 MB ≈
    1,7–2,2M tokens ≈ 10× a janela). Caminho: **inventário determinístico + IA só no recorte
    ambíguo**.
  - **Decisão do dono sobre `variante`:** **não** usar `opção 1|2|3` — se houver **duas** entradas
    `missal` (ou `gradual`), elas **são** as opções. O campo hoje sobrecarrega fonte + opção +
    contexto (380 `opção 2` ambíguos); normalização pendente (PENDENCIAS #17) — cuidado com a
    **chave única** (`slot|ciclo|ferial|variante`), que exigirá eixo de ordem (ex.: `fonte`+`indice`).

- **Correção do worklist + 35 canônicos ausentes criados (staging `dias-v2`) — 2026-10-15**:
  - **Bug achado:** o `liturgia-faltantes.ts` só calculava datas candidatas para dias que **já
    tinham** canônico. Dias **sem arquivo** que *são* dia-título com HTML (mas ficaram mascarados)
    apareciam como "sem data candidata". Corrigido: para dias sem canônico, `faltando = "canônico
    ausente"` e candidatas = ocorrências em que o dia é **título + HTML**.
  - **Resultado:** havia **35 dias litúrgicos sem canônico** (26 estruturais + 9 fixos — exatamente
    os que o plano original já listava). Todos criados do zero em `dias-v2` por subagentes:
    - **Domingos (6):** `tc-s9-dom`, `tc-s13-dom`, `tc-s20-dom`, `tc-s28-dom`, `tc-s31-dom`,
      `tc-s32-dom`.
    - **Férias do TC (11):** `tc-s6-sab`, `tc-s9-qui`, `tc-s16-sab`, `tc-s20-sab`, `tc-s24-seg`,
      `tc-s26-qui`, `tc-s27-ter`, `tc-s28-sab`, `tc-s30-ter`, `tc-s30-sab`, `tc-s33-sex`.
    - **Advento/Natal (9):** `adv-s2-seg`, `adv-s2-sex`, `adv-s3-qua`, `adv-s3-qui`, `adv-s3-sex`,
      `adv-d21`, `nat-antes-epif-ter/qua/qui`.
    - **Fixos (9):** `conversao-de-sao-paulo-apostolo`, `santo-andre-apostolo`,
      `santo-ambrosio-...`, `sao-joao-da-cruz-...`, `santos-inocentes-martires`,
      `sao-policarpo-...`, `santo-ireneu-...`, `santo-estanislau-...`,
      `sao-joao-batista-de-la-salle-presbitero`.
  - **Exemplo do `tc-s26-qui`:** ocorre nos 6 anos, mas só em **2023-10-05** é dia-título (nos
    outros é suprimido por memória/festa de maior prioridade) → extraído dessa data (ferial I).
  - **Staging agora:** 498 canônicos, **0 gap-real**, validador **0 erros**. Pendências novas
    registradas em `conteudo/PENDENCIAS.md` (#12–#16): prioridade de memória na Quaresma,
    antífonas do Advento 17–24/12 por dia da semana, férias "antes da Epifania" por data,
    roteamento de leituras ferais de memórias e variante de ciclo do `tc-s13-dom`.

- **Fases 1–2 do gap-fill em STAGING (`dias-v2`) — 2026-10-15**:
  - **Safeguard:** o canônico original `docs/liturgia/conteudo/dias/` **não foi tocado** (última
    alteração 2026-10-10). O trabalho foi feito no **clone** `docs/liturgia/conteudo/dias-v2/`,
    com markers em `_progresso-slugs/`. Scripts `liturgia-info`/`liturgia-faltantes` passaram a
    respeitar `LITURGIA_CANON_DIR`; `liturgia-assemble-feria.mjs` idem.
  - **Fase 1 (Modo A, 14 lotes de ~10 slugs):** preenchidos os **131 gaps** de dimensão (ciclo
    A/B/C em domingos estruturais; ferial I/II em férias do TC), de forma **aditiva**. Verificação
    estrita: **+413 itens, 0 itens removidos, 0 campos de conteúdo alterados** de itens
    pré-existentes (só 20 `observacao` tiveram o marcador obsoleto "Variante II pendente"
    removido). Em 3 casos a dimensão não ocorre no PT 2021–2026 (suprimida por solenidade):
    `tc-s7-dom` ciclo B, `tc-s10-dom` ciclo C, `tc-s11-dom` ciclo C → `nao-ocorre-no-ciclo`.
  - **Fase 2 (validador):** `scripts/liturgia-validar-conteudo.ts` (checa chaves, `null`,
    `evidencias`, `slot|ciclo|ferial|variante` única, **Creio fora do evangelho**, aclamação com
    refrão/versículo, referência com cara de livro, resíduo de UI). Resultado em `dias-v2`:
    **0 erros**, 43 avisos (41 ref. de aclamação ausente — a fonte omite — e 2 variante vazia,
    ambos pré-existentes). Bug de falso positivo calibrado (`Rt`/`credor`).
  - **Worklist residual:** `FALTANTES-dias-v2.md` → **0 gap-real** (era 131). Restam só
    `formulario-ausente` (6, dependem de 2ª fonte), `nao-ocorre-no-ciclo` (47) e
    `sem-conteudo-proprio` (142).
  - **Pendente (com o dono):** (a) decidir o **swap** `dias-v2` → `dias` (só após revisão);
    (b) 2ª fonte para os 6 formulários; (c) variantes de ciclo dos graduais (PENDENCIAS #10/#11);
    (d) import ao BD (`DiaConteudo`) por `slug`. Nada importado ao BD ainda.

- **Fase 0 do gap-fill (worklist determinística) — 2026-10-15**:
  - Novo `scripts/liturgia-faltantes.ts` (`npm run liturgia:faltantes`; roda no container por usar
    Prisma): compara os canônicos `dias/<slug>.json` com a cobertura esperada — **ciclo A/B/C** nos
    **domingos estruturais** (`*-dom`) e **ferial I/II** nas **férias do Tempo Comum** (2ª–sáb) — e
    aponta **datas candidatas** (ano com a dimensão correta, `html=sim` **e o slug sendo dia-título**
    = maior `ordemDestaque`). Fontes: canônicos + calendário (DB) + HTML; **não** lê `DiaConteudo`.
  - Gera `docs/liturgia/conteudo/FALTANTES.md` + `FALTANTES.csv` (**não editar à mão**). Diagnóstico
    medido: 646 dias no DB, 463 canônicos → **131 gap-real** (acionável), 6 formulário-ausente, 44
    nao-ocorre-no-ciclo, 142 sem-conteudo-proprio, 323 completo.
  - **Limitação anotada:** dias `movel` (ex.: `pascoa`, `pentecostes`, `domingo-de-ramos`) e `fixo`
    não entram na exigência de dimensão (evita falso positivo) — checagem fina fica para o validador
    (Fase 2). Candidato é **pista**; a Fase 1 confirma o `<h1>` antes de gravar.
  - Próximo: revisar a worklist → Fase 1 (Modo A) → Fase 2 (validador + reconciliação).

- **Extração da liturgia: modo por FALTANTES (gap-fill por dia litúrgico) — 2026-10-10**:
  - **Decisão:** o **sweep cronológico dia-a-dia fica PAUSADO** (reservado para **QA**). O modo
    primário passa a ser **preencher só o que falta**: detectar canônico/ciclo A-B-C/ferial I-II
    ausentes e buscar **apenas isso** na fonte, nas datas daquele dia em outros anos, conferindo
    o **dia-título**. Plano: **[`docs/plans/conteudo-liturgico-faltantes.md`](plans/conteudo-liturgico-faltantes.md)**;
    operacional: **[`INSTRUCOES.md` §16](liturgia/conteudo/INSTRUCOES.md)**.
  - **Reorganização:** os JSONs de dia foram para **`docs/liturgia/conteudo/dias/<slug>.json`**;
    no topo de `docs/liturgia/conteudo/` ficam só os arquivos de organização
    (`INSTRUCOES.md`, `PROGRESSO.md`, `PENDENCIAS.md`, `CHAVES.md`, `RUNBOOK-*.md`,
    `_TEMPLATE.json`, `_progresso/`). Scripts `liturgia-info.ts` e `liturgia-assemble-feria.mjs`
    ajustados.
  - **Fontes (não confundir):** cobertura/faltantes medem-se pelos **arquivos** `dias/*.json`;
    o DB (`DiasLiturgicos`+`Calendario`) serve só de **calendário**; o texto vem do HTML do PT;
    **nunca** usar `DiaConteudo`/`dias-conteudo.csv` (import antigo por script) como fonte.
  - **Retomada:** comando **`/faltantes`** (novo). A skill `extrair-liturgia-pt` e os comandos
    `/continuar-liturgia`/`/liturgia` ficam como **legado (sweep/QA)**.
  - **Diagnóstico medido:** 646 dias no DB, 463 canônicos; ~176 gaps acionáveis (26 estrut., 9
    fixos, 34 domingos sem A/B/C, 107 férias sem I/II); 123 memórias facultativas e 19 artefatos
    = "sem conteúdo próprio"; 6 formulários ausentes no PT (pendência). Sweep restante ~1.486
    datas ⇒ gap-fill ~10–20× mais barato.
  - **A executar:** Fase 0 (`scripts/liturgia-faltantes.ts` + `FALTANTES.md`) → Fase 1 (Modo A)
    → Fase 2 (validador + reconciliação) → Fase 3 (ledger/docs).

- **Nova abordagem de extração da liturgia do Pocket Terço (100% IA, por dia)**:
  - Motivo: a extração por script tinha erros (Evangelho do **`tc-s27-dom` ano A** com o
    **Creio colado**; 2ª leitura com a **aclamação colada**; **referência final da antífona
    gradual** perdida; **Vigília Pascal** com só **3 de 7 leituras** e 1 de 7 salmos).
  - Processo novo, **autossuficiente para retomar em outra sessão**, em
    **[`docs/liturgia/conteudo/INSTRUCOES.md`](liturgia/conteudo/INSTRUCOES.md)**: extração
    direta do HTML, **um JSON canônico por dia litúrgico**
    (`docs/liturgia/conteudo/dias/<slug>.json`), direção **2026-09-29 → 2021-01-01**, **10 dias por
    etapa**, com **[ledger](liturgia/conteudo/PROGRESSO.md)** (`proxima_data`) e template.
  - **Schema:** `DiaConteudo` ganhou **`slot`** (identificador semântico: `primeira_leitura`,
    `segunda_leitura`, `salmo_1`, `oracao_1`, `epistola`…) e os tipos **`canto`** e **`oracao`**
    (cânticos Ex 15/Is 12/Dn 3 e orações pós-leitura da Vigília). Migration
    `20261009120000_add_slot_dia_conteudo` (aditiva). A mesclagem de `GET /api/dia/conteudo`
    passou a casar por **`slot`** (fallback `tipo|ordem`) e a ordenação inclui `canto`/`oracao`.
  - **Helper:** `npx tsx scripts/liturgia-info.ts --data AAAA-MM-DD --texto` (ou npm
    `liturgia:info`) lista os dias candidatos da data, as dimensões (ciclo/ferial) e o estado
    dos arquivos — para a IA associar sem SQL.
  - **Vigília Pascal:** mantida no `slug` `quar-s6-sab` (a única missa do Sábado Santo no
    motor); os **slots especiais** dão o identificador das 7 leituras/salmos/cânticos/orações.
    A decisão de não criar `vigilia-pascal` evita mexer no cálculo do calendário.
  - Scripts antigos (`liturgia:coletar/normalizar`, `extrair/normalizar-pocketterco`,
    `db:sync-conteudo`) ficam como **histórico**.
  - **Pendente:** iniciar a extração (ledger em `proxima_data: 2026-09-29`) e depois implementar
    validador + import (`slot`) e a comparação com a 2ª API.

- **Evangelho com duas opções (ex.: Santos Marta, Maria e Lázaro) + mesclagem por `tipo|ordem`**:
  - O extrator (`scripts/extrair-pocketterco.ts`) passou a capturar **mais de uma seção de
    Evangelho** quando a fonte oferece opções (separadas por "Ou:" / "Ou (escolhe-se…)").
    Descarta Evangelho de **outra celebração** (Vigília/Noite/Missa/Aurora/Manhã/Procissão) e
    falsos positivos de reflexão; não cria opção indevida em dias de **forma breve/longa**.
    O marcador "Ou:" é removido do texto (corrige o texto terminando em "Ou").
  - O normalizador só mantém múltiplas opções quando o dia tem **`>=2` opções em todos os anos**
    (evita confundir ciclo/outra celebração). Resultado: **3 celebrações** — Santos Marta, Maria
    e Lázaro (29/07), Nossa Senhora das Dores (15/09) e São José (19/03) — com `opção 1`/`opção 2`
    (BD: 6 inseridos, 6831 atualizados, 3 removidos).
  - `GET /api/dia/conteudo`: a mesclagem por prioridade agora é por **`tipo|ordem`** (vence o dia de
    maior `ordemDestaque` e traz **todas as variantes** dele), então o Evangelho do santo (opções)
    não é misturado com o Evangelho da féria.
  - Backup do banco: `data/liturgy.db.bak-pre-opcoes-evangelho-*`.

- **Correção da dimensão férial (`ferial` I/II × `ciclo` A/B/C) no conteúdo litúrgico**:
  - Bug: férias do **Tempo Comum** tinham leituras/salmo/antífonas gravados com **`ciclo` A/B/C**
    (dimensão errada) em vez de **`ferial` I/II**; a API filtrava pelo ciclo dominical e exibia a
    leitura errada (ex.: **2023‑07‑31** mostrava Jr 13/Dt 32 no lugar de **Ex 32/Sl 105**).
  - `scripts/normalizar-pocketterco.ts`: em `consolidar()`, férias estruturais de 2ª–sáb do
    **Tempo Comum** agora usam **sempre `ferial`** (nunca `ciclo`). Fora do TC (Natal varia por
    data, não por féria) mantém-se a heurística.
  - Canônico regenerado (2098 dias) e BD re-sincronizado (`db:sync-conteudo --prune`):
    **211 inseridos, 6623 atualizados, 303 removidos**, afetando **58 dias** de férias do TC
    (nenhum fora do TC). `tc-s17-seg` agora: `ferial I` = Ex 32/Sl 105 · `ferial II` = Jr 13/Dt 32.
  - Backup do banco antes: `data/liturgy.db.bak-pre-ferial-dim-*`.
  - **Pendência (fase de validação/cruzamento)**: a dimensão está certa, mas a **associação
    feria×próprio** ainda falha em alguns dias em que a féria é substituída por memória/festa
    (ex.: `tc-s18-qui` só tem a leitura do ano I — falta a do ano II). Ver
    `docs/plans/conteudo-liturgico-handoff.md` §7 (prova cruzada).

- **Tela do dia — liturgia mesclada por prioridade + abas Cantos/Liturgia**:
  - `GET /api/dia/conteudo` passou a devolver **`mesclado`**: para cada *slot*
    (`tipo|ordem|variante`) vence o **dia de maior `ordemDestaque` que tiver o item**; assim as
    antífonas/orações vêm do dia-título e **leituras/salmo/aclamação caem para a féria** (ou
    outro dia) quando o título não tem conteúdo (ex.: `2023-07-31` — Santo Inácio de Loyola ×
    Segunda-feira da 17ª Semana do TC). Cada item leva `diaId`/`diaNome`/`diaOrdemDestaque`.
    `dias` agora traz só metadados (sem `conteudos`).
  - `/dia/[data]`: bloco lateral **"Liturgia do dia" mesclado** — antífonas com texto, salmo
    (referência + refrão), aclamação com texto expandido, leituras/evangelho **só com a
    referência**; **orações não aparecem** nesse bloco. Removido o seletor de celebração.
  - Conteúdo principal em **abas "Cantos" | "Liturgia"** (a aba Liturgia só aparece se houver
    conteúdo; sem cantos, abre direto nela) — a aba Liturgia mostra o conteúdo **completo, sem
    expansores**. Plano-mestre `docs/plans/conteudo-liturgico-por-dia.md` (§9.1).

- **Calendário: visual por cor do tempo/prioridade + lista lateral + form de dias completo**:
  - `GET /api/calendario/mes` devolve **a lista de dias** de cada data
    (`dias: [{ nome, cor, grau, ordemDestaque }]`, ordenada por prioridade) + `tempo`/
    `isDomingo`.
  - `CalendarioMensal`: **fundo = cor do tempo**; **número = cor do dia** (sem cor própria:
    **dourado** aos domingos, senão a **cor do tempo**); **sublinhado** em Festa/Solenidade
    (`ordemDestaque >= 45`); tooltip lista os nomes da data.
  - `/calendario`: lista lateral com **bolinha de cor** (`classeCorDia` + `.ponto-dia`) e
    todos os dias da data (sem limite).
  - `/dia/[data]`: bolinha de cor antes dos nomes dos demais dias.
  - Nomes da lista lateral e dos subtítulos do dia mostram o **grau** ao lado (`— Grau`).
  - A cor `branco` usa **branco de exibição com borda** na bolinha (e sombra no número do
    calendário) — `--cor-branco-ponto`/`--cor-branco-borda`; `--cor-branco` (dourado escuro)
    segue para badges/textos.
  - **Memória facultativa = `ordemDestaque` 8** (abaixo da féria, 10): numa féria com
    memória facultativa, a féria é o título e o 1º item da lista. Tabela oficial × sistema
    documentada em `docs/calendario-liturgico-brasil.md` §6.
  - **Festas do Senhor = `ordemDestaque` 65** (n.5), acima dos Domingos do Tempo Comum/
    Natal (60): Apresentação, Transfiguração, Santa Cruz, Dedicação de Latrão, Sagrada
    Família e Batismo do Senhor. As demais Festas seguem em 45.
  - Lista do mês: nomes **copiáveis** (link, não botão), **negrito só em `ordemDestaque
    >= 45`**, **data em negrito aos domingos** e **divisor sutil** entre as datas.
  - `/calendario`: calendário **menor** e **sticky** (fixa no topo ao rolar); lista
    **mais larga**, rolando com a página.
  - `/admin/dias`: form/listagem expõem **`slug`/`tipo`/`regra`** (slug gerado do nome,
    editável; `TIPOS_DIA` em `constants/liturgia.ts`); APIs `admin/dias` geram/validam o
    slug e devolvem erro amigável (409) em slug duplicado.
  - Planos concluídos: `docs/plans/concluidos/calendario-visual-e-form-dias.md` e
    `docs/plans/concluidos/calendario-cores-e-performance.md`.

- **Semanas litúrgicas como constantes (slug); vínculo do canto em coluna JSON**:
  - As semanas deixaram de ser tabela (`SemanasLiturgicas`/`CantoSemana` removidas) e agora
    são constantes em `constants/liturgia.ts` (`SEMANAS`, `semanaSlug`, `semanaLabel`,
    `semanaTempo`). Vínculos: `DiasLiturgicos.semanaSlug` (string) e `Canto.semanas`
    (JSON-string de slugs, no padrão de `genericoTempos`).
  - Migration `semanas_slug_e_canto_semanas` faz o **backfill** dos dados legados (dias e
    cantos) antes de remover as tabelas antigas — roda sozinha no `migrate deploy` (dev e
    prod). Novo script idempotente **`npm run db:normalizar-semanas`** roda no entrypoint do
    container após o migrate.
  - Rotas ajustadas (`admin/dias`, `admin/cantos`, `cantos/[id]`, `dia/cantos`); rota
    `admin/semanas` removida; UI admin (`dias`/`cantos`) usa as constantes. Seed/upsert e
    motor (`liturgical-calendar`) usam `semanaSlug`. Plano em
    `docs/plans/concluidos/semanas-constantes.md`.

- **Dias litúrgicos normalizados (slug/cores/tempos) + regras móveis corrigidas**:
  - **Dataset canônico** `docs/liturgia/dias-liturgicos.csv` (**629** dias = 233 fixos +
    15 móveis + 381 estruturais), com `slug`/`tipo`/`grau`/`cor`/`tempo`/`regra`.
    Gerado por `scripts/gerar-dados-dias-liturgicos.ts`, que também produz
    `prisma/referencia-dias-liturgicos.ts` (fonte do seed/`db:sync`).
  - `DiasLiturgicos` ganhou **`slug` único e estável** (+ `tipo`, `regra`) e **perdeu
    `identificador`** (migrations `dias_slug_tipo_regra` e
    `dias_slug_unico_remove_identificador`). O motor resolve datas móveis por **slug**
    (`pascoa`, `domingo-de-ramos`, ...): `mapSlugsPorData` + `constants.liturgia.SLUGS_MOVEIS`.
  - **Regra de transferência** corrigida para **domingo seguinte** (São Pedro e Paulo em
    2ª-feira → domingo anterior; Todos os Santos em sábado → permanece 01/11). Removidos
    `JESUS_SUMO_SACERDOTE` e `DOMINGO_PALAVRA_DE_DEUS` (não estão no dataset).
  - `seed`/`db:sync` reescritos para **upsert por slug** (não-destrutivo, cria semanas e
    dias faltantes). **Reconciliação** do banco legado (`scripts/normalizar-dias-liturgicos.ts`):
    585 dias casados, 44 criados, 11 legados removidos, **136 `CantoDia` preservados** —
    relatório em `docs/liturgia/reconciliacao-cantos.md`.
  - **Cores**: cor própria preenchida; override de estação (`corEfetiva`) aplica violeta a
    memórias em Advento/Quaresma; domingos estruturais têm prioridade 60/85 (a memória no
    domingo é exibida, mas o domingo continua principal).
  - Validação: `scripts/validar-calendario.ts` regenera 2024–2030 e confere cada dia
    canônico (0 divergências); `test:liturgical` (218 verificações) e `test:regras-cantos`
    passam; `npm run build` OK.
  - **Banco de produção normalizado**: a cópia do `.db` de prod foi reconciliada
    (`db:normalizar`), preservando **137 `CantoDia`**, e o arquivo final (schema +
    migrations registradas) foi deixado como `data/liturgy.db` para subir ao servidor.
    O `migrate deploy` no deploy não terá pendentes e o seed é pulado.
  - Plano em `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md`.

- **Calendário litúrgico consolidado e validado** em `docs/liturgia/`:
  - **234 datas fixas** (`dias-fixos.csv`), **21 móveis** (`dias-moveis.csv`) e a estrutura
    de tempos/férias descrita em `calendario-liturgico-geral.md`.
  - Fontes: `.ics` GCatholic 2025–2027 + páginas HTML 2028–2029 (cores extraídas das classes
    CSS) + conferência no site CNBB `pocketterco.com.br`
    (`docs/liturgia/verificacao-cnbb-pocketterco.md`).
  - Regra de transferência corrigida para **"domingo seguinte"** (com exceções); Finados =
    **Solenidade**; memórias **exibidas** mesmo no domingo (decisão do site CNBB).
  - Plano de aplicação no sistema em
    `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md`.

- **Regra automática de Glória/Creio na lista do dia** (`server/utils/regras-cantos-dia.ts`):
  para cantos de semana e genéricos, o **Glória** só entra em domingos fora do
  Advento/Quaresma, festas e solenidades; o **Creio** só em domingos e solenidades
  (exceções: Oitava da Páscoa, Quinta-feira Santa, Sábado Santo/Vigília, Oitava do Natal).
  Cantos vinculados ao dia (`CantoDia`) sempre entram. Novo campo **`DiasLiturgicos.grau`**
  (migration `add_grau_cor_dias`), persistido pelo `db:sync` e inferido pelo novo script
  **`npm run db:inferir-grau`** (sufixo do nome; o restante é editado no admin). Novo
  **`npm run db:generico-gloria-creio`** marca Glória/Creio como genéricos em todos os
  tempos (para serem candidatos e a regra filtrar). Teste leve:
  `npm run test:regras-cantos`. Plano em
  `docs/plans/concluidos/regra-gloria-creio-na-lista-do-dia.md`.
- **Cor litúrgica no cadastro do dia** (`DiasLiturgicos.cor`, migration `add_grau_cor_dias`):
  select no `/admin/dias` e fallback para a cor do tempo no calendário (`CalendarioMensal`) e
  na tela do dia; `GET /api/calendario/mes` retorna `cor`. Admin de dias ganhou ícones de
  ajuda explicando **prioridade litúrgica** e **identificador (datas móveis)**.
- **Negrito na cifra (HTML mínimo)**: o cadastro do canto (`/admin/cantos/[id]`) agora tem
  editor de cifra com botão **N** e **Ctrl+B**; salva `Canto.cifra` no formato canônico
  **"texto puro + `<strong>`"**. Novo `utils/cifra-html.ts` (`normalizarCifraHtml`,
  `extrairCanonicoDoEditor`) e `server/utils/cifra-html.ts` (`sanitizarCifra` aplicado em
  POST/PUT admin). `useCifra` preserva negrito em `renderCifra`/`renderLetra`/
  `renderCifraTransposta` e detecta acordes ignorando as tags; `/lista` transpõe preservando
  negrito; `.docx` (fallback) lê HTML. **Cantos legados (texto puro) permanecem idênticos**
  (fast-path, sem migração). Plano em `docs/plans/concluidos/cifra-negrito-html.md`.
- **Ano litúrgico por dia** (`CantoDia.anos`): no cadastro do canto, cada dia selecionado
  tem checkboxes **A/B/C** (vazio = todos os anos); a tela do dia filtra pelo ano da data
  (`anoLiturgico`). Migration `anos_por_dia_remove_canto_anos`. O campo `Canto.anos` (não
  usado) foi **removido**; vínculos existentes ficam `"[]"` (todos). Semanas seguem como
  estão. A associação de **momento por ano** foi **descartada** — o ano é por dia e o
  momento continua por canto (`Canto.momentos`).
- **Ajustes de UX recentes**: ordem dos blocos no **mobile** em `/canto/[id]` (letra/cifra →
  vídeo → links → outras informações); novos links de **Partitura** já entram com **"Exibir"
  marcado** (`LinksInput`); botão **"Ouvir"** (antes "Áudios e vídeos") da `/lista` não
  quebra linha com título grande.
- **Modo Partitura + mídia embutida** (plano `docs/plans/concluidos/modo-partitura-e-midia.md`):
  - `utils/media.ts` normaliza URLs para embed (Drive `/view`/`/edit`/`open?id=` →
    `/preview`; PDFs diretos; Google Docs) — `MediaEmbed` e `PartituraEmbed` usam.
  - Novo campo `Link.exibirPartitura` (vários por canto; Video/Audio segue máx. 1
    `exibirVisualizacao`) + migration `add_exibir_partitura`.
  - `/canto/[id]`: aba **Partitura** (`PartituraEmbed`, troca entre marcadas, `?partitura=<linkId>`).
  - `/lista`: abas **Letra/Cifra/Partitura** (`?modo=`), painel "Exibir" em todos os modos,
    modo Partitura com fallback para **cifra** e **impressão apenas dos cantos sem partitura**
    (embeds ocultos), PDFs impressos individualmente (Imprimir/Abrir); seleção por canto em
    `?partituras=cantoId:linkId`.
  - Botão **Áudios e vídeos** por canto (`CantoMidiaModal`, modal maior e com fechar) com player embutido.
  - Opção **Links** removida da exibição/impressão/`.docx`; metadados aparecem também
    acima dos embeds; busca de cantos não corta mais os últimos itens.
  - `LinksInput` agrupado por tipo; `db:marcar-partituras` marca em massa partituras do
    Drive (idempotente; 106 marcadas no acervo atual).
- **Home**: bloco de **Contribuição + Direitos autorais** (envio de partitura/cifra para
  `canticodezacarias@gmail.com` e política de remoção por direitos autorais); texto do hero
  justificado; botões do hero **full width no mobile**.
- **Menu público (mobile)**: itens alinhados à esquerda, submenu com largura total e
  "Entrar" alinhado à esquerda (antes centralizado).
- **`/canto/[id]` (mobile)**: corrigido **scroll horizontal** — causa era o `align-items: start`
  herdado no `flex-direction: column`; a cifra agora cabe na largura e rola internamente.
  Embeds de Instagram/Facebook limitados a `max-width: 100%` (`MediaEmbed`).
- **Frontend visual/estrutural (Fases 0–7)**: cabeçalhos com botões ghost + tooltip;
  `/lista` com header full width e menu de edição à direita; `/canto/[id]` em 2 colunas
  (`CantoLinks` slim agrupado por tipo); calendário extraído em `CalendarioMensal`
  (`size`/`dataInicial`); nova tela `/calendario` com lista de dias; `/dia/[data]` com coluna
  lateral (Cantos selecionados + calendário compacto + "Liturgia do dia"); nova home
  (hero + "Próximos dias" em colunas + coluna lateral); menu público com itens expansivos e
  "Entrar"; nova busca pública `/cantos`.
  Ver `docs/plans/concluidos/implementacao-frontend-visual.md`.
- **Calendário**: `GET /api/calendario/mes` retorna `{ tempo, isDomingo, dias: [...] }`
  em **consulta única** (sem N+1); tooltip com os nomes dos dias no `CalendarioMensal`.
  (Payload atualizado na entrega de calendário/visual — ver o topo deste arquivo.)
- **Tela do dia**: badges de **Ano A/B/C** e **Par/Ímpar** (`utils/liturgia.ts`) e **cruz
  padrão** (`ImagemCruz`) quando não há imagem; seleção de cantos persistida em
  `localStorage` (`canto-sacro:cantos-selecionados`), com **Limpar lista** e limpeza ao
  clicar em "Gerar lista".
- **Mídia**: `MediaEmbed` de Instagram/Facebook usa os **embeds oficiais** (não corta mais
  vídeos verticais).
- **Docker**: healthcheck do `docker-compose.yml` com `curl`; `docker-compose.dev.yml` usa
  `apt` (imagem Debian).
- **APIs**: payloads de `/api/dia/cantos` e `/api/destaques/proximos` enxugados.
- **Busca de cantos** (`GET /api/cantos`) acento-insensível (`server/utils/text.ts`).

## Motor litúrgico

- Consolidado em `server/utils/liturgical-calendar.ts` (a v2 foi absorvida e removida). O
  seed (`prisma/seed.ts`) é idempotente e **atualiza identificadores** em bancos existentes.
  Ver `docs/calendario-liturgico.md` e `docs/plans/concluidos/calendario-v2.md`.
- Para aplicar em banco existente: `prisma migrate deploy` → `npm run db:seed` → reset dos
  anos em `/admin/calendario`.

## Pendências próximas

Ver `docs/plans/roadmap.md` e os planos ativos em `docs/plans/`. Destaques:

- **Limpeza pós-extração do conteúdo litúrgico** (⬜ **bloqueado**): só após a extração por IA
  terminar + validar + importar, **e com confirmação do dono**. Remover scripts/JSONs/datasets
  intermediários, deixar só o canônico final e migrar as regras/armadilhas para os docs
  permanentes. Plano: `docs/plans/limpeza-conteudo-liturgico.md`.
- Conteúdo litúrgico por dia (leituras **A/B/C** e ferial **par/ímpar**, salmos,
  antífonas, aclamação, orações) — plano **consolidado** em
  `docs/plans/conteudo-liturgico-por-dia.md` (decisões travadas + fonte pesquisada em
  29/09/2026). Design: tabela aditiva **`DiaConteudo`** com **`diaId` (leitura/GET) +
  `diaSlug` (sync/paridade)**; chave única por sentinelas `'*'`/`''` (SQLite). **Fonte
  primária: API `liturgia-diaria` v3** (JSON; cobre 2024–2026 = ciclos A/B/C completos) +
  **Pocket Terço** para aclamação e antífona do ofertório. **Textos © CNBB ficam no volume
  `data/` (fora do git)**; o `.db` é o artefato. Ferial I/II confirmado = paridade do ano
  civil. Inclui (fase 2) **Comum dos santos** (`Comum`/`DiaComum`/`CantoComum`), **vínculo
  por par/ímpar** (`CantoDia.paridade`) e novo momento **`Preces`**.
  - **Iniciado (29/09):** migration `20260929223204_add_dia_conteudo`; script
    `npm run liturgia:coletar` (API v3); `scripts/normalizar-conteudo.ts` que gera
    `docs/liturgia/dias-conteudo.csv` (estrutura, sem texto) + `data/liturgia/conteudo/textos.json`
    + `relatorio.md`. Regra-chave: em dia de semana, **leituras ferais** vão para a féria
    estrutural e **próprias** ficam na celebração (decidido por variação entre anos).
  - **Visual + sync (29/09):** `npm run db:sync-conteudo` grava `DiaConteudo` a partir do CSV
    + `textos.json` (upsert por chave; `--prune` opcional). **API pública
    `GET /api/dia/conteudo`** (filtra ciclo A/B/C e ferial I/II, ordena e devolve os dias com
    conteúdo) e **`GET/PUT /api/admin/dia-conteudo`** (bulk por dia). **UI:** `/dia/[data]`
    mostra a "Liturgia do dia" com **seletor de celebração** (alterna entre os dias da data,
    em ordem de prioridade) e seções colapsáveis; `/admin/dias` ganhou a seção **"Conteúdo
    litúrgico"** no modal, com **abas Único/A·B·C/I·II**. Amostra out–dez 2024–2026
    importada (1.350 linhas).
  - **Coleta completa (29/09):** API v3 2024–2026 normalizada e sincronizada (**5.248 itens**
    de conteúdo; 607 dias). **Pocket Terço**: novo coletor `scripts/coletar-pocketterco.ts`
    salva **só o `<main>`** de **2021→hoje** (2.095 dias, ~104 MB) em
    `data/liturgia/conteudo/pocketterco-html/` para a **análise assistida dia a dia** (o PT é
    fonte primária e mais completa: antífonas **Missal + Gradual**, latim, vídeo do salmo,
    regra da extensão). **Decisão (29/09):** comitar o conteúdo (inclusive textos) para
    popular PROD.     **Pocket Terço é a fonte do canônico (29/09):** `scripts/extrair-pocketterco.ts` gera
    JSON rico dos **2.098 dias** (antífonas **Missal + Gradual** com latim, leituras,
    salmo+refrão+estrofes+vídeo, aclamação), e `scripts/normalizar-pocketterco.ts` consolida
    em **`docs/liturgia/dias-conteudo.csv` + `dias-conteudo-textos.json` (versionados)**,
    associando ao dia-título e derivando A/B/C e I/II. **`db:sync-conteudo`** importou
    (**6.945 linhas**). **`docs/liturgia/conteudo-faltantes.csv`** lista **151 dias** sem
    liturgia (vigílias/formulários, férias estruturais duplicadas, memórias facultativas) —
    decidir fonte depois.     Fila de revisão: 110 conflitos de leitura + 40 mismatches
    (`data/liturgia/conteudo/pt/relatorio.md`). **Anotado** o futuro cadastro de cantos de
    **Salmo** e **Aclamação** vinculados ao dia.
    → **Handoff detalhado** (como a extração foi pensada, armadilhas já corrigidas, prova
    cruzada por ciclo e o que falta): `docs/plans/conteudo-liturgico-handoff.md`.
- **Antífonas (entrada/comunhão) — regras de variação** em
  `docs/calendario-liturgico-brasil.md` §8 (A/B/C só em domingos/solenidades; férias
  estáticas; Advento em duas partes). Implementados os **dias fixos do Advento
  `adv-d17..adv-d24`** (`dataFixa`), que permitem vincular antífonas/cantos por dia do
  mês — `docs/plans/conteudo-liturgico-por-dia.md` §10.
- **Formulários de Missa (Vigília/Noite/Dia)** separados em `DiasLiturgicos` próprios.
  Só Vigília/Noite têm sufixo no nome (ex.: `natal-noite`, `pentecostes-vigilia`,
  `...-vigilia`); a **Missa do Dia mantém o nome original**. Vigílias **fixas** ficam no
  **mesmo dia** da celebração e transferem juntas (convenção de slug `-vigilia`); vigílias
  **móveis** ficam na véspera com prioridade 5 (não viram título). A **Páscoa não é
  duplicada** (Sábado Santo = `quar-s6-sab`). **Natal completo** (4 formulários):
  `natal-noite` (60, título de 24/12) + `adv-d24` (féria, 20) + `natal-vigilia` (5,
  secundária) em 24/12; `natal-do-senhor` (70, título) + `natal-aurora` (60) em 25/12.
  Regra em `docs/calendario-liturgico-brasil.md` §9; implementação em
  `docs/plans/conteudo-liturgico-por-dia.md` §11. Falta o **seletor** de celebração no dia.
- **Advento 17–24/12**: o sistema **não gera** mais a féria semanal ("X-feira da Nª Semana")
  nesse trecho (exceto o **4º Domingo**, que é mantido). O dia passa a ser só o registro
  fixo `adv-d17..d24` ("Féria do Advento (N de dezembro)"). Ver
  `docs/calendario-liturgico-brasil.md` §8.3.
- **Coleta de conteúdo litúrgico (Pocket Terço)**: cuidados anotados em
  `docs/liturgia/verificacao-cnbb-pocketterco.md` e no plano
  `docs/plans/conteudo-liturgico-por-dia.md` §§12–13 (a fonte **não** traz todos os
  formulários — ex.: Vigília/Aurora do Natal — e a associação ao dia do BD exige
  verificação cruzada; processo assistido, não automático). Modelo de conteúdo por dia
  (`DiaConteudo`, com `ciclo` A/B/C e `ferial` I/II) preparado no §3.
- Transpose por canto na URL; tamanho da fonte.
- **Carregar mais cantos por momento** na tela do dia (~5 + "Carregar mais" via backend,
  scroll por momento ou sanfoninha) — plano em `docs/plans/dia-carregar-mais-cantos.md`.
- `/canto/[id]`: **fonte proporcional da cifra no desktop** (item 6 de
  `canto-visualizacao-layout-e-links.md`). (Ordem dos blocos no mobile ✅ feita.)
- **Encurtador de links das listas** (`docs/plans/encurtador-links-listas.md`).
- Acervo de partituras (Google Drive); página Contato/Sobre + `SiteInfo`.

> **Projeto paralelo** (sistema de escalas litúrgicas) em planejamento isolado em
> `docs/planejamento-sistema-escalas/` — não usar os docs atuais do Canto Sacro para
> tratá-lo; o desenvolvimento será fora deste repositório.
