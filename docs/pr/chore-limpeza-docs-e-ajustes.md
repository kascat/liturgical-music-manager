# chore: limpeza de docs/código morto e ajustes de mídia, Docker e APIs

## Descrição

Ajustes de mídia/Docker/APIs e uma limpeza geral do projeto e da documentação, removendo
resíduos que não fazem mais parte do sistema atual.

**Mídia (`components/MediaEmbed.vue`)**
- Instagram e Facebook passam a usar os **embeds oficiais** (`blockquote.instagram-media` +
  `embed.js`; `fb-video` via SDK `connect.facebook.net`), que **adaptam a altura** e não
  cortam mais vídeos verticais. Scripts carregados sob demanda (só quando há link FB/IG) e
  `max-width: 100%` no mobile.
- Removido `console.error` de debug no download da tela do canto.

**Docker**
- `docker-compose.yml`: healthcheck de `wget` → `curl -fsS` (a imagem tem `curl`, não `wget`).
- `docker-compose.dev.yml`: `apk add` (Alpine) → `apt-get install` (imagem Debian).

**APIs (otimização)**
- `GET /api/dia/cantos`: `dias[]` agora traz só `id, nome, imagemUrl, ordemDestaque, diaSemana`
  (campos usados apenas no servidor foram removidos do payload).
- `GET /api/destaques/proximos`: removidos `ordemDestaque`/`tempo` e o `include` da relação
  `semana` (não usados pela home).
- Removida a rota **sem uso** `server/api/calendario/index.ts`.

**Limpeza de código**
- Removidos componentes sem uso: `components/TagsInput.vue` e `components/CantoCard.vue`.
- Removido `prisma/regras_datas_liturgicas_brasil.txt` (redundante com
  `docs/calendario-liturgico-brasil.md`).

**Documentação**
- Docs legados (`chatgpt.md`, `claude.md`) movidos para `docs/legacy/` (consultar só se necessário).
- Planos concluídos movidos para `docs/plans/concluidos/`, com convenção documentada
  (ao concluir, marcar ✅ e mover).
- Novo `docs/estado-atual.md` (histórico recente/mutável); `AGENTS.md` enxugado para manter
  apenas informações **gerais e estáveis** (removido estado/branch atual).
- `README.md` raiz atualizado (removida árvore duplicada e roadmap obsoleto; comandos `docker compose`).
- Corrigida a nota de que `vuedraggable` era legado (está em uso na `/lista`).

## Tipo de mudança

- [ ] `feat` — nova funcionalidade
- [x] `fix` — correção de bug (embeds verticais, healthcheck Docker)
- [x] `refactor` — refatoração sem mudança de comportamento (payloads das APIs)
- [x] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [x] `chore` — build, dependências, configuração, limpeza

## Áreas afetadas

- `components/MediaEmbed.vue`; `components/TagsInput.vue`, `components/CantoCard.vue` (removidos)
- `server/api/dia/cantos.get.ts`, `server/api/destaques/proximos.get.ts`,
  `server/api/calendario/index.ts` (removido)
- `docker-compose.yml`, `docker-compose.dev.yml`
- `AGENTS.md`, `README.md`, `docs/**` (novo `estado-atual.md`, `legacy/`, `plans/concluidos/`)

## Como testar

1. Abrir um canto com link de **vídeo vertical do Facebook/Instagram** e conferir que o
   vídeo aparece inteiro (sem corte).
2. Subir o ambiente (`bash devops/start-dev.sh` ou `npm run dev`) e validar a home e a tela
   do dia (destaques e grupos de cantos continuam corretos após o enxugamento das APIs).
3. `docker compose config` (validação dos arquivos) e conferir o healthcheck no
   `docker-compose.yml`.

## Checklist

- [x] Validei localmente (SFCs via `@vue/compiler-sfc`; `docker compose config`)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

—
