# Arquitetura

## Visão Geral

O **Canto Sacro** é um sistema web full-stack em Nuxt 3 (Vue 3 + Nitro) para
liturgia católica brasileira. O servidor Nitro expõe a API REST e também renderiza
as páginas. Não há backend separado: **tudo roda no mesmo processo Node**.

Fluxo típico de uma requisição:

```
Página Vue (useFetch/$fetch)
   → Rota Nitro (sistema/server/api/**)
       → valida entrada
       → chama o motor litúrgico (sistema/server/utils/liturgical-calendar.ts) se preciso
       → consulta/escreve no Prisma (SQLite)
   → responde JSON
```

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Nuxt 3 (`nuxt ^3.12`), Nitro (server) |
| UI | Vue 3 (`<script setup lang="ts">`), @nuxt/ui, @nuxtjs/tailwindcss |
| CSS | CSS custom properties globais em `assets/css/main.css` + CSS scoped |
| ORM | Prisma 5 (provider `sqlite`) |
| Banco | SQLite em `../banco do projeto (não incluído)` (fora do git, volume Docker) |
| Auth | JWT (jose) em cookie httpOnly + bcryptjs (12 rounds) |
| Documentos | lib `docx` (exportação .docx) |
| Outros | `vuedraggable` (ordenação dos cantos na `/lista`) |

## Principais Decisões de Arquitetura

### 1. Motor litúrgico centralizado
Toda regra de cálculo do calendário vive em `sistema/server/utils/liturgical-calendar.ts`
(motor único). **Nunca** duplique regra litúrgica em rota ou página. As rotas apenas
chamam `obterQueryDiaLiturgico()` e `gerarCalendarioAno()` e fazem o lookup no banco.

O gerador `gerarCalendarioAno()` (persistência lazy da tabela `Calendario`) também
vive no motor único — foi centralizado (antes estava duplicado nas rotas).

### 2. Rotas finas
Cada rota segue o ciclo: validação de entrada (`getQuery`/`readBody` + regex) →
consulta ao motor litúrgico (quando aplicável) → acesso ao banco → resposta.
Erros com `createError({ statusCode, statusMessage })` em pt-BR.

### 3. Calendário lazy
A tabela `Calendario` (associação `data → diaLiturgico`) **não** é populada no seed.
Na primeira consulta de um ano (`/api/dia/cantos`, `/api/calendario/mes`), se não existir
nenhum registro daquele ano, o gerador popula o ano inteiro. Para regenerar após mudança no
algoritmo, use `/api/admin/calendario/reset` (botão reset em `/admin/calendario`).

### 4. Persistência de arrays como JSON-string
Arrays de domínio (artistas, tempos, momentos, genericoTempos) e a lista
de cantos de uma `ListaCantos` são gravados como **texto JSON** em colunas `TEXT`.
Consequências:
- Leitura: `JSON.parse` com `try/catch` (fallback `[]`).
- Filtro Prisma por valor contido: `contains: '"valor"'` (aspas incluídas).
- Escrita: `JSON.stringify(body.arr || [])`.

### 5. Datas
- Motor litúrgico: `Date.UTC(ano, mes, dia, 12)` para evitar bugs de fuso.
- API: datas em string `YYYY-MM-DD`.
- Frontend: offset fixo UTC-3 para "hoje" na home (`sistema/pages/index.vue`).
- Formatação para exibição: `toLocaleDateString('pt-BR', ...)`.

### 6. Autenticação
- Cookie `auth_token` (httpOnly, 7 dias, `sameSite: lax`, `secure` em prod).
- `sistema/server/utils/auth.ts`: `hashPassword`, `verifyPassword`, `createToken`,
  `setAuthCookie`, `getAuthUser`, `requireAuth(event)`.
- Toda rota de escrita em `sistema/server/api/admin/**` chama `requireAuth(event)`.
- Rotas públicas são somente leitura. `POST /api/listas` e `PUT/DELETE /api/listas/[id]`
  exigem login mas ficam fora de `admin/**`.
- O cliente centraliza tudo em `composables/useAuth.ts` (state global `auth_user`).

## Estrutura de Pastas

Ver o mapa do snapshot em [`sistema/README.md`](README.md). Pontos-chave:

- `sistema/pages/` → rotas de UI (file-based routing). `admin/` usa `layout: 'admin'`.
- `components/` → componentes reutilizáveis (`ConfirmDialog`, `BaseModal`, `Toast`,
  `MediaEmbed`, `LinksInput`, `RemoteSelect`, `Pagination`, `TransposeControls`,
  `CalendarioMensal`, `ListaHeader`, `ListaSidebar`, `ListaCantoCard`, `CantoLinks`,
  `ImagemCruz`, `SalvarLista`).
- `composables/` → `useAuth`, `useAppToast` (toast global), `useCifra`.
- `utils/` → `json.ts` (parse tolerante), `date.ts` (UTC-3), `file.ts` (sanitizar nome/download),
  `liturgia.ts` (ano litúrgico A/B/C e par/ímpar).
- `types/` → `lista.ts` (`CantoImpressao`, `LinkImpressao`, `OpcoesImpressao`).
- `sistema/constants/` → `liturgia.ts` (slugs de tempo, momentos, prioridades, graus, cores litúrgicas,
  slugs móveis), `links.ts` (tipos + ícones de link).
- `layouts/` → `default.vue` (pública) e `admin.vue` (exige login).
- `sistema/server/api/` → rotas Nitro. `admin/` protegido (escrita; algumas leituras não — ver `sistema/api-docs/README.md`).
- `sistema/server/utils/` → `prisma.ts`, `auth.ts`, `text.ts` (normalização de busca), `regras-cantos-dia.ts`
  (regra de Glória/Creio), motores litúrgicos.
- `sistema/prisma/` → schema, seed, migrations.
- `assets/css/main.css` → design system.

## Padrões de Código

### Backend (Nitro)
- Um `defineEventHandler` default por arquivo.
- `getQuery(event)` para query; `readBody(event)` para body; `getRouterParam(event, 'id')` para params.
- Métodos no mesmo arquivo via `event.method` (ex.: `admin/calendario/index.ts` faz GET + POST).
- Nomes de arquivos em inglês; mensagens de erro/status em pt-BR.

### Frontend (Vue 3)
- `<script setup lang="ts">`.
- Leitura no setup: `useFetch`/`useAsyncData` (top-level await).
- Ações e dados sob demanda: `$fetch` (POST/PUT/DELETE; `onMounted`/watchers).
- CSS scoped; design tokens via variáveis globais. Classes de UI comuns são globais no
  `main.css` (`.page-header`, `.data-table`, `.modal-*`, `.btn-icon`, badges etc.).
- Ícones: componente global `<Icon>` (`@nuxt/icon`, coleção `mdi`).
- Componentes de feedback reutilizáveis: `ConfirmDialog` e `Toast` (orquestrado por `useAppToast`).

### Prisma
- Singleton em `sistema/server/utils/prisma.ts`.
- Listagens com `select` mínimo (perf); `include` apenas quando o payload pede relação.
- Relação N:N usada: `CantoDia` (com `onDelete: Cascade`). As semanas viraram
  **constantes** (`sistema/constants/liturgia.ts`) e o vínculo canto×semana ficou no campo JSON
  `Canto.semanas` (a antiga tabela `CantoSemana` e a `SemanasLiturgicas` foram removidas).

## Tópicos Transversais

### Cifras
`composables/useCifra.ts` centraliza renderização e transposição. Linhas que contêm
somente acordes são destacadas com `<strong class="cifra-acordes">`. A transposição
preserva sufixos, inversões (slash), alinhamento de espaços e o **negrito do usuário**.
`Canto.cifra` aceita `<strong>` (formato canônico "texto puro + `<strong>`"), normalizado
por `utils/cifra-html.ts` e sanitizado no servidor. Ver `regras/14-frontend.md`.

### Exportação .docx
`sistema/server/api/cantos/exportar-docx.post.ts` monta o documento com a lib `docx`,
fonte Courier New, preservando negrito e quebras de linha do editor contenteditable
da tela de impressão.

### Backup do banco
`GET /api/admin/backup` baixa o `.db`; `POST /api/admin/restore` substitui o banco
(com `.bak` automático). Tudo fora do git (diretório `dados/`).
