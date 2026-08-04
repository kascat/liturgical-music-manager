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
- `.card`, `.form-group`, `.form-label`, `.form-input`, `.form-select`, `.form-textarea`
- `.tempo-badge`, `.tempo-<slug>` (badges coloridos por tempo), `.separador`
- `.cifra` (bloco monoespaçado), `.cifra-acordes` (acordes em negrito marrom)
- `.topbar-*` (topbar pública)
- `body` usa `background.webp` (repeat) + overlay branco semitransparente.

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
  `<strong class="cifra-acordes">`.
- `renderLetra(cifra)` → remove linhas de acordes (para exportação/aba letra).
- `renderCifraTransposta(cifra, semitones, preferFlats?, alignSpaces?)` → transposição
  de −6 a +6 semitons preservando sufixo, inversão (slash) e alinhamento de espaços.
  - Se `semitones === 0` e `preferFlats` indefinido, apenas renderiza.
  - `preferFlats` controla grafia `#` vs `b`.
- Regex `CHORD_REGEX` (detecção) e `CHORD_PARSE` (parse em partes).
  Suportam: `C`, `C#`, `Bb`, `m`, `maj7`, `sus4`, `add9`, `dim`, `aug`, `°`, `ø`,
  inversões `C/E`, tensões `7(b9)`, parênteses.

---

## Páginas Públicas

### `/` — Home (`pages/index.vue`)
- Calendário mensal com cores por tempo (`/api/calendario/mes?ano=&mes=`).
- Dias em destaque (`isDestaque`) com número dourado; hoje com contorno.
- "Próximos 30 dias" (`/api/destaques/proximos`) com imagem ou SVG padrão.
- Navegação entre meses. Clica no dia → `/dia/YYYY-MM-DD`.
- "Hoje" usa offset fixo **UTC-3**.

### `/dia/[data]` — Tela do dia (`pages/dia/[data].vue`)
- `GET /api/dia/cantos?data=YYYY-MM-DD` (rota otimizada que já agrupa por momento).
- Cabeçalho litúrgico: tempo (badge), título principal (maior `ordemDestaque`,
  senão féria, senão primeiro), subtítulos (demais dias), imagem.
- Lista de cantos agrupados por **momento da missa**, com prioridade: dia → semana → genérico.
- Tags de origem (nome do dia / "da semana") e badge "Sugestão".
- Checkbox de seleção para impressão → `/imprimir?cantos=id,id,...`.
- Link para Pocket Terço (`https://pocketterco.com.br/liturgia/dd/mm/aaaa`).

### `/canto/[id]` — Detalhe do canto (`pages/canto/[id].vue`)
- `GET /api/cantos/{id}`.
- Abas **Letra/Cifra**; barra de transposição (−6..+6, escolha `#`/`b`) na aba cifra.
- Player via `MediaEmbed` para o link com `exibirVisualizacao`.
- Links com download de áudio (`POST /api/cantos/download-audio`) para links
  não-YouTube de tipo Audio/Video.
- "Editar" (só logado) e "Imprimir".

### `/imprimir` — Impressão/edição/exportação (`pages/imprimir.vue`)
- Query: `?cantos=1,2,3&nome=...&publica=true&listaId=...`
- Modo normal: lista de cantos pronta para impressão (`window.print()`).
- Modo edição:
  - Buscar/adicionar cantos (`GET /api/cantos`, sem sugestões).
  - Ordenar (▲▼), remover.
  - Opções de impressão: cifras, ritmo, momento, artista, fonte bíblica, links.
  - Transposição **individual por canto** (referência: `htmlBaseById` para reaplicar
    transposição sem perder edições).
  - Editor `contenteditable` com negrito (toolbar) — preserva edições no `.docx`.
  - Ocultar acordes via CSS `.hide-chords` (sem alterar o texto).
- Exportar `.docx` (`POST /api/cantos/exportar-docx`).
- Compartilhar (Web Share API ou clipboard).
- `SalvarLista` (só logado): salvar/atualizar/copiar lista (`/api/listas`).

### `/listas` — Listas públicas (`pages/listas/index.vue`)
- `GET /api/listas?publica=true`.
- Card por lista → `/imprimir?cantos=...&nome=...&publica=true&listaId=...`.

---

## Páginas Admin (layout `admin`)

Todas usam `definePageMeta({ layout: 'admin' })` (exceto `login.vue`: `layout: false`).

### `/admin/login`
- Form email/senha → `useAuth().login()` → `/admin`.

### `/admin` — Dashboard
- `GET /api/admin/stats` → cards: Cantos, Pendentes, Dias litúrgicos, Festas.
- Atalhos: novo canto, pendentes, dias litúrgicos.

### `/admin/cantos` — Lista
- `GET /api/cantos` com filtros (busca, rascunho, sugestao, diaId, tempo, momento,
  paginação 20/pág).
- Select remoto de dia litúrgico (`GET /api/admin/dias/select?busca=`).
- Exclusão com `ConfirmDialog` (`DELETE /api/admin/cantos/{id}`).

### `/admin/cantos/[id]` — Form (novo/editar)
- `POST`/`PUT /api/admin/cantos` + `GET /api/cantos/{id}`.
- Campos: nome, artistas (inputs dinâmicos + datalist de sugestão), cifra (oculto se
  sugestão), links (`LinksInput`), tags (anos A/B/C, tempos, momentos), uso litúrgico
  (`genericoTempos`, semanas, dias — multi-select com busca).
- Toggles "Pendente" e "Sugestão".

### `/admin/dias` — Dias litúrgicos (CRUD em modal)
- `GET/POST/PUT/DELETE /api/admin/dias`.
- Filtros: busca + tempo. Modal com nome, semana (ou avulso), dia da semana, tempo,
  data fixa (MM-DD), prioridade, **identificador (datas móveis)**, imagem com preview.
- Exclusão via `ConfirmDialog`.

### `/admin/calendario` — Calendário anual
- `GET/POST/PUT/DELETE /api/admin/calendario`; `POST /api/admin/calendario/reset` (reset por ano).
- Tabela data → dia litúrgico por ano; modal com select remoto de dia (`/api/admin/dias/select`).

### `/admin/listas` — Listas (leitura/exclusão)
- `GET /api/listas`, `DELETE /api/listas/{id}`. Toast próprio simples.

### `/admin/backup`
- `GET /api/admin/backup` (download `.db` via fetch + blob).
- `POST /api/admin/restore` (upload FormData, substitui banco com `.bak`).
- Confirmação com `ConfirmDialog`.

### `/admin/drive`
- `GET/POST /api/admin/drive-config` (driveUrl, email, senha com toggle, observações).

---

## Componentes

| Componente | Uso | Descrição |
|---|---|---|
| `ConfirmDialog.vue` | admin (exclusões/reset/restore) | Modal de confirmação. Props: `title`, `message` (v-html), `confirmText`, `cancelText`. Emite `confirm`/`cancel`. Clique no overlay = cancel. |
| `Toast.vue` | várias páginas | Toast fixo inferior direito. Props: `message`, `type` (`ok|erro|info`). Sem timer — o pai controla exibição. |
| `LinksInput.vue` | form de canto | Gerencia links do canto (v-model `LinkForm[]`). Máximo **1** link Video/Audio com `exibirVisualizacao`. |
| `MediaEmbed.vue` | `/canto/[id]` | Embed responsivo por plataforma (ver tabela abaixo). Prop: `url`. |
| `SalvarLista.vue` | `/imprimir` | Salvar/atualizar/copiar lista (logado). Sincroniza query string. |
| `TagsInput.vue` | — (sem uso atual) | Input de tags com autocomplete (estático ou `fetchUrl`). |
| `CantoCard.vue` | — (sem uso atual) | Card de canto com expandir e links. |

### MediaEmbed — plataformas suportadas
| Fonte | Detecção | Embed |
|---|---|---|
| YouTube | `youtube.com` / `youtu.be` | `https://www.youtube.com/embed/{videoId}` |
| Google Drive | `drive.google.com` | `https://drive.google.com/file/d/{id}/preview` |
| Instagram | `instagram.com` | `{origin+path}/embed/` (sem query) |
| Facebook | `facebook.com` / `fb.watch` | plugin `video.php?href={url}` |
| SoundCloud | `soundcloud.com` | widget oficial |
| Spotify | `spotify.com` | `open.spotify.com/embed/...` |
| Outros | — | Fallback com link externo |

---

## Padrões de navegação e feedback
- Navegação interna via `NuxtLink`/`navigateTo` (evita abrir abas).
- Destruição de dados: `ConfirmDialog`. Feedback: `Toast`.
- `useAuth()` é o único ponto de autenticação no cliente.

## Notas / inconsistências conhecidas
- `pages/admin/cantos/[id].vue` define a rota "novo" como `/admin/cantos/novo` e o
  link do dashboard aponta para `/admin/cantos/novo` (o parâmetro `[id]` captura a string `novo`).
- `CantoCard` e `TagsInput` estão sem uso atual (componentes legados).
- O admin de listas e a página de impressão usam toasts próprios (não o componente `Toast`).
