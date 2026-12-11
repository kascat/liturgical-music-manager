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
| Docx | **docx** (lib) | Exportação Word na tela `/lista` |
| Drag & drop | **vuedraggable** | Ordenação dos cantos na `/lista` (`ListaSidebar`) |
| Docker | 1 container (`node:20-slim`) | Dev com hot-reload, prod com volume |

---

## 3. Regras de Ouro (NÃO VIOLAR)

Estas regras são o coração da arquitetura. Qualquer alteração que as quebre deve ser
repensada.

1. **Toda a lógica de cálculo do calendário litúrgico fica centralizada** em
   `server/utils/liturgical-calendar.ts` (motor único). **Nunca** duplique regra
   litúrgica em rotas/páginas. As rotas apenas consomem os métodos do motor
   (`obterQueryDiaLiturgico`, `gerarCalendarioAno`).
2. **Rotas da API são finas**: validação de entrada → chamada ao motor litúrgico →
   acesso ao banco → resposta. Sem regra de negócio litúrgica nelas.
3. **Datas sempre em UTC** no motor litúrgico (`Date.UTC`, hora 12:00) para evitar
   bugs de fuso. No frontend, o fuso é tratado com offset fixo UTC-3 (Brasil).
4. **Arrays (artistas, tempos, momentos, genericoTempos, `CantoDia.anos`,
   `CantoDia.paridades`, cantos de lista) são gravados como JSON-string** no SQLite
   (campos `TEXT`), não como relacionamentos.
   Use `JSON.parse`/`JSON.stringify` (com fallback tolerante) ao ler/gravar.
5. **Filtros no Prisma sobre JSON-string** usam `contains: '"valor"'` (token com aspas).
6. **Nomes de campos/rotas/valores de enum em inglês (slugs)**; **textos de UI em pt-BR**.
7. **Tempos litúrgicos usam slugs fixos**: `advento | natal | quaresma | semana_santa | pascal | tempo_comum`.
   Atenção: o motor (`liturgical-calendar.ts`) usa `tempo_comum` e `pascal`; a constante
   `constants/liturgia.ts` acrescenta `semana_santa`. Mantenha a coerência entre eles.
8. **Toda rota de escrita exige `requireAuth(event)`**. Atenção: algumas rotas de
   **leitura** em `server/api/admin/**` não estão autenticadas (ex.: `admin/dias` GET,
   `admin/calendario` GET, `admin/stats`). Idealmente devem ser
   protegidas; antes de alterar, confira cada rota.
9. **Backup do banco**: o admin pode baixar/restaurar o `.db` inteiro. Nada de estrutura
   que dependa de dados fora do SQLite (exceto `data/drive-config.json`).

---

## 4. Comandos

```bash
# Desenvolvimento (preferido via Docker)
bash devops/start-dev.sh                              # hot reload em http://localhost:3000
docker compose -f docker-compose.dev.yml up           # alternativa direta
npm run dev                                           # sem Docker

# Build/Preview
npm run build
npm run preview

# Prisma
npm run db:migrate        # prisma migrate deploy
npm run db:seed           # tsx prisma/seed.ts (estrutura + dias litúrgicos canônicos via referência)
npm run db:sync           # sincroniza dias com o dataset canônico (upsert por slug; cadastra faltantes + atualiza, NÃO deleta)
npm run db:normalizar     # reconciliação de banco legado (slug/CantoDia) + relatório
npm run db:normalizar-semanas  # normaliza semanas (constantes/slug) no BD (idempotente; roda no entrypoint)
npx tsx scripts/gerar-dados-dias-liturgicos.ts  # regenera docs/liturgia/dias-liturgicos.csv + prisma/referencia-dias-liturgicos.ts (dev, precisa de docs/)
npx tsx --tsconfig .nuxt/tsconfig.json scripts/validar-calendario.ts  # regenera e valida 2024–2030 (dev)
npm run db:inferir-grau   # infere DiasLiturgicos.grau pelo sufixo do nome (preenche só os nulos)
npm run db:generico-gloria-creio  # marca Glória/Creio como genéricos em todos os tempos (a regra filtra no dia)
npm run db:marcar-partituras  # marca partituras do Drive para exibição (exibirPartitura; idempotente)
npm run db:studio         # prisma studio

# Usuário admin
npm run create-user       # tsx scripts/create-user.ts

# Testes (rápidos, sem build/seed)
npm run test:liturgical   # motor do calendário litúrgico (funções puras)
npm run test:regras-cantos  # regra de Glória/Creio na lista do dia

# Importação inteligente de liturgia + cantos (skill/comando)
# /importar-liturgia-cantos  → .opencode/skills/importacao-inteligente-liturgia-cantos/SKILL.md

# Liturgia / conteúdo por dia (branch de liturgia)
npm run liturgia:validar -- --dir=data/liturgia/conteudo
npm run liturgia:importar -- --dir=data/liturgia/conteudo [--only=slug] [--apply]
npm run liturgia:auditar-semana -- --inicio=2026-11-22   # lista todos os dias litúrgicos da semana
npm run test:liturgia-conteudo

# Cadastro automatizado de cantos (Instagram + YouTube)
# Processo/runbook: docs/plans/cadastro-automatico-cantos/PROCESSO.md
npm run cantos:preparar -- --dir=<pasta>            # parser + casamento (sem banco)
npm run cantos:descricoes -- --dir=<pasta> [--limit=N] # autores/refs/links das descrições
npm run cantos:importar -- --dir=<pasta> [--apply]  # dry-run por padrão; rodar no container
npm run cantos:limpar-links [-- --apply]            # dedup de links (YouTube/Drive)
npm run cantos:auditar [-- --only-new=<id>]         # QA de cantos parecidos no BD
npm run cantos:migrar-notas [-- --apply]             # move notas técnicas de observacoes→nota (IA/Admin)
npm run cantos:gradual [-- --dias=slug1,...] [--apply] # melodias do gradualromano + salmos do PT como cantos

# Deploy/operacional (Docker)
bash devops/start-dev.sh
bash devops/start-prod.sh
bash devops/deploy.sh
bash devops/logs.sh
bash devops/stop.sh
```

> O projeto **não possui linter nem typecheck configurado**. Após alterações, valide
> manualmente com `npm run build` (compila TS + Nitro) ou rodando o dev server.
> Há testes leves (sem build/seed): `npm run test:liturgical` (motor do calendário) e
> `npm run test:regras-cantos` (regra de Glória/Creio na lista do dia).

---

## 5. Estrutura do Projeto

```
/
├── pages/                     # Rotas de UI (Nuxt file-based routing)
│   ├── index.vue              # Home (apresentação + próximos dias + coluna lateral)
│   ├── calendario.vue         # Calendário litúrgico (mensal)
│   ├── dia/[data].vue         # Cantos e dia litúrgico de uma data
│   ├── canto/[id].vue         # Detalhe do canto (cifra, player, links)
│   ├── cantos/index.vue       # Busca pública de cantos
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
│       ├── configuracoes/index.vue  # Abas Geral/Drive/Backup (flags + Drive + .db)
│       ├── backup/index.vue   # redireciona para /admin/configuracoes?tab=backup
│       └── drive/index.vue    # redireciona para /admin/configuracoes?tab=drive
├── components/                # Componentes Vue reutilizáveis
│   ├── BaseModal.vue          # Modal genérico (overlay + box + título + slot actions)
│   ├── ConfirmDialog.vue      # Modal de confirmação (sobre BaseModal)
│   ├── Toast.vue              # Notificação flutuante (orquestrada por useAppToast)
│   ├── LinksInput.vue         # Gerenciador de links do canto (v-model)
│   ├── RemoteSelect.vue       # Select com busca assíncrona (dias litúrgicos)
│   ├── Pagination.vue         # Paginação ‹/›
│   ├── TransposeControls.vue  # Controles de transposição de cifra (−/+/reset #/b)
│   ├── CalendarioMensal.vue   # Calendário mensal reutilizável (full/compact)
│   ├── ListaHeader.vue        # Cabeçalho da /lista (título + ações)
│   ├── ListaSidebar.vue       # Painel de edição da /lista (opções, busca, ordenação)
│   ├── ListaCantoCard.vue     # Card de um canto na /lista (cifra + editor)
│   ├── CantoLinks.vue         # Lista de links do canto (slim, agrupada por tipo)
│   ├── MediaEmbed.vue         # Player embed (YouTube/Drive/IG/FB/SoundCloud/Spotify)
│   ├── ImagemCruz.vue         # Cruz padrão (quando o dia não tem imagem)
│   └── SalvarLista.vue        # Ações da lista (salvar/atualizar/cópia)
├── composables/
│   ├── useAuth.ts             # Auth state global + login/logout/fetchUser
│   ├── useAppToast.ts         # Toast global (mostrarToast) — NÃO usar o nome useToast
│   └── useCifra.ts            # renderCifra, renderLetra, transposição de acordes
├── utils/
│   ├── json.ts                # parseJsonArray/parseJson (JSON-string tolerante)
│   ├── date.ts                # hojeLocal (UTC-3), formatarDataBR
│   ├── file.ts                # sanitizeFilename, baixarBlob
│   ├── cifra-html.ts          # normalizarCifraHtml/extrairCanonicoDoEditor (negrito na cifra)
│   └── liturgia.ts            # anoLiturgico (A/B/C), anoParImpar
├── types/
│   └── lista.ts               # CantoImpressao, LinkImpressao, OpcoesImpressao
├── constants/
│   ├── liturgia.ts            # TEMPOS, MOMENTOS, PRIORIDADES_LITURGICAS, GRAUS, CORES_LITURGICAS, SLUGS_MOVEIS, corEfetiva
│   └── links.ts               # LINK_TIPOS + linkTipoIcon
├── layouts/
│   ├── default.vue            # Topbar pública
│   └── admin.vue              # Sidebar + topbar admin (exige login)
├── server/
│   ├── api/                   # Rotas Nitro (file-based)
│   │   ├── auth/              # login, logout, me
│   │   ├── cantos/            # listagem, [id], artistas, download-audio, exportar-docx
│   │   ├── dia/cantos.get.ts  # Rota otimizada da tela do dia (agrupada por momento + regra Glória/Creio)
│   │   ├── calendario/mes.get.ts  # Dados do mês (cores/tooltip/lista de dias)
│   │   ├── destaques/proximos.get.ts
│   │   ├── listas/            # index, [id]
│   │   ├── admin/             # dias, cantos, calendario, destaques, backup, restore, stats, configuracoes, drive-config
│   │   └── health.get.ts
│   └── utils/
│       ├── auth.ts            # JWT/bcrypt/requireAuth
│       ├── prisma.ts          # Singleton do PrismaClient
│       ├── text.ts            # normalizarTexto (busca acento-insensível)
│       ├── cifra-html.ts      # sanitizarCifra (mantém apenas negrito <strong>)
│       ├── regras-cantos-dia.ts      # Regra de Glória/Creio na lista do dia
│       └── liturgical-calendar.ts    # MOTOR ÚNICO (cálculo + slugs móveis + gerador)
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts                # Semeia os dias litúrgicos a partir do dataset canônico
│   ├── referencia-dias-liturgicos.ts   # GERADO de docs/liturgia/dias-liturgicos.csv (fonte do db:sync)
│   ├── upsert-dias-referencia.ts       # Lógica de upsert (seed/sync)
│   └── migrations/
├── assets/
│   ├── css/main.css           # Design system (CSS custom properties + utilitários)
│   └── images/background.webp
├── public/icon.webp           # Logo/favicon
├── scripts/                   # create-user, sync-dias-liturgicos, gerar-dados-dias-liturgicos,
│                              # normalizar-dias-liturgicos, validar-calendario, inferir-grau-dias,
│                              # preparar/importar-cantos-instagram, extrair-descricoes-youtube,
│                              # limpar-links-duplicados, auditar-cantos-similares, test-*
├── .github/                   # Template de Pull Request
├── .opencode/skills/          # Skills do opencode (ex.: finalizar-entrega)
├── docs/                      # Documentação (fonte de verdade técnica)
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
- `Canto.cifra` pode conter **negrito do usuário** (`<strong>`) no formato canônico
  **"texto puro + `<strong>`"** — normalizado por `utils/cifra-html.ts`
  (`normalizarCifraHtml`/`extrairCanonicoDoEditor`) e sanitizado no servidor
  (`server/utils/cifra-html.ts` → `sanitizarCifra`, só negrito). Cantos sem HTML seguem
  idênticos (fast-path, sem migração).
- `renderCifra(cifra)` → HTML escapado com linhas de acordes em `<strong class="cifra-acordes">`
  e negrito do usuário preservado; a detecção de acordes ignora as tags (`stripNegritoHtml`).
- `renderLetra(cifra)` → remove linhas de acordes (exportação), preservando o negrito.
- `renderCifraTransposta(cifra, semitones, preferFlats?, alignSpaces?)` → transposição
  de −6 a +6 semitons preservando sufixos, baixo (slash), alinhamento de espaços e o
  negrito das linhas de letra.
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
- Modelos: `User`, `DiasLiturgicos`, `Canto`, `Link`, `CantoDia` (N:N), `Calendario`,
  `ListaCantos`, `Configuracao` (registro único: flag `exibirLiturgiaDia` + Drive). As
  **semanas litúrgicas são constantes** em `constants/liturgia.ts`
  (`SEMANAS`, com slug estável) — não há tabela de semanas; os vínculos são
  `DiasLiturgicos.semanaSlug` (string) e `Canto.semanas` (JSON-string de slugs), no padrão
  de `Canto.genericoTempos`.
- **Visibilidade dos cantos**: `Canto.naoListar` oculta o canto de **todas as listagens
  públicas** (busca e tela do dia), mantendo o acesso direto `/canto/:id`. `Canto.rascunho`
  (Pendente) é apenas marcador interno e **não** filtra listagens. `Canto.sugestao` (front
  **“Sem cifra (SC)”**) é o marcador de canto sem cifra — o nome do campo no banco continua
  `sugestao`. A busca pública **não** filtra por `sugestao`; exibe o badge “Sem cifra”. `Canto.tempos` está **deprecado** — usar `genericoTempos`.
- **Observações dos cantos**: `Canto.observacoes` é o texto exibido ao **usuário final**
  (informação auxiliar do canto). `Canto.nota` é a **nota interna (IA/Admin)**: importação,
  correções e pendências técnicas — **não** aparece nas telas públicas (só no
  cadastro/edição do admin). O importador automático grava notas técnicas em `nota`,
  nunca em `observacoes`.
- **Filtro por ano/paridade no dia**: `CantoDia.anos` (`A`/`B`/`C`) e
  `CantoDia.paridades` (`Par`/`Ímpar`). Vazio ou todos = passa; caso contrário, precisa
  conter o valor da data. As duas dimensões são aplicadas em **AND**. Helpers em
  `utils/liturgia.ts` (`anosPermitem`, `paridadesPermitem`, `formatarRestricaoAnos`).
- `Calendario` é a tabela de associação `data → diaLiturgico`, com `@@unique([data, diaLiturgicoId])`.
  É **gerada pelo algoritmo** (lazy: na primeira consulta de um ano, popula o ano inteiro).
- `DiasLiturgicos`: campos-chave `slug` (**único e estável** — código de resolução das
  datas móveis, ex.: `pascoa`, `tc-s25-qua`; nunca renomeie sem migrar vínculos),
  `tipo` (`fixo|movel|estrutural`), `regra` (documentação), `semanaSlug` (nullable — `null`
  = dia avulso), `diaSemana` (0-6), `tempo` (nullable; nulo nos santos), `dataFixa` (MM-DD),
  `ordemDestaque` (prioridade litúrgica), `grau`, `cor`, `imagemUrl`. O antigo
  `identificador` foi removido (o `slug` assumiu o papel).
- Migração: sempre criar migrations com `prisma migrate` (nunca editar o `.db` na mão).
  A normalização das semanas é idempotente: `npm run db:normalizar-semanas` (roda no
  entrypoint do container após o `migrate deploy`).

### 6.6 Contexto de desenvolvimento
- O **estado atual e o histórico recente** ficam em [`docs/estado-atual.md`](docs/estado-atual.md)
  (mutável). Consulte e mantenha esse arquivo ao finalizar tarefas.
- Regras de negócio, decisões e planos ficam nos docs (`docs/`, `docs/plans/`). Este
  `AGENTS.md` deve permanecer com **instruções gerais e estáveis** (organização, convenções,
  techs), evitando informações que mudam a cada tarefa.

---

## 7. Boas Práticas (recomendadas por padrões de projetos grandes)

### Git
- Commits pequenos, mensagens claras e descritivas (pt-BR ou en). Ex.: `feat: ...`, `fix: ...`.
- Sempre rodar `git status`/`git diff` antes de confirmar; commitar apenas o que é intencional.
- Não commitar `data/` (banco, backups, drive-config) — já no `.gitignore`.
- **Pull requests**: usar o template `.github/pull_request_template.md`. Ao "finalizar a
  entrega", a skill `finalizar-entrega` (`.opencode/skills/`) gera a descrição a partir do
  template e salva em `docs/pr/<nome-da-branch-sem-barra>.md`; se estiver na `main`, pergunta
  antes de criar a branch (`feat/`, `fix/`, `refactor/`, `docs/`, `style/`, `chore/`).
  **O usuário abre a PR manualmente** — a IA deve criar/empurrar a branch (`git push -u`) e
  gerar a descrição, mas **não** abrir a PR (nem via `gh`).

### Qualidade
- Sempre valide com `npm run build` após mudanças de lógica (compila server + client).
- Prefira `select` mínimo no Prisma; evite `include` de relação inteira em listagens.
- Trate `JSON.parse` com `try/catch` (dados legados podem estar malformados).

### Scripts (Docker/produção)
- Os scripts (`scripts/*.ts`, rodados por `npm run db:*`) executam **dentro da imagem de
  produção**, que copia apenas `prisma/`, `scripts/`, `utils/` e `constants/` (estágio
  `production` do `Dockerfile`).
- **Ao criar/alterar um script que importe de outra pasta**, adicione
  `COPY --from=base /app/<pasta> ./<pasta>` no estágio `production` e reconstrua a imagem
  (`bash devops/deploy.sh`). Sem isso o script funciona no dev, mas **falha em produção**.
- Comandos manuais pós-deploy (container `liturgical-music-app`): `docker exec -it
  liturgical-music-app npm run <script>`; migrations rodam sozinhas no deploy/entrypoint.

### Manutenção do motor litúrgico
- Mudanças de regra litúrgica: altere **somente** `server/utils/liturgical-calendar.ts`
  e o dataset canônico (o CSV — ver abaixo). Documente em `docs/calendario-liturgico.md`
  (implementação) e em `docs/calendario-liturgico-brasil.md` (regra/fonte de verdade —
  inclui **§8 antífonas** e **§9 missas próprias/Vigília/Noite**).
- **Formulários de Missa (Vigília/Noite/Aurora)**: dias duplicados usam **sufixo no nome**
  (a Missa do Dia mantém o nome original) e a convenção de `slug` **`-vigilia`** (o motor
  move o grupo na transferência); vigílias **móveis** ficam na **véspera** com prioridade 5.
  Ver `docs/calendario-liturgico-brasil.md` §9 e `docs/plans/conteudo-liturgico-por-dia.md` §11.
- **Coleta de conteúdo (Pocket Terço)**: a fonte **não** traz todos os formulários e a
  associação ao dia exige **verificação cruzada** (ex.: Natal — "Dia" é a féria, não a
  "Missa do Dia"). Ver `docs/liturgia/verificacao-cnbb-pocketterco.md` e o plano de
  conteúdo (`docs/plans/conteudo-liturgico-por-dia.md` §§12–13).
- **Extração do conteúdo do Pocket Terço (100% IA, direto do HTML)**: o canônico é **um JSON
  por dia litúrgico** em `docs/liturgia/conteudo/dias/<slug>.json`; o vocabulário de `slot`
  (tipos `canto`/`oracao`) e as regras estão em **`docs/liturgia/conteudo/INSTRUCOES.md`**.
  **Modo ATUAL (desde 2026-10-10): por FALTANTES (gap-fill por dia litúrgico)** — detecta o que
  falta (canônico/ciclo A/B/C/ferial I/II) e busca só isso na fonte, nas datas daquele dia em
  outros anos. Retome com o **comando `/faltantes`** (plano
  `docs/plans/conteudo-liturgico-faltantes.md`; `INSTRUCOES.md` §16). O **sweep cronológico
  dia-a-dia está PAUSADO** (QA): seu processo é `INSTRUCOES.md` §§6/10/15 + `PROGRESSO.md`, e
  seus atalhos (legado) são a skill `extrair-liturgia-pt` e `/continuar-liturgia` (`/liturgia`).
  **Não confundir:** cobertura/faltantes medem-se pelos **arquivos** `dias/*.json`; o DB
  (`DiasLiturgicos`+`Calendario`) serve só de **calendário** (datas/ciclo/ferial/dia-título);
  a fonte de texto é o HTML do PT. **Nunca** usar `DiaConteudo`/`dias-conteudo.csv` como fonte.
- **Fontes brutas locais de liturgia:** os PDFs do Lecionário pt-PT (64), a IGMR, o **Missal
  Romano (Brasil, 2023, pt-BR)** e os HTMLs do Pocket Terço ficam em
  `docs/liturgia/curadoria-multifonte/dados/fontes/` (subpastas `bruto/`, `texto/`, `html/`),
  **fisicamente no projeto e ignoradas pelo git**. A IA deve consultá-las **nesse caminho**;
  não usar nem mover a pasta externa `../curadoria-multifonte-...`. O **Missal Romano é a
  fonte de verdade** para tudo o que ele contém (antífonas de entrada/comunhão, coletas,
  sobre as oferendas, depois da comunhão, Comuns, rubricas e precedência) — **mas não contém
  as leituras bíblicas** (essas vêm do PT/Lecionário). Ver
  `docs/liturgia/curadoria-multifonte/fontes/missal-romano.md` e
  `docs/liturgia/curadoria-multifonte/dados/fontes/README.md`.
- **Antífonas do Tempo Comum** (entrada/ofertório/comunhão) são em regra **estáveis por
  semana/domingo nos ciclos A/B/C**; o que varia são leituras/salmo/aclimação/evangelho. Não
  limitar uma antífona do TC a um ano nem remover o vínculo de semana sem comparar os outros
  ciclos/anos (ex.: `#318`, 34ª semana). Ver a skill de importação inteligente.
- **Toda alteração de calendário/liturgia deve estar em conformidade** com o
  diretório de regras `docs/calendario-liturgico-brasil.md` (fonte de verdade das
  datas, precedência e transferências — CNBB).
- A lista canônica de dias fica em `docs/liturgia/dias-liturgicos.csv` (**fonte de verdade**:
  slug/tipo/nome/grau/cor/tempo/regra). `prisma/referencia-dias-liturgicos.ts` é **gerado
  do CSV** por `scripts/gerar-dados-dias-liturgicos.ts` e é a **fonte de dados** do
  `npm run db:sync`/seed (upsert **por slug**, cadastra faltantes e atualiza os existentes
  **sem deletar** — preserva vínculos de cantos). Ao adicionar/renomear um dia, edite o CSV,
  regenere o módulo e atualize a doc.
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
- `docs/estado-atual.md` — estado atual e histórico recente (mutável).
- `docs/arquitetura.md` — visão geral, estrutura, padrões.
- `docs/calendario-liturgico-brasil.md` — diretório e regras do Ano Litúrgico (CNBB) — **fonte de verdade** das datas/regras.
- `docs/calendario-liturgico.md` — motor litúrgico (implementação).
- `docs/banco-de-dados.md` — schema, migrations, seed.
- `docs/frontend.md` — páginas, componentes, composables, UI.
- `docs/operacoes.md` — Docker, devops, deploy.
- `docs/api/` — referência da API (pública + admin).
- `docs/plans/` — backlog ativo; `docs/plans/concluidos/` — planos já implementados (histórico).
- `docs/liturgia/conteudo/` — extração da liturgia do Pocket Terço por IA: meta (`INSTRUCOES.md`,
  `PROGRESSO.md`, `PENDENCIAS.md`, `CHAVES.md`, `_TEMPLATE.json`, `_progresso/`) e os canônicos
  em `dias/<slug>.json`. Modo atual por faltantes: `FALTANTES.md` + comando `/faltantes`
  (`docs/plans/conteudo-liturgico-faltantes.md`, `INSTRUCOES.md` §16). Sweep (pausado/QA):
  skill `extrair-liturgia-pt` + `/continuar-liturgia`.
- `docs/pr/` — descrições de Pull Request por branch.
- `docs/legacy/` — docs antigos (ChatGPT/Claude); consultar só se necessário.

Ao concluir um plano, marque-o como ✅ e mova para `docs/plans/concluidos/`. Mantenha
`docs/estado-atual.md` atualizado. Este `AGENTS.md` deve permanecer com informações
**gerais e estáveis**; só ajuste quando uma convenção/regra do projeto mudar.

---

## 9. Pitfalls Conhecidos

- **Fuso horário**: o servidor pode rodar em UTC; datas no motor usam UTC, mas a home
  aplica offset fixo UTC-3. Não misture `new Date()` local com `Date.UTC` sem critério.
- **`semana_santa`**: aparece em `constants/liturgia.ts` (UI) e no CSS, mas o motor
  trata Semana Santa como `quaresma` (semana 6). O `seed` cria os dias de Semana Santa
  sob a 6ª semana da Quaresma.
- **MediaEmbed (Instagram/Facebook)**: usam os **SDKs oficiais** carregados no cliente
  (`connect.facebook.net`, `instagram.com/embed.js`) para adaptar a altura (vídeos verticais);
  podem ser bloqueados por adblockers/CSP.
- **Build local exige Node ≥ 20.12**: em Node 20.11 o `@nuxt/cli` falha
  (`node:util` sem `styleText`). Prefira buildar via Docker (`node:20-slim`) ou atualize o Node.
- **`.nuxt`/`.output` não devem misturar modos**: alternar `npm run build` (produção) e
  `npm run dev` sem limpar pode deixar artefatos stale (erro
  `#internal/nuxt/paths is not defined`). Se ocorrer: `rm -rf .nuxt .output` e gere de novo.
  Nunca rode `node .nuxt/dist/server/server.mjs` diretamente (produção usa `.output/server/index.mjs`).
