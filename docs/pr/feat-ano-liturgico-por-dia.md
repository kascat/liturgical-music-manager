# PR: Ano litúrgico por dia + ajustes de cantos

## Descrição

Permite vincular **anos litúrgicos (A/B/C) por dia** no cadastro do canto e reúne ajustes
de UX/mídia e anotações de backlog.

Principais pontos:

- **Ano por vínculo canto×dia** (`CantoDia.anos`, JSON-string): no cadastro do canto, cada
  dia selecionado tem **checkboxes A/B/C** na mesma linha; **vazio = todos os anos**. A tela
  do dia filtra os cantos pelo **ano litúrgico da data** (`anoLiturgico`).
- O campo `Canto.anos` (não usado) foi **removido**. Vínculos existentes ficam `"[]"`
  (compatibilidade). Semanas (`CantoSemana`) permanecem como estão.
- **Ordem dos blocos no mobile** em `/canto/[id]`: letra/cifra antes de vídeo e links.
- **Partitura**: novos links do tipo Partitura já entram com **"Exibir" marcado**.
- Botão **"Áudios e vídeos"** na `/lista` não quebra mais linha (título grande).
- Ajuste de texto na tela `/admin/drive` ("administrador da conta"/"e-mail do projeto").
- Anotações de backlog: plano de **negrito simples na cifra** (HTML mínimo) e de
  **encurtador de links das listas**; atualização do plano de ano litúrgico × momento.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [ ] `refactor` — refatoração sem mudança de comportamento
- [x] `docs` — documentação
- [x] `style` — formatação/visual (sem lógica)
- [x] `chore` — build, dependências, configuração

## Áreas afetadas

- **Banco:** `prisma/schema.prisma` (remove `Canto.anos`, adiciona `CantoDia.anos`) e
  migration `20260917100410_anos_por_dia_remove_canto_anos`.
- **API:** `server/utils/canto-dias.ts` (novo), `server/api/admin/cantos/index.ts`,
  `server/api/admin/cantos/[id].ts`, `server/api/cantos/[id].ts`,
  `server/api/dia/cantos.get.ts`.
- **Páginas:** `pages/admin/cantos/[id].vue`, `pages/canto/[id].vue`,
  `pages/admin/drive/index.vue`.
- **Componentes:** `components/LinksInput.vue`, `components/ListaCantoCard.vue`.
- **Docs:** `AGENTS.md`, `docs/arquitetura.md`, `docs/banco-de-dados.md`,
  `docs/frontend.md`, `docs/api/README.md`, `docs/api/admin.md`, `docs/estado-atual.md`,
  `docs/plans/roadmap.md`, `docs/plans/ano-liturgico-e-cantos-por-momento.md`,
  `docs/plans/canto-visualizacao-layout-e-links.md`, `docs/plans/cifra-negrito-html.md`
  (novo), `docs/plans/encurtador-links-listas.md` (novo),
  `docs/planejamento-sistema-escalas/` (novo, projeto paralelo).

## Como testar

1. Aplicar a migration (`npm run db:migrate` / deploy) e regenerar o Prisma Client.
2. Em `/admin/cantos/[id]`, selecionar um dia e marcar **A/B/C**; salvar e reabrir.
3. Na tela do dia (`/dia/[data]`), conferir que o canto aparece só nos anos marcados
   (vazio = todos). Testar uma data em ano A e outra em ano B.
4. Em `/canto/[id]` no mobile, conferir a ordem: letra/cifra → vídeo → links → outras
   informações.
5. No cadastro, adicionar um link de Partitura e conferir que já vem com "Exibir" marcado.
6. Em `/lista`, com um título de canto longo, conferir que "Áudios e vídeos" não quebra.
7. `npm run build` sem erros.

## Checklist

- [x] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

<!-- Ex.: Closes #123 -->
