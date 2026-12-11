# Frontend

Esta documentação cobre as **páginas**, **componentes**, **composables** e o
**design system** do projeto.

## Design System (`assets/css/main.css`)

### Variáveis (tokens) em `:root`

**Fontes**
- `--font-display`: `'Crimson Pro', Georgia, serif` (títulos)
- `--font-body`: `'Inter', system-ui, sans-serif`
- `--font-mono`: `'Courier New', Courier, monospace` (cifras)

**Cores neutras / primária**
- `--bg-primary` `#ffffff`, `--bg-secondary` `#f8f7f4`, `--bg-hover` `#f0ede8`
- `--border-color` `#e8e4de`
- `--text-primary` `#1a1814`, `--text-secondary` `#5a5550`, `--text-muted` `#9a9590`
- `--color-primary` `#7c4d2f` (marrom) + `-soft` `#f5ede6` + `-dark` `#5a3520`
- `--color-danger` `#c0392b`, `--color-success` `#27ae60`, `--color-warning` `#f39c12`, `--color-info` `#2980b9`
- Variantes semânticas `*-soft`/`*-dark` (usadas nos badges/estados):
  `--color-danger-soft` `#fdf0f0`, `--color-success-soft` `#f0faf4`/`-dark` `#166534`,
  `--color-warning-soft` `#fff4e0`/`-dark` `#b45309`, `--color-info-soft` `#eff6ff`/`-dark` `#1d4ed8`,
  `--color-tag-ano` `#1a56db`/`-soft` `#e8f0fe`

**Cores litúrgicas por tempo (oficiais)**
| Slug | Cor | Soft |
|---|---|---|
| `--color-advento` | `#5b2d8e` (roxo) | `#e8d5f5` |
| `--color-natal` | `#888888` (branco→cinza) | `#f0f0f0` |
| `--color-quaresma` | `#6b2d8e` (roxo) | `#ead5f5` |
| `--color-semana-santa` | `#8b1a1a` (vermelho) | `#f5d0d0` |
| `--color-pascal` | `#888888` | `#f0f0f0` |
| `--color-tempo-comum` | `#1a6b2d` (verde) | `#c8e8d0` |
| `--color-destaque` | `#d4781a` + `-num` `#b8860b` | `#fddcaa` |

**Sombras / raios**
- `--shadow-sm/md/lg`; `--radius-sm/md/lg` = `6px/10px/16px`.

### Classes utilitárias
- `.btn` + `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-sm`
- `.card`, `.form-group`, `.form-label`, `.form-input`, `.form-select`, `.form-textarea`, `.form-row`
- `.tempo-badge`, `.tempo-<slug>` (badges coloridos por tempo), `.cor-<cor>` (cor litúrgica
  do dia — sobrepõe a do tempo quando cadastrada), `.separador`
- `.cifra` (bloco monoespaçado), `.cifra-acordes` (acordes em negrito marrom)
- `.topbar-*` (topbar pública)
- `body` usa `background.webp` (repeat) + overlay branco semitransparente.

Classes **globais** centralizadas (não duplicar em CSS scoped de página):
- Cabeçalhos/estados: `.page-header` (+ `h1`), `.loading-state`, `.empty-state`, `.empty-table`
- Botões: `.btn-icon` / `.btn-icon-danger` (ações de tabela); botões de cabeçalho usam
  `.btn.btn-ghost.btn-ghost-<cor>.icon-btn` (ícone colorido + tooltip) ou
  `.btn.btn-ghost.btn-ghost-<cor>` quando não há ícone (mantém o rótulo).
- Tabelas de dados (admin): wrapper `.data-table` (estilos de `table/th/td`, `.td-nome`,
  `.td-info`, `.td-meta`, `.td-acoes`)
- Modal genérico: `.modal-overlay`, `.modal-box` (+ `.large`), `.modal-actions`
- Tags/chips: `.tag`, `.tag-ano`, `.tag-momento`, `.tag-artista`
- Status: `.badge-ok`, `.badge-sugestao`, `.badge-pendente`, `.badge-publica`, `.badge-privada`, `.badge-destaque`
- Forms: `.checkbox-label`, `.erro-banner` / `.erro-msg`
- Transposição de cifra: `.transpose-controls`, `.transpose-bar`, `.tp-btn`, `.tp-value`, `.tp-reset`, `.acc-toggle`, `.acc-btn`

### Ícones
- Lib **`@nuxt/icon`** (Iconify), coleção **`mdi`** (Material Design Icons). Módulo declarado
  em `nuxt.config.ts` (`icon.clientBundle.scan`). O componente global é `<Icon name="mdi:...">`.
- Nomes de ícones por tipo de link centralizados em `constants/links.ts` (`linkTipoIcon`).

---

## Composables

### `useAuth.ts`
State global único de autenticação (`useState('auth_user')`).
- `user`, `loading`, `isLoggedIn` (computed)
- `fetchUser()` → `GET /api/auth/me`
- `login(email, password)` → `POST /api/auth/login` (retorna `{ ok, error? }`)
- `logout()` → `POST /api/auth/logout` + `navigateTo('/admin/login')`

### `useCifra.ts`
- `renderCifra(cifra)` → HTML escapado; linhas só de acordes viram
  `<strong class="cifra-acordes">`. Preserva **negrito do usuário** (`<strong>`) nas
  demais linhas; o texto fora do negrito continua escapado.
- `renderLetra(cifra)` → remove linhas de acordes (para exportação/aba letra),
  preservando o negrito do restante.
- `renderCifraTransposta(cifra, semitones, preferFlats?, alignSpaces?)` → transposição
  de −6 a +6 semitons preservando sufixo, inversão (slash), alinhamento de espaços e
  **negrito do usuário** nas linhas de letra.
  - Se `semitones === 0` e `preferFlats` indefinido, apenas renderiza.
  - `preferFlats` controla grafia `#` vs `b`.
- `isChordLine`, `stripNegritoHtml` (remove só tags de negrito) e `preservarNegrito`
  (escapa o texto e reemite apenas `<strong>`) — usados na detecção de acordes com HTML.
- Regex `CHORD_REGEX` (detecção) e `CHORD_PARSE` (parse em partes).
  Suportam: `C`, `C#`, `Bb`, `m`, `maj7`, `sus4`, `add9`, `dim`, `aug`, `°`, `ø`,
  inversões `C/E`, tensões `7(b9)`, parênteses.

### `utils/cifra-html.ts` (negrito na cifra)
Formato canônico de `Canto.cifra`: **"texto puro + `<strong>`"** (sem atributos). Cantos
sem negrito permanecem idênticos (fast-path) — sem migração.
- `normalizarCifraHtml(input)` → converte HTML de editor/colagem em canônico: aceita
  `<b>`/`<strong>` (com atributos/maiúsculas), `<br>`/blocos (`<div>`/`<p>`) → `\n`,
  `&nbsp;`/entidades, `span` do Word com `font-weight:bold`; remove `<script>`/`<style>` e
  demais tags; rebalanceia `<strong>` por linha; remove negrito de linhas de acorde.
- `extrairCanonicoDoEditor(el)` → lê um `contenteditable` (client-only) e devolve o canônico.
- `server/utils/cifra-html.ts` → `sanitizarCifra()` aplica o mesmo normalizador nas rotas
  admin (POST/PUT de canto) — garante apenas negrito, sem XSS.

### `useAppToast.ts`
Toast global compartilhado (uma mensagem por vez na aplicação).
- `toast` (reactive `{ msg, tipo }`) e `mostrarToast(msg, tipo = 'ok')` com auto-limpeza em 3s.
- Renderize com `<Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo" />`.
- **Atenção**: nome é `useAppToast` (e não `useToast`) porque o `@nuxt/ui` já exporta um
  `useToast` próprio — o composable do projeto não pode conflitar.

### Arquivos de apoio (`utils/`, `constants/`)
- `utils/json.ts` — `parseJsonArray<T>()` (parse tolerante de JSON-string/arrays).
- `utils/date.ts` — `hojeLocal()` (data atual em UTC-3) e `formatarDataBR()`.
- `utils/file.ts` — `sanitizeFilename()` e `baixarBlob()` (download no cliente).
- `utils/cifra-html.ts` — `normalizarCifraHtml()` (canônico "texto puro + `<strong>`") e
  `extrairCanonicoDoEditor()` (negrito na cifra); ver seção `useCifra.ts`.
- `constants/links.ts` — `LINK_TIPOS`, `linkTipoIcon(tipo)` (nome `mdi:` por tipo de link).
- `constants/liturgia.ts` — `TEMPOS`, `MOMENTOS`, `PRIORIDADES_LITURGICAS`, `GRAUS`, `CORES_LITURGICAS`, `SLUGS_MOVEIS`, `corEfetiva()`.
- `utils/liturgia.ts` — `anoLiturgico(data)` (ciclo A/B/C, começando no Advento) e
  `anoParImpar(data)` (paridade do **ano civil** da data), usados nos badges da tela do dia.

---

## Páginas Públicas

Menu superior (`layouts/default.vue`): fino, logo à esquerda, link direto **Calendário**,
menu expansivo **Cantos** (Buscar cantos / Listas de cantos) e botão **Entrar**
(ícone de usuário); responsivo (menu colapsável no mobile).

### `/` — Home (`pages/index.vue`)
- Apresentação (hero) com texto explicativo e CTAs, nesta ordem: **Liturgia e cantos de hoje —
  QUI 19/NOV** (`/dia/<hoje>`, com a data curta no rótulo), **Ver calendário litúrgico** e
  **Procurar cantos específicos** (`/cantos`).
- **Acesso rápido** (`components/AcessoRapidoDias.vue`, abaixo do hero): carrossel horizontal
  com **duas semanas**, começando no **domingo da semana atual** e indo até o sábado da
  semana seguinte (**14 dias**, `/api/calendario/proximos?inicio=&fim=`). Cada quadradinho
  (menor, ~64px) mostra `QUA` / `18/NOV`, usa a **cor efetiva do dia principal** (fallback
  para a cor do tempo) e leva a `/dia/<data>`. O dia atual fica com contorno destacado; o
  trilho abre no domingo e rola horizontalmente no mobile. Pode atravessar meses.
- "Próximos 30 dias" (`/api/destaques/proximos`) em **grid de 2 colunas** (1 no mobile),
  com imagem ~2× maior; **cruz padrão** (`ImagemCruz`) quando não há imagem;
  card → `/dia/YYYY-MM-DD`.
- Coluna lateral (`home-side`) com "Como gerar uma lista de cantos" e links ("Explore").
- O calendário foi movido para `/calendario`.

### `/calendario` — Calendário litúrgico (`pages/calendario.vue`)
- **Layout**: calendário à esquerda (coluna ~340px) e **lista à direita (mais larga)**. O
  calendário é **sticky** (`position: sticky`, `top = --app-topbar-h + 1rem`): rola com a
  página até "bater" no topo e aí fica **fixo** enquanto a lista (e o título) somem; no
  mobile volta ao fluxo normal.
- Usa o componente `CalendarioMensal` (`size="full"`). **Fundo do dia = cor do tempo**;
  **número = cor do dia** (sem cor própria: **dourado** aos domingos, senão a **cor do
  tempo**); **sublinhado** em Festa/Solenidade (`ordemDestaque >= 45`). Tooltip nativo com
  os **nomes de todos os dias** da data.
- **Coluna à direita** lista todos os dias do mês, recebidos pelo evento `carregado`:
  **bolinha de cor** (cor do dia; fallback para a cor do tempo) + **nome com o grau ao
  lado** (`— Solenidade`, `— Memória`...), com **todos os dias** da data (ordenados por
  prioridade). A cor `branco` na bolinha usa **branco de exibição com
  borda** (`--cor-branco-ponto`/`--cor-branco-borda`). Cada dia é um link (`/dia/<data>`) —
  **texto copiável** (não é botão) — e só leva **negrito** quando `ordemDestaque >= 45`;
  a **data** fica em negrito aos **domingos**; entre as datas há um **divisor sutil**. A
  coluna rola com a página (o calendário fica sticky); no breakpoint empilha abaixo do
  calendário.
- Clique no dia → `/dia/YYYY-MM-DD`.
- Subtítulo: "Toque em um dia para ver as sugestões de cantos."

### `/cantos` — Busca pública de cantos (`pages/cantos/index.vue`)
- Reusa `GET /api/cantos` (busca acento-insensível) com filtros: **dias litúrgicos**
  (multi-seleção com busca remota em `/api/dias/select`), **tempo litúrgico** (expandido:
  genérico + semanas + dias do tempo), **semana litúrgica** e **momento**.
- Envia `naoListar=false` (cantos marcados como "Não listar" não aparecem). **Não** usa os
  filtros internos (`rascunho`/`sugestao`/`naoListar`) nem mostra a data de cadastro.
- Cada item exibe uma linha extra com `CantoVinculos`: badges de dias, anos A/B/C,
  paridade, semanas, tempos (genérico) e **conteúdos litúrgicos** (`CantoConteudo`), além
  do badge “Sem cifra”.
- Sem ações administrativas; paginação (`Pagination`); card → `/canto/[id]`.
- **Acesso direto** a `/canto/[id]` continua funcionando para qualquer canto.

### `/dia/[data]` — Tela do dia (`pages/dia/[data].vue`)
- `GET /api/dia/cantos?data=YYYY-MM-DD` (rota otimizada que já agrupa por momento) e
  `GET /api/dia/conteudo?data=YYYY-MM-DD` (liturgia do dia).
- `definePageMeta({ key: (route) => route.fullPath })`: **remonta** a página ao trocar de dia
  (necessário porque o calendário compacto navega entre dias na mesma rota).
- Layout em **duas colunas**: conteúdo à esquerda e **coluna lateral** à direita.
- Cabeçalho litúrgico: tempo (badge, usando a **cor litúrgica** do dia quando cadastrada e
  caindo para a cor do tempo), título principal (maior `ordemDestaque`, senão féria, senão
  primeiro) **com o grau ao lado quando houver** (`— Solenidade`, `— Festa`...), subtítulos
  (demais dias, cada um com uma **bolinha de cor** —
  `classeCorDia`/`.ponto-dia`; fallback para a cor do tempo — e o **grau** ao lado),
  imagem (ou **cruz padrão** `ImagemCruz` quando não há imagem).
- Lista de cantos agrupados por **momento da missa**, com prioridade:
  dia/conteúdo → **Comum** (`DiasLiturgicos.categorias`) → semana → genérico.
  **Glória/Creio** seguem a regra litúrgica no servidor (`server/utils/regras-cantos-dia.ts`):
  só entram se o dia permitir (exceto cantos vinculados ao dia).
- **Não listar**: cantos com `Canto.naoListar=true` não aparecem (nem por dia, semana ou
  genérico). **Pendente** (`rascunho`) não oculta mais nada.
- **Ano/paridade**: o servidor filtra os vínculos `CantoDia` por `anos` (A/B/C) e
  `paridades` (Par/Ímpar); vazio ou todos = todos. Tags de origem mostram o nome do dia e,
  quando houver restrição, `" - Ano: ..."` (ex.: `... - Ano: Par` ou `... - Ano: A, C`).
- Cada item tem o **checkbox à direita** e, quando há áudio/vídeo, o botão **Ouvir**, que
  reutiliza `CantoMidiaModal` (mesmo modal da `/lista`).
- Badge "Sugestão" quando aplicável.
- Checkbox de seleção → `/lista?cantos=id,id,...`.
- Coluna lateral (nesta ordem): **Liturgia do dia** (título fixo) com badges de tempo e
  **Ano A/B/C** / **Ano Par/Ímpar** exibidos **só quando o dia varia naquela dimensão**
  (`dimensoes.ciclo`/`dimensoes.ferial`), **conteúdo do BD** em `<details>`
  (antífonas/leituras/salmos/orações/evangelho/extras; proveniência Comum/domingo/principal),
  **alternador Latim/Vernáculo por item** quando houver `textoLatim`, **seletor de celebração**
  (primeiro item **“Liturgia do dia (Missa)”** = mistura usada na Missa; os demais = liturgia
  própria do dia; **todos** os dias litúrgicos da data aparecem no seletor; o badge de cor
  acompanha o dia escolhido (no primeiro item, o principal)) e **seletor de Comum** (quando o
  dia tem `categorias`), + link do Pocket Terço
  (`https://pocketterco.com.br/liturgia/dd/mm/aaaa`). **Flag `exibirLiturgiaDia`**
  (Configurações → Geral): quando desativada, o bloco mostra apenas o link do Pocket Terço,
  sem badges/seletores/conteúdo; **Cantos selecionados** (remover,
  reordenar e **Limpar lista**), com a seleção **persistida em `localStorage`**
  (`canto-sacro:cantos-selecionados`) para não se perder ao navegar entre dias/cantos —
  é limpa ao clicar em "Gerar lista"; **calendário compacto**
  (`CalendarioMensal size="compact"`).

### `/canto/[id]` — Detalhe do canto (`pages/canto/[id].vue`)
- `GET /api/cantos/{id}`.
- Layout em **duas colunas**: conteúdo principal (letra/cifra/partitura) à esquerda; coluna
  lateral com **vídeo** (`MediaEmbed`) e **links** (`CantoLinks`).
- Abas **Letra / Cifra / Partitura**; barra de transposição (−6..+6, escolha `#`/`b`) na aba
  cifra. A aba **Partitura** aparece quando há links do tipo Partitura e usa `PartituraEmbed`
  (prioriza os marcados com `exibirPartitura`; se houver vários, permite trocar). A seleção é
  refletida na query string (`?partitura=<linkId>`).
- Links em lista **slim**, **agrupados por tipo** (Partitura, Áudio, …), com URL em
  elipsis e ícone de acesso; download de áudio para links não-YouTube de tipo Audio/Video.
- Card **Vínculos litúrgicos**: conteúdos (`CantoConteudo`: dia + título + variante/ciclo/
  ferial + referência), dias (`CantoDia` com anos/paridade), semanas e data de cadastro
  (`createdAt`). Os tempos genéricos aparecem como badges no cabeçalho (merge
  `genericoTempos` + `tempos` legado).
- "Editar" (só logado) e "Imprimir".

### `/lista` — Lista (visualização/edição/exportação) (`pages/lista.vue`)
- Query: `?cantos=1,2,3&nome=...&publica=true&listaId=...&modo=letra|cifra|partitura&partituras=1:123,2:456`
- Rota antiga `/imprimir` redireciona (301) para `/lista` preservando a query.
- Cabeçalho (`ListaHeader`) **full width** em ambos os modos; título editável no modo
  edição (quebra em várias linhas quando longo, sem ellipsis); ações ghost (editar/compartilhar/
  imprimir/Word); ações da lista (`SalvarLista`) integradas ao título e visíveis só no modo edição.
- Abas de modo (`ListaModoTabs`): **Letra / Cifra / Partitura**, persistidas em `?modo=`
  (padrão `cifra`). A aba Partitura fica desabilitada se nenhum canto da lista tem partitura.
- Modo normal: lista de cantos pronta para impressão (`window.print()`).
- Modo edição (sidebar `ListaSidebar` à **direita**, com scroll próprio):
  - Buscar/adicionar cantos (`GET /api/cantos`, sem sugestões) — resultados flutuantes.
  - Ordenar por **drag & drop** e botões ▲▼; remover.
  - Painel **"Exibir"** presente em todos os modos: ritmo, momento, artista e fonte
    bíblica (a opção **Links** foi removida da exibição/impressão/`.docx`). No modo
    Partitura as opções também aparecem **acima do embed** (na tela), mas não afetam o PDF;
    os metadados dos cantos com partitura não vão para a impressão.
  - Transposição **individual por canto** (referência: `htmlBaseById` para reaplicar
    transposição sem perder edições).
  - Editor `contenteditable` (`ListaCantoCard`) com negrito — preserva edições no `.docx`.
  - Ocultar acordes via CSS `.hide-chords` no modo Letra (sem alterar o texto).
  - Aviso no topo da coluna de edição (apenas nos modos **Letra/Cifra**): alterações na
    letra/cifra **não são persistidas** ao salvar/compartilhar a lista.
  - Resultados da busca (flutuantes) abrem **para baixo** e, sem espaço, **para cima**,
    com `max-height` limitado ao viewport (evita cortar os últimos itens).
- **Modo Partitura**: cada canto com partitura marcada exibe `PartituraEmbed` (com troca
  entre as marcadas, refletida em `?partituras=cantoId:linkId`); cantos sem partitura caem
  para a **cifra** (com aviso discreto). O botão **Imprimir** do topo imprime apenas os
  cantos **sem partitura** (os cantos com partitura/embeds ficam ocultos via CSS de
  impressão); o botão **Word** é ocultado nesse modo. Cada PDF tem ações **Imprimir**
  (tenta `contentWindow.print()`, com fallback para nova aba) e **Abrir em nova aba**.
- Botão **Ouvir** por canto (antes “Áudios e vídeos”), exibido só quando há áudio/vídeo
  (`CantoMidiaModal`, modal maior `xlarge` + botão de fechar): lista à esquerda, player
  (`MediaEmbed`) à direita; o link com `exibirVisualizacao` vem por padrão.
- Exportar `.docx` (`POST /api/cantos/exportar-docx`); nome do arquivo sanitizado (`utils/file.ts`).
- Compartilhar (Web Share API ou clipboard).
- `SalvarLista` (só logado): salvar/atualizar/copiar lista (`/api/listas`).

### `/listas` — Listas públicas (`pages/listas/index.vue`)
- `GET /api/listas?publica=true`.
- Card por lista → `/lista?cantos=...&nome=...&publica=true&listaId=...`.

---

## Páginas Admin (layout `admin`)

Todas usam `definePageMeta({ layout: 'admin' })` (exceto `login.vue`: `layout: false`).

### `/admin/login`
- Form email/senha → `useAuth().login()` → `/admin`.

### `/admin` — Dashboard
- `GET /api/admin/stats` → cards: Cantos, Pendentes, Dias litúrgicos, Festas.
- Atalhos: novo canto, pendentes, dias litúrgicos.

### `/admin/cantos` — Lista
- `GET /api/cantos` com filtros (busca, rascunho, sugestao, naoListar, `diaIds`, `tempo`,
  `semana`, `momento`, paginação 20/pág). A API também aceita `naoListar` para filtros
  administrativos.
- **Dias litúrgicos** em `RemoteMultiSelect` (busca remota em `/api/dias/select`, múltiplo,
  chips e dropdown flutuante).
- **Tempo litúrgico** expandido no backend: combina `genericoTempos`/`tempos` + qualquer
  semana daquele tempo + cantos ligados a dias cujo `DiasLiturgicos.tempo` é o selecionado
  (santos com `tempo` nulo não entram). **Semana litúrgica** filtra `Canto.semanas` e
  vínculos com dias daquela semana.
- Filtros de toggles: **Pendentes**, **Sem cifra (SC)** (campo interno `sugestao`) e
  **Não listado (NL)**.
- **Coluna Status**: **Ok** (verde) quando nenhum dos 3 marcadores está ativo; caso contrário,
  badges compactos **P** (pendente, amarelo escuro), **SC** (sem cifra, azul) e **NL**
  (não listado, vermelho), com tooltip.
- Cada item mostra **três linhas**: nome; artistas/fonte bíblica; e `CantoVinculos`
  (badges de dias, anos A/B/C, paridade, semanas, tempos, **conteúdos litúrgicos** e
  **data de cadastro/importação**).
- Exclusão com `ConfirmDialog` (`DELETE /api/admin/cantos/{id}`).

### `/admin/cantos/[id]` — Form (novo/editar)
- `POST`/`PUT /api/admin/cantos` + `GET /api/admin/cantos/{id}` (o GET admin inclui a **`nota` interna**; a API pública não a expõe).
- **Cabeçalho**: toggles **Pendente** (`rascunho`, só marcador interno), **Sem cifra (SC)**
  (front do campo interno `sugestao`) e **Não listar** (`naoListar`). Em edição, botão **Clonar** ao lado de **Salvar** (confirma
  via `ConfirmDialog`; `POST /api/admin/cantos/{id}/clonar`; navega para a cópia).
- Campos: nome; artistas em inputs dinâmicos com `ArtistaAutocomplete` (dropdown próprio;
  carrega opções no foco e busca no backend com debounce e sem acentos); cifra (sempre
  visível, inclusive em Sugestão; editor monoespaçado com negrito); links (`LinksInput`,
  agrupados por tipo, com botão de **editar** que reusa o mesmo formulário de adicionar).
- **Uso litúrgico**: Momentos da missa, `genericoTempos`, semanas e dias. A seção
  "Tags informativas" foi removida; `Canto.tempos` está **deprecado** e não é mais editado
  (continua sendo enviado no save para preservar dados legados).
- **Observações × Nota interna**: `observacoes` = texto auxiliar **visível ao usuário final**; `nota` = **nota interna (IA/Admin)** para importação/correções, exibida **apenas** no formulário admin (abaixo de `observacoes`). O importador grava as notas técnicas em `nota`. Esses dois campos e a **observação do vínculo de conteúdo** usam `AutoGrowTextarea` (auto-expansível, preserva quebras de linha).
- **Dias litúrgicos específicos**: multi-select com busca; cada **dia selecionado** tem
  **Anos A/B/C** e **Paridade Par/Ímpar** (vazio ou todos = todos). Persistido em
  `CantoDia.anos` e `CantoDia.paridades`; as duas dimensões são aplicadas em **AND**.
- **Conteúdo litúrgico**: seção para vincular o canto a itens de `DiaConteudo`
  (antífona/salmo/evangelho/oração...). Lista os vínculos atuais (dia + conteúdo +
  variante/ciclo/ferial + observação) com **editar** e remover. Para adicionar/editar,
  escolhe o dia (`RemoteSelect`) e o item no `ConteudoPicker`: lista multi-linha com título,
  referência e prévia do texto (via `GET /api/admin/dias/:id/conteudos?preview=1`, sem o
  texto integral); ao selecionar, mostra a referência + ~220 caracteres. Persistido em
  `CantoConteudo` (`diaConteudoId` + `observacao`).
- Toggles "Pendente", "Sugestão" e "Não listar".

### `/admin/dias` — Dias litúrgicos (lista + CRUD em modal)
- `GET/POST/PUT/DELETE /api/admin/dias`; detalhe/edição da liturgia em
  `GET/PUT /api/admin/dias/:id/conteudos[/:conteudoId]`.
- **Listagem em linhas multi-linha** (sem tabela de colunas apertadas): nome + nome
  litúrgico curto + slug; badges de tipo, grau, tempo, semana, data fixa, prioridade e cor;
  regra; e uma linha de informações com **Comuns (`categorias`)** e contagens
  `_count` de itens de liturgia (`DiaConteudo`), cantos (`CantoDia`) e datas (`Calendario`).
- Filtros: busca (nome/slug/nome curto), tempo, tipo e **Comum**.
- Modal com todos os campos de `DiasLiturgicos`: **nome**, **nomeLiturgicoCurto**, **slug**
  (kebab-case, gerado do nome e editável; chave estável), **tipo**
  (`fixo|movel|estrutural`), **regra** (documentação; auto-expansível; **não** entra no
  cálculo), semana (ou avulso), dia da semana, **tempo** (preenchido também em dias com
  semana; ao escolher a semana o tempo é autopreenchido, mas pode ser ajustado), data fixa
  (**DD/MM**; gravada `MM-DD`),
  **grau**, **cor**, prioridade, imagem com preview e **categorias** (checkboxes dos 7 Comuns).
- **Liturgia vinculada** (em edição): lista os `DiaConteudo` do dia (slot/título/referência/
  ciclo/ferial/opção + prévia do texto), permite **editar inline** e **adicionar** itens.
  O editor (`DiaConteudoEditor`) tem `slot`/`tipo`/`variante`/`uso`/`forma` como **selects**
  (constantes `SLOTS_CONTEUDO`/`TIPOS_CONTEUDO`/…), `ciclo`/`ferial`, `contextoTempo`,
  `ordem`/`opção`, `título`/`referência`, `fonte`/`fonteId` e `refrão`/`texto`/`textoLatim`/
  `observação` em **textareas auto-expansíveis**. O `POST/PUT` valida o dia e trata conflito
  de chave (409).
- A API gera/valida o `slug` (obrigatório) e devolve **409** em slug duplicado.
- Exclusão via `ConfirmDialog`.

### `/admin/calendario` — Calendário anual
- `GET/POST/PUT/DELETE /api/admin/calendario`; `POST /api/admin/calendario/reset` (reset por ano).
- Tabela data → dia litúrgico por ano; modal com select remoto de dia (`/api/admin/dias/select`).

### `/admin/listas` — Listas (leitura/exclusão)
- `GET /api/listas`, `DELETE /api/listas/{id}`. Feedback via `useAppToast`.

### `/admin/configuracoes` — Configurações (abas)
- **Geral:** flag `exibirLiturgiaDia` (modelo `Configuracao`, `GET/POST
  /api/admin/configuracoes`). Desativada, a tela `/dia` mostra apenas o link do Pocket
  Terço no bloco de liturgia.
- **Drive:** `driveUrl` e `driveEmail` salvos no **banco** (não mais em
  `data/drive-config.json`, que é migrado na primeira leitura). Botão "Abrir Drive".
- **Backup:** `GET /api/admin/backup` (download `.db` via fetch + blob) e
  `POST /api/admin/restore` (upload FormData, substitui banco com `.bak`), com
  `ConfirmDialog` — componente `AdminBackupPanel`.
- As rotas antigas `/admin/backup` e `/admin/drive` redirecionam para
  `/admin/configuracoes?tab=backup|drive`. O menu admin tem um único item **Configurações**.

---

## Componentes

| Componente | Uso | Descrição |
|---|---|---|
| `ConfirmDialog.vue` | admin (exclusões/reset/restore) | Modal de confirmação construído sobre `BaseModal`. Props: `title`, `message` (v-html), `confirmText`, `cancelText`. Emite `confirm`/`cancel`. Clique no overlay = cancel. |
| `BaseModal.vue` | `ConfirmDialog`, modais de form (`dias`, `calendario`), `CantoMidiaModal` | Overlay + caixa + título + slot `actions`. Props: `title`, `large`, `xlarge` (900px), `closable` (botão X). Emite `close`. Estilos globais `.modal-*`. |
| `ListaHeader.vue` | `/lista` | Cabeçalho da lista: título editável (modo edição), contagem e ações ghost. No modo Partitura oculta Imprimir/Word e mostra ajuda de impressão PDF a PDF. Props: `nome`, `modoEdicao`, `exportando`, `isLoggedIn`, `cantosQuery`, `totalCantos`, `modoVisualizacao`. Emite `voltar`, `update:nome`, `toggle-edicao`, `compartilhar`, `imprimir`, `exportar`, `ajuda-partitura`. |
| `ListaSidebar.vue` | `/lista` (modo edição) | Painel de edição colapsável: opções de exibição contextuais por modo, busca/adicionar cantos (resultados flutuantes via Teleport) e ordenação (drag & drop + steppers). Props: `opcoes`, `cantos`, `modoVisualizacao`. Emite `update:cantos`, `alterado`, `remover`. |
| `ListaModoTabs.vue` | `/lista` | Abas **Letra/Cifra/Partitura** (`v-model` de `ModoVisualizacao`). Prop `temPartitura` desabilita a aba Partitura quando não há partituras. |
| `ListaCantoCard.vue` | `/lista` | Card de um canto: cabeçalho/meta/links, barra negrito+transposição e editor `contenteditable` (modos Letra/Cifra) ou `PartituraEmbed` (modo Partitura, com fallback para letra). Expõe `getEditorEl()`. Props: `canto`, `opcoes`, `modoEdicao`, `transpose`, `preferFlats`, `modoVisualizacao`, `partituraSelecionada`. Emite `update:transpose`, `update:preferFlats`, `update:partitura`, `reset`, `negrito`, `selecao`, `editor-input`, `abrir-midia`. |
| `RemoteSelect.vue` | `/admin/calendario` (form) | Select com busca assíncrona (`fetchUrl` → `{ id, nome }`); dropdown flutuante (`position: absolute`). Props: `modelValue`, `fetchUrl`, `selecionadoNome`. Emite `update:modelValue`, `selecionar`, `limpar`. |
| `RemoteMultiSelect.vue` | `/admin/cantos`, `/cantos` | Multi-seleção com busca assíncrona (padrão `/api/dias/select`), chips e dropdown **flutuante via Teleport** posicionado no viewport. Props: `modelValue: number[]`, `fetchUrl`, `placeholder`. Emite `update:modelValue`. |
| `CantoVinculos.vue` | `/admin/cantos`, `/cantos`, `/canto/[id]` | Badges de vínculos do canto: dias (`CantoDia`), anos A/B/C, paridade, semanas (`Canto.semanas`), tempos genéricos, **conteúdos (`CantoConteudo` → `DiaConteudo`)** e data de cadastro (opcional via `mostrarData`). Limita dias/semanas/conteúdos e mostra `+N`. |
| `ConteudoPicker.vue` | `/admin/cantos/[id]` | Seletor de item de conteúdo com lista multi-linha (título, referência e prévia do texto) + busca e prévia do selecionado. Props: `modelValue`, `opcoes`. |
| `DiaConteudoEditor.vue` | `/admin/dias` | Edição/criação de um item de `DiaConteudo`: `slot`/`tipo`/`variante`/`uso`/`forma` em selects e textos em auto-grow. Emite `salvar`/`cancelar`. |
| `AutoGrowTextarea.vue` | admin (cantos/dias) | Textarea auto-expansível que preserva quebras de linha (observações, nota, regra, textos da liturgia). |
| `AdminBackupPanel.vue` | `/admin/configuracoes` (aba Backup) | Exportar/importar `.db` com `ConfirmDialog` + toast. |
| `Pagination.vue` | `/admin/cantos`, `/cantos` | Botões ‹/› + "X / Y". Props: `pagina`, `totalPaginas`. Emite `update:pagina`. |
| `TransposeControls.vue` | `/canto/[id]`, `/lista` | Controles de transposição (−/valor/+/reset `#`/`b`). Props: `modelValue`, `preferFlats`, `min`/`max`, `showReset`, `showAccidentalToggle`. Emite `update:modelValue`/`update:preferFlats`. O reset fica à esquerda do "−" e reserva espaço (não pula o layout). |
| `Toast.vue` | várias páginas | Toast fixo inferior direito. Props: `message`, `type` (`ok|erro|info`). Exibição orquestrada por `useAppToast`. |
| `LinksInput.vue` | form de canto | Gerencia links do canto (v-model `LinkForm[]`), **agrupados por tipo**. "Exibir" em Video/Audio grava `exibirVisualizacao` (máx. **1**); em Partitura grava `exibirPartitura` (sem limite; **novos links de Partitura já entram marcados**). |
| `MediaEmbed.vue` | `/canto/[id]`, modal de mídia | Embed responsivo por plataforma (ver tabela abaixo). Prop: `url`. Google Drive normalizado via `utils/media.ts`. |
| `PartituraEmbed.vue` | `/canto/[id]`, `/lista` | Exibe PDF em `<iframe>` (Drive normalizado para `/preview`), com seleção entre várias partituras (`v-model` do id do link) e ações Imprimir/Abrir em nova aba. Fallback para link externo quando não há embed. |
| `CantoMidiaModal.vue` | `/lista` | Modal (`BaseModal` `xlarge` + `closable`) com áudios/vídeos do canto: lista à esquerda, `MediaEmbed` à direita, download de áudio. Prop: `canto`. Emite `close`. |
| `CalendarioMensal.vue` | `/calendario`, `/dia/[data]` | Calendário mensal reutilizável. **Fundo = cor do tempo**; **número = cor do dia** (sem cor própria: **dourado** aos domingos, senão a **cor do tempo**); **sublinhado** em `ordemDestaque >= 45`; tooltip com os nomes de todos os dias da data. Props: `size` (`full`\|`compact`), `dataInicial`, `showLegend`. Emite `selecionar` (data clicada) e `carregado` (`{ ano, mes, dados }`, com `dados[data].dias` — lista ordenada por prioridade). |
| `CantoLinks.vue` | `/canto/[id]` | Lista de links **slim** agrupada por tipo, com URL em elipsis e ícone de acesso. Props: `links`, `downloading`. Emite `download`. |
| `ImagemCruz.vue` | `/`, `/dia/[data]` | Cruz padrão (SVG) exibida quando não há imagem do dia. Prop: `size`. |
| `SalvarLista.vue` | `/lista` (cabeçalho) | Ações da lista: pública, salvar/atualizar/cópia e "Acessar listas de cantos". Props: `nome`, `cantosQuery`. Emite `update:nome`. Feedback via `useAppToast`. |

### MediaEmbed — plataformas suportadas
| Fonte | Detecção | Embed |
|---|---|---|
| YouTube | `youtube.com` / `youtu.be` | `https://www.youtube.com/embed/{videoId}` |
| Google Drive | `drive.google.com` | `https://drive.google.com/file/d/{id}/preview` (normalizado por `utils/media.ts` a partir de `/view`, `/edit`, `open?id=`, `uc?id=`…) |
| Instagram | `instagram.com` | Embed oficial (`blockquote.instagram-media` + `embed.js`) — altura adapta ao post |
| Facebook | `facebook.com` / `fb.watch` | Embed oficial (`fb-video` via SDK `connect.facebook.net`) — altura adapta (vídeos verticais inclusive) |
| SoundCloud | `soundcloud.com` | widget oficial |
| Spotify | `spotify.com` | `open.spotify.com/embed/...` |
| Outros | — | Fallback com link externo |

---

## Padrões de navegação e feedback
- Navegação interna via `NuxtLink`/`navigateTo` (evita abrir abas).
- Destruição de dados: `ConfirmDialog`. Feedback: `useAppToast` + `<Toast>` (global).
- Ícones: componente global `<Icon>` (`@nuxt/icon`, coleção `mdi`).
- `useAuth()` é o único ponto de autenticação no cliente.

## Notas / inconsistências conhecidas
- `pages/admin/cantos/[id].vue` define a rota "novo" como `/admin/cantos/novo` e o
  link do dashboard aponta para `/admin/cantos/novo` (o parâmetro `[id]` captura a string `novo`).
- O link público de um canto é `/canto/{id}` (singular); a API é `/api/cantos/{id}`.
