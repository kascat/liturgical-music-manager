# refactor: frontend visual/estrutural e melhorias de calendário e dia

## Descrição

Reestruturação visual/estrutural do frontend, melhorias no calendário e na tela do dia, nova
busca pública de cantos e a base de documentação/tooling de PR.

**Tela de lista (`/lista`)**
- Cabeçalho (título + ações) **full width** em ambos os modos; menu de edição movido para a
  **direita**, com scroll próprio. Só as duas colunas de baixo refluem conforme o modo.
- Aviso no topo da coluna de edição: alterações na letra/cifra **não são persistidas** ao
  salvar/compartilhar a lista.
- Título quebra em várias linhas quando longo (sem ellipsis).

**Tela do canto (`/canto/[id]`)**
- Layout em **2 colunas**: letra/cifra à esquerda; **vídeo** + **links** à direita.
- Novo componente `CantoLinks`: lista **slim** agrupada por tipo (Partitura, Áudio, …), com
  URL em elipsis e ícone de acesso.
- Largura da cifra em paridade com a `/lista` (sem corte/quebra de linha).

**Calendário**
- Extraído componente reutilizável `CalendarioMensal` (props `size`/`dataInicial`/`showLegend`;
  emite `selecionar` e `carregado`), usado em `/calendario` e na lateral de `/dia/[data]`.
- `GET /api/calendario/mes` agora retorna `{ tempo, nome, ordemDestaque, isDestaque }` em
  **consulta única** (elimina o N+1) e alimenta o **tooltip** com o nome do dia.
- Nova tela `/calendario` com **coluna à direita** listando todos os dias do mês (dinâmica,
  sem scroll independente; calendário centralizado no breakpoint). Subtítulo: "Toque em um
  dia para ver as sugestões de cantos."

**Tela do dia (`/dia/[data]`)**
- Coluna lateral (nesta ordem): **Liturgia do dia** (badges de tempo, **Ano A/B/C** e
  **Par/Ímpar**, + link do Pocket Terço), **Cantos selecionados** e **calendário compacto**.
- Seleção persistida em `localStorage` (`canto-sacro:cantos-selecionados`), com remover,
  reordenar e **Limpar lista**; limpa automaticamente ao clicar em "Gerar lista".
- Cruz padrão (`ImagemCruz`) quando o dia não tem imagem.
- `definePageMeta({ key })` para remontar ao trocar de dia (navegação pelo calendário compacto).

**Home e navegação pública**
- Novo hero com texto e CTAs: **Ver calendário litúrgico**, **Liturgia e cantos de hoje**
  (`/dia/<hoje>`) e **Procurar cantos específicos** (`/cantos`).
- "Próximos dias" em grid de 2 colunas (1 no mobile), imagens ~2× e cruz padrão.
- Coluna lateral ("Como gerar uma lista de cantos" + "Explore").
- Menu superior mais fino, com **Calendário** direto, menu expansivo **Cantos** e botão
  **Entrar**; responsivo (colapsável no mobile).

**Nova busca pública (`/cantos`)**
- Reusa `GET /api/cantos` (busca acento-insensível) com filtros de tempo/momento e paginação.

**Documentação e tooling**
- Plano de implementação do frontend (Fases 0–7) e planos de backlog: acervo via **Google
  Drive**, cores por prioridade/tooltip, transpose na URL, ano litúrgico × momento, etc.
- `docs/frontend.md`, `docs/api/publicas.md`, `AGENTS.md` e `docs/plans/roadmap.md` atualizados.
- Template de PR (`.github/pull_request_template.md`) e skill de finalização
  (`.opencode/skills/finalizar-entrega`).

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [x] `refactor` — refatoração sem mudança de comportamento
- [x] `docs` — documentação
- [x] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- Páginas: `pages/index.vue`, `pages/calendario.vue`, `pages/cantos/index.vue`,
  `pages/dia/[data].vue`, `pages/canto/[id].vue`, `pages/lista.vue`, `pages/admin/login.vue`
- Componentes: `CalendarioMensal.vue`, `CantoLinks.vue`, `ImagemCruz.vue`, `ListaSidebar.vue`
- Layouts: `layouts/default.vue`
- Backend: `server/api/calendario/mes.get.ts`
- Utils: `utils/liturgia.ts`
- Docs/tooling: `docs/**`, `AGENTS.md`, `.github/`, `.opencode/`

## Como testar

1. Navegar por `/`, `/calendario`, `/cantos`, `/dia/[data]`, `/canto/[id]` e `/lista`.
2. No `/calendario`: conferir tooltip com o nome do dia, lista de dias da coluna direita e
   navegação entre meses.
3. Na `/dia/[data]`: selecionar cantos, navegar para outro dia/canto e voltar — a seleção deve
   persistir; testar reordenar, remover e "Limpar lista"; "Gerar lista" deve abrir `/lista` e
   limpar a seleção.
4. Na `/lista`: alternar o modo edição (menu à direita) e conferir o aviso de edição.
5. No `/canto/[id]`: conferir o layout de 2 colunas, o vídeo e os links agrupados.
6. Validar responsividade (menu público, grids da home/calendário e colunas laterais).

## Checklist

- [ ] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [ ] A branch está atualizada com a base (`main`)

## Issues relacionadas

—
