# AGENTS.md — Guia de Desenvolvimento para IA

Este arquivo é o ponto de entrada para qualquer IA (ou desenvolvedor) que for trabalhar
neste repositório. Leia-o **antes** de editar qualquer código. Ele descreve o projeto,
suas regras de ouro, convenções e o estado atual do desenvolvimento.

---

## 1. Visão Geral do Projeto

**Canto Sacro (Liturgical Music Manager)** é um sistema web full-stack para a liturgia
católica no Brasil. Ele permite:

- Consultar o **calendário litúrgico** automaticamente calculado (todos os anos).
- Visualizar o **dia litúrgico** de qualquer data (tempo, semana, celebração).
- Organizar e consultar **cantos litúrgicos** associados a dias, semanas e tempos.
- Gerar **listas de cantos** para impressão/exportação (docx) com transposição de cifras.
- Gerenciar tudo via painel **admin** autenticado.

É um projeto pessoal, **pt-BR**, com UI mobile-first e estética "litúrgica" (cores oficiais
dos tempos litúrgicos). Todo o conteúdo e código são em português do Brasil.

---

## 2. Stack

| Camada | Tecnologia | Observações |
|---|---|---|
| Frontend + Backend | **Nuxt 3** (Vue 3 + Nitro) | Full-stack, server-side + API |
| UI | **@nuxt/ui** + **@nuxtjs/tailwindcss** | `ui: { global: true }` |
| Linguagem | **TypeScript** | `typescript: { strict: false }` no nuxt.config |
| ORM | **Prisma 5** | Provider **SQLite** |
| Banco | **SQLite** | Arquivo `data/liturgy.db` (volume Docker) |
| Auth | **JWT (jose)** em cookie httpOnly + **bcryptjs** (12 rounds) | Cookie `auth_token`, 7 dias |
| Estilo | CSS custom properties em `assets/css/main.css` | Sem pré-processador; CSS scoped nos componentes + classes globais de UI centralizadas no main.css |
| Ícones | **@nuxt/icon** (Iconify) + coleção **mdi** | Componente global `<Icon name="mdi:...">`; declarado no nuxt.config (vem junto do @nuxt/ui) |
| Docx | **docx** (lib) | Exportação Word na tela de impressão |
| Drag & drop | **vuedraggable** | (legado — não usado nas páginas atuais) |
| Docker | 1 container (`node:20-slim`) | Dev com hot-reload, prod com volume |

---

## 3. Regras de Ouro (NÃO VIOLAR)

Estas regras são o coração da arquitetura. Qualquer alteração que as quebre deve ser
repensada.

1. **Toda a lógica de cálculo do calendário litúrgico fica centralizada** em
   `server/utils/liturgical-calendar.ts` (motor único). **Nunca** duplique regra
   litúrgica em rotas/páginas. As rotas apenas consomem os métodos do motor
   (`obterQueryDiaLiturgico`, `gerarCalendarioAno`).
   Após v2 estar concluído apenas um dos arquivos será mantido.
2. **Rotas da API são finas**: validação de entrada → chamada ao motor litúrgico →
   acesso ao banco → resposta. Sem regra de negócio litúrgica nelas.
3. **Datas sempre em UTC** no motor litúrgico (`Date.UTC`, hora 12:00) para evitar
   bugs de fuso. No frontend, o fuso é tratado com offset fixo UTC-3 (Brasil).
4. **Arrays (artistas, anos, tempos, momentos, genericoTempos, cantos de lista) são
   gravados como JSON-string** no SQLite (campos `TEXT`), não como relacionamentos.
   Use `JSON.parse`/`JSON.stringify` (com fallback tolerante) ao ler/gravar.
5. **Filtros no Prisma sobre JSON-string** usam `contains: '"valor"'` (token com aspas).
6. **Nomes de campos/rotas/valores de enum em inglês (slugs)**; **textos de UI em pt-BR**.
7. **Tempos litúrgicos usam slugs fixos**: `advento | natal | quaresma | semana_santa | pascal | tempo_comum`.
   Atenção: o motor (`liturgical-calendar.ts`) usa `tempo_comum` e `pascal`; a constante
   `constants/liturgia.ts` acrescenta `semana_santa`. Mantenha a coerência entre eles.
8. **Toda rota de escrita exige `requireAuth(event)`**. Atenção: algumas rotas de
   **leitura** em `server/api/admin/**` não estão autenticadas (ex.: `admin/dias` GET,
   `admin/semanas` GET, `admin/calendario` GET, `admin/stats`). Idealmente devem ser
   protegidas; antes de alterar, confira cada rota.
9. **Backup do banco**: o admin pode baixar/restaurar o `.db` inteiro. Nada de estrutura
   que dependa de dados fora do SQLite (exceto `data/drive-config.json`).

---

## 4. Comandos

```bash
# Desenvolvimento (preferido via Docker)
docker-compose -f docker-compose.dev.yml up           # hot reload em http://localhost:3000
npm run dev                                           # alternativo, sem Docker

# Build/Preview
npm run build
npm run preview

# Prisma
npm run db:migrate        # prisma migrate deploy
npm run db:seed           # tsx prisma/seed.ts (estrutura + dias litúrgicos canônicos via referência)
npm run db:sync           # sincroniza dias com a referência canônica (cadastra faltantes + atualiza nome/prioridade, NÃO deleta)
npm run db:studio         # prisma studio

# Usuário admin
npm run create-user       # tsx scripts/create-user.ts

# Testes (rápidos, sem build/seed)
npm run test:liturgical   # motor do calendário litúrgico (funções puras)

# Deploy/operacional (Docker)
bash devops/start-dev.sh
bash devops/start-prod.sh
bash devops/deploy.sh
bash devops/logs.sh
bash devops/stop.sh
```

> O projeto **não possui linter nem typecheck configurado**. Após alterações, valide
> manualmente com `npm run build` (compila TS + Nitro) ou rodando o dev server.
> Há um teste leve do motor litúrgico: `npm run test:liturgical` (sem build/seed).

---

## 5. Estrutura do Projeto

```
/
├── pages/                     # Rotas de UI (Nuxt file-based routing)
│   ├── index.vue              # Home — calendário visual + próximos destaques
│   ├── dia/[data].vue         # Cantos e dia litúrgico de uma data
│   ├── canto/[id].vue         # Detalhe do canto (cifra, player, links)
│   ├── lista.vue              # Tela de lista (visualização/edição/exportação)
│   ├── imprimir.vue           # Redirect legado → /lista
│   ├── listas/index.vue       # Listas públicas de cantos
│   └── admin/                 # Painel admin (layout admin.vue)
│       ├── login.vue          # layout: false (página isolada)
│       ├── index.vue          # Dashboard
│       ├── cantos/            # Lista + form (index, [id])
│       ├── dias/index.vue     # CRUD de dias litúrgicos
│       ├── calendario/        # Calendário anual (index)
│       ├── listas/index.vue   # Listas (admin)
│       ├── backup/index.vue   # Backup/restore do .db
│       └── drive/index.vue    # Config do Google Drive
├── components/                # Componentes Vue reutilizáveis
│   ├── ConfirmDialog.vue      # Modal de confirmação (construído sobre BaseModal)
│   ├── BaseModal.vue          # Modal genérico (overlay + box + título + slot actions)
│   ├── Toast.vue              # Notificação flutuante (orquestrada por useAppToast)
│   ├── LinksInput.vue         # Gerenciador de links do canto (v-model)
│   ├── RemoteSelect.vue       # Select com busca assíncrona (dias litúrgicos)
│   ├── Pagination.vue         # Paginação ‹/› (lista de cantos)
│   ├── TransposeControls.vue  # Controles de transposição de cifra (−/+/reset #/b)
│   ├── ListaHeader.vue        # Cabeçalho da tela /lista (título editável + ações)
│   ├── ListaSidebar.vue       # Painel de edição da /lista (opções, busca, ordenação)
│   ├── ListaCantoCard.vue     # Card de um canto na /lista (cifra + editor)
│   ├── TagsInput.vue          # Input de tags com autocomplete (não usado atualmente)
│   ├── MediaEmbed.vue         # Player embed (YouTube/Drive/SoundCloud/Spotify/IG/FB)
│   ├── SalvarLista.vue        # Ações da lista (salvar/atualizar/cópia) — integrado ao cabeçalho
│   └── CantoCard.vue          # Card de canto (não usado atualmente)
├── composables/
│   ├── useAuth.ts             # Auth state global + login/logout/fetchUser
│   ├── useAppToast.ts         # Toast global (mostrarToast) — NÃO usar o nome useToast (conflito com @nuxt/ui)
│   └── useCifra.ts            # renderCifra, renderLetra, transposição de acordes
├── utils/
│   ├── json.ts                # parseJsonArray/parseJson (JSON-string tolerante)
│   ├── date.ts                # hojeLocal (UTC-3), formatarDataBR
│   └── file.ts                # sanitizeFilename, baixarBlob (download no cliente)
├── types/
│   └── lista.ts               # CantoImpressao, LinkImpressao, OpcoesImpressao
├── constants/
│   ├── liturgia.ts            # TEMPOS, MOMENTOS, PRIORIDADES_LITURGICAS, IDENTIFICADORES_MOVEIS
│   └── links.ts               # LINK_TIPOS + linkTipoIcon (nome de ícone mdi por tipo)
├── layouts/
│   ├── default.vue            # Topbar pública
│   └── admin.vue              # Sidebar + topbar admin (exige login)
├── server/
│   ├── api/                   # Rotas Nitro (file-based)
│   │   ├── auth/              # login, logout, me
│   │   ├── cantos/            # listagem pública, [id], artistas, download-audio, exportar-docx
│   │   ├── dia/cantos.get.ts  # Rota otimizada da tela do dia (agrupada por momento)
│   │   ├── calendario/        # index (dia), mes.get (cores do calendário)
│   │   ├── destaques/         # proximos.get (home)
│   │   ├── listas/            # index, [id]
│   │   ├── admin/             # dias, semanas, cantos, calendario, destaques, backup, restore, stats, drive-config
│   │   └── health.get.ts
│   └── utils/
│       ├── auth.ts            # JWT/bcrypt/requireAuth
│       ├── prisma.ts          # Singleton do PrismaClient
│       ├── text.ts            # normalizarTexto (busca acento-insensível)
│       └── liturgical-calendar.ts    # MOTOR ÚNICO (cálculo + identificadores + gerador)
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts                # Semeia semanas + dias litúrgicos + solenidades fixas
│   └── migrations/
├── assets/
│   ├── css/main.css           # Design system (CSS custom properties + utilitários)
│   └── images/background.webp
├── public/icon.webp           # Logo/favicon
├── scripts/create-user.ts     # Cria usuário admin
├── data/                      # SQLite + drive-config.json (volume Docker, gitignored)
└── devops/                    # Scripts Docker/deploy
```

---

## 6. Padrões e Convenções

### 6.1 Frontend (Vue 3 + Nuxt)
- `<script setup lang="ts">` em tudo.
- Fetch de dados: `useFetch`/`useAsyncData` no setup para leitura; `$fetch` para ações
  (POST/PUT/DELETE) e para dados carregados sob demanda (`onMounted`/watchers).
- CSS **scoped** por componente; use as variáveis do design system em vez de cores hardcoded.
- Classes de UI comuns ficam **globais** no `main.css` (`.page-header`, `.btn-icon`,
  `.btn-ghost-*`, `.data-table`, `.modal-*`, badges, `.transpose-*` etc.) — não duplicar
  em CSS scoped de página.
- Botões de cabeçalho: ícone colorido + tooltip via
  `.btn.btn-ghost.btn-ghost-<cor>.icon-btn`; sem ícone, mantém o rótulo com o mesmo
  visual ghost (`.btn.btn-ghost.btn-ghost-<cor>`).
- Componentes de feedback: `ConfirmDialog` (ações destrutivas) e `useAppToast` + `<Toast>`
  (global). Ícones via `<Icon name="mdi:...">` (`@nuxt/icon`).
- Navegação interna sempre via `NuxtLink`/`navigateTo` (PWA-friendly, sem abrir abas).

### 6.2 Design System (`assets/css/main.css`)
Variáveis principais em `:root`:
- Fontes: `--font-display` (Crimson Pro), `--font-body` (Inter), `--font-mono` (Courier New).
- Cores litúrgicas por tempo: `--color-advento` (roxo), `--color-natal`/`--color-pascal`
  (cinza), `--color-quaresma` (roxo), `--color-semana-santa` (vermelho),
  `--color-tempo-comum` (verde), cada uma com `-soft`.
- Primária: `--color-primary` `#7c4d2f` (marrom) + `-soft`/`-dark`.
- Status semânticos: `--color-danger/success/warning/info` com variantes `-soft`/`-dark`
  (usadas em badges e estados).
- Classes utilitárias: `.btn` (+ `.btn-primary/.btn-secondary/.btn-danger/.btn-sm`),
  `.card`, `.form-input/.form-select/.form-textarea/.form-label/.form-group/.form-row`,
  `.tempo-badge`, `.tempo-<slug>` (cores), `.cifra`, `.cifra-acordes`, `.separador`.
- Classes globais de UI (estados/botões/tabelas/modais/tags/badges/transposição):
  ver lista completa em `docs/frontend.md`.
- Fundo do `body`: `background.webp` repetido com overlay branco semitransparente.

### 6.3 Cifras (`composables/useCifra.ts`)
- `renderCifra(cifra)` → HTML escapado com linhas de acordes em `<strong class="cifra-acordes">`.
- `renderLetra(cifra)` → remove linhas de acordes (exportação).
- `renderCifraTransposta(cifra, semitones, preferFlats?, alignSpaces?)` → transposição
  de −6 a +6 semitons preservando sufixos, baixo (slash) e alinhamento de espaços.
- Regex de acordes suportam: `C`, `C#`, `Bb`, `m`, `maj7`, `sus4`, `add9`, `dim`, `aug`,
  `°`, inversões `C/E`, tensões `7(b9)`, parênteses.
- Na exportação **sem cifras**: remova somente as linhas de acordes e os espaços/linhas
  criados por elas; preserve linhas vazias originais da música.

### 6.4 Backend (Nitro)
- Handler default exportado (`defineEventHandler`) por arquivo.
- `getQuery(event)` para GET, `readBody(event)` para body, `getRouterParam(event, 'id')`.
- Erros: `createError({ statusCode, statusMessage })` com mensagens em pt-BR.
- Rotas de **escrita** sob `server/api/admin/**` protegidas por `requireAuth(event)`.
  Algumas rotas de leitura admin não exigem auth (ver regra de ouro 8) — avalie
  protege-las ao trabalhar nelas.
- Prisma: sempre singleton via `server/utils/prisma.ts`. Use `select` mínimo nas consultas
  de listagem (perf). Relações usadas: `include`, `where: { diaLiturgico: { OR: [...] } }`.

### 6.5 Banco (Prisma/SQLite)
- Modelos: `User`, `SemanasLiturgicas`, `DiasLiturgicos`, `Canto`, `Link`,
  `CantoDia` (N:N), `CantoSemana` (N:N), `Calendario`, `ListaCantos`.
- `Calendario` é a tabela de associação `data → diaLiturgico`, com `@@unique([data, diaLiturgicoId])`.
  É **gerada pelo algoritmo** (lazy: na primeira consulta de um ano, popula o ano inteiro).
- `DiasLiturgicos`: campos-chave `semanaId` (nullable — `null` = dia avulso),
  `diaSemana` (0-6), `tempo` (nullable), `dataFixa` (MM-DD), `identificador` (slug de
  data móvel — ex.: `PASCOA`, `EPIFANIA`), `ordemDestaque` (prioridade litúrgica), `imagemUrl`.
- Migração: sempre criar migrations com `prisma migrate` (nunca editar o `.db` na mão).

### 6.6 Estado atual do desenvolvimento
- Branch atual: `gerar-calendario`.
- O motor do calendário foi **consolidado em um único arquivo**
  (`server/utils/liturgical-calendar.ts`); a v2 foi absorvida e removida. O seed
  (`prisma/seed.ts`) é idempotente e **atualiza identificadores** em bancos existentes.
- Alterações **não commitadas** na branch. Para aplicar em banco existente:
  `prisma migrate deploy` → `npm run db:seed` → reset dos anos em `/admin/calendario`.
- **Frontend refatorado** (fases concluídas, aguardando teste do usuário): classes de UI
  globais no `main.css`, composables/util/constants compartilhados (`useAppToast`,
  `parseJsonArray`, `hojeLocal`, `linkTipoIcon`), novos componentes (`BaseModal`,
  `RemoteSelect`, `Pagination`, `TransposeControls`), ícones `@nuxt/icon` (mdi) no lugar
  de emojis/caracteres, toasts unificados via `useAppToast`. Ajustes de comportamento:
  data fixa (DD/MM) na tela de dias, tela do Drive sem credenciais (só link+email),
  destaques da home só `ordemDestaque >= 40`. Detalhes em `docs/frontend.md`.
- **Tela `/lista` (antes `/imprimir`) redesenhada (Rodadas 1 e 2 concluídas)**: cabeçalho
  com título editável e ações ghost (`ListaHeader`), sidebar de edição colapsável
  (`ListaSidebar`, com drag & drop, busca flutuante e opções), card de canto (`ListaCantoCard`,
  editor por refs), ações da lista integradas (`SalvarLista`). `utils/file.ts`, helpers
  (`obterCanto`/`obterEditor`/`limparEstadoCanto`) e tipos em `types/lista.ts`. A rota
  `/imprimir` virou redirect 301 → `/lista`. Ver `docs/plans/roadmap.md`.
- **Plano de frontend visual/estrutural (Fases 0–7) implementado** (ver
  `docs/plans/implementacao-frontend-visual.md`): cabeçalhos com botões ghost + tooltip;
  `/lista` com header full width e sidebar à direita; `/canto/[id]` em 2 colunas
  (`CantoLinks` slim agrupado por tipo); calendário extraído em `CalendarioMensal`
  (props `size`/`dataInicial`) usado na home, `/calendario` e `/dia/[data]`; `/dia/[data]`
  com coluna lateral (minha lista + calendário compacto + bloco provisório Pocket Terço);
  nova home (hero + "Próximos dias" em colunas + coluna lateral); menu público fino com
  itens expansivos e "Entrar"; nova busca pública `/cantos`. Ajustes ainda pendentes
  (transpose na URL, cores por prioridade, tamanho da fonte) seguem nos planos.
- **Ajustes recentes de calendário/dia**: `GET /api/calendario/mes` retorna
  `{ tempo, nome, ordemDestaque, isDestaque }` em **consulta única** e alimenta a lista de
  dias em `/calendario`; `CalendarioMensal` mostra o **nome do dia em tooltip** e emite
  `carregado`; `/dia/[data]` ganhou badges de **Ano A/B/C** e **Par/Ímpar**
  (`utils/liturgia.ts`) no bloco "Liturgia do dia" e **cruz padrão** (`ImagemCruz`) quando
  não há imagem; menu público com **Calendário** direto e menu expansivo **Cantos**.
- **Seleção de cantos do dia** ("Cantos selecionados") persistida em `localStorage`
  (`canto-sacro:cantos-selecionados`), com botão **Limpar lista** e limpeza automática ao
  clicar em "Gerar lista". Home com CTAs de calendário, **liturgia de hoje** e
  **procurar cantos**.
- Busca de cantos (`GET /api/cantos`) agora é **acento-insensível** (`server/utils/text.ts`).
- Ideias futuras anotadas em `docs/plans/partitura-embed-e-cifra-canto.md` (modo partitura
  + largura da cifra na tela do canto; largura já corrigida) e
  `docs/plans/site-publico-e-acervo.md` (acervo, contato/sobre).
- Ver `docs/plans/calendario-v2.md` (histórico) e `docs/calendario-liturgico.md` (atual).

---

## 7. Boas Práticas (recomendadas por padrões de projetos grandes)

### Git
- Commits pequenos, mensagens claras e descritivas (pt-BR ou en). Ex.: `feat: ...`, `fix: ...`.
- Sempre rodar `git status`/`git diff` antes de confirmar; commitar apenas o que é intencional.
- Não commitar `data/` (banco, backups, drive-config) — já no `.gitignore`.

### Qualidade
- Sempre valide com `npm run build` após mudanças de lógica (compila server + client).
- Prefira `select` mínimo no Prisma; evite `include` de relação inteira em listagens.
- Trate `JSON.parse` com `try/catch` (dados legados podem estar malformados).

### Manutenção do motor litúrgico
- Mudanças de regra litúrgica: altere **somente** `server/utils/liturgical-calendar.ts`
  e o `prisma/seed.ts` (que cria os dias). Documente a mudança em `docs/calendario-liturgico.md`.
- **Toda alteração de calendário/liturgia deve estar em conformidade** com o
  diretório de regras `docs/calendario-liturgico-brasil.md` (fonte de verdade das
  datas, precedência e transferências — CNBB).
- A lista canônica de dias (nomes padrão "Nome, Grau") fica em
  `prisma/referencia-dias-liturgicos.ts` — **fonte de dados** do `npm run db:sync`
  (cadastra faltantes e atualiza nome/tempo/prioridade dos existentes, **sem
  deletar** — preserva vínculos de cantos). Ao adicionar/renomear um dia, atualize
  esse módulo e a doc.
- Teste vários anos (ex.: 2024–2030) ao alterar o algoritmo; datas móveis mudam por ano.
- O gerador de ano é **lazy**: depois de mudar o algoritmo, **resete o ano** no admin
  (`/admin/calendario` → reset) para que a tabela `Calendario` seja repopulada.

### Frontend
- Reaproveite `ConfirmDialog`/`BaseModal`/`useAppToast`+`<Toast>` em vez de reinventar
  modais/toasts.
- Ícones sempre via `<Icon name="mdi:...">` (`@nuxt/icon`); não use caracteres/emojis
  como ícones. Nomes por tipo de link vêm de `constants/links.ts`.
- `useAuth()` é o único ponto de autenticação no cliente (state global `auth_user`).
- Não use `alert()`/`console.log` de debug em código que vai para commit.

### Segurança
- `JWT_SECRET` forte em produção (nunca o default).
- Rotas de escrita sempre autenticadas.
- `drive-config.json` guarda credenciais; fica em `data/` (fora do git).

---

## 8. Documentação

A documentação técnica fica em `docs/` e é a fonte de verdade para contexto de IA:

- `docs/README.md` — índice.
- `docs/arquitetura.md` — visão geral, estrutura, padrões.
- `docs/calendario-liturgico-brasil.md` — diretório e regras do Ano Litúrgico (CNBB) — **fonte de verdade** das datas/regras.
- `docs/calendario-liturgico.md` — motor litúrgico (implementação).
- `docs/banco-de-dados.md` — schema, migrations, seed.
- `docs/frontend.md` — páginas, componentes, composables, UI.
- `docs/operacoes.md` — Docker, devops, deploy.
- `docs/api/` — referência completa da API (pública + admin).
- `docs/plans/` — planos e trabalho em andamento (calendario-v2, roadmap).

Mantenha os arquivos de `docs/` atualizados ao alterar o comportamento do sistema.
Ajuste o AGENTS.md se alguma mudança que está prevista de ser feita for concluída.

---

## 9. Pitfalls Conhecidos

- **Fuso horário**: o servidor pode rodar em UTC; datas no motor usam UTC, mas a home
  aplica offset fixo UTC-3. Não misture `new Date()` local com `Date.UTC` sem critério.
- **`semana_santa`**: aparece em `constants/liturgia.ts` (UI) e no CSS, mas o motor
  trata Semana Santa como `quaresma` (semana 6). O `seed` cria os dias de Semana Santa
  sob a 6ª semana da Quaresma.
- **Healthcheck** do docker-compose usa `wget`, mas o Dockerfile instala `curl`; e o
  `docker-compose.dev.yml` usa `apk` numa imagem Debian (não se aplica). Correções futuras.
- **Build local exige Node ≥ 20.12**: em Node 20.11 o `@nuxt/cli` falha
  (`node:util` sem `styleText`). Prefira buildar via Docker (`node:20-slim`) ou atualize o Node.
- **`.nuxt`/`.output` não devem misturar modos**: alternar `npm run build` (produção) e
  `npm run dev` sem limpar pode deixar artefatos stale (erro
  `#internal/nuxt/paths is not defined`). Se ocorrer: `rm -rf .nuxt .output` e gere de novo.
  Nunca rode `node .nuxt/dist/server/server.mjs` diretamente (produção usa `.output/server/index.mjs`).
