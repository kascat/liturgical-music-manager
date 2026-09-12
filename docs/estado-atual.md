# Estado atual e histórico recente

Registro **mutável** do que foi entregue recentemente e do que está em andamento. Atualize
ao finalizar tarefas relevantes. Para o funcionamento em si, ver `docs/frontend.md`,
`docs/arquitetura.md`, `docs/api/` e `docs/plans/`.

## Entregue recentemente

- **Frontend visual/estrutural (Fases 0–7)**: cabeçalhos com botões ghost + tooltip;
  `/lista` com header full width e menu de edição à direita; `/canto/[id]` em 2 colunas
  (`CantoLinks` slim agrupado por tipo); calendário extraído em `CalendarioMensal`
  (`size`/`dataInicial`); nova tela `/calendario` com lista de dias; `/dia/[data]` com coluna
  lateral (Cantos selecionados + calendário compacto + "Liturgia do dia"); nova home
  (hero + "Próximos dias" em colunas + coluna lateral); menu público com itens expansivos e
  "Entrar"; nova busca pública `/cantos`.
  Ver `docs/plans/concluidos/implementacao-frontend-visual.md`.
- **Calendário**: `GET /api/calendario/mes` retorna `{ tempo, nome, ordemDestaque, isDestaque }`
  em **consulta única** (sem N+1); tooltip com o nome do dia no `CalendarioMensal`.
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

- Revisar/validar todos os dias litúrgicos (fontes oficiais) **antes** de testar o calendário.
- Transpose por canto na URL; modo partitura (embed); tamanho da fonte; cores por prioridade.
- Acervo de partituras (Google Drive); página Contato/Sobre + `SiteInfo`.
