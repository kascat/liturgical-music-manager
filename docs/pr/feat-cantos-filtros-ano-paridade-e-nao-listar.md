<!--
  Template de Pull Request do Canto Sacro.
  Preencha as seções abaixo. Remova comentários que não se aplicam.
-->

## Descrição

Implementa o filtro de cantos por **paridade do ano civil (Par/Ímpar)** no vínculo
canto × dia, ao lado do filtro já existente por **ano litúrgico (A/B/C)**. As duas
dimensões são independentes e aplicadas em **AND**: vazio ou todos os valores marcados =
aparece em todos; caso contrário, o vínculo só aparece quando contém o ano/paridade da data.

Também separa o marcador **Pendente** da visibilidade pública:

- `Canto.rascunho` (Pendente) passa a ser apenas um marcador interno e **não** oculta mais
  cantos em nenhuma listagem.
- Novo campo `Canto.naoListar` (default `false`): quando marcado, oculta o canto de todas
  as listagens públicas (busca geral e tela do dia), mantendo o acesso direto `/canto/:id`.

Outras mudanças incluídas:

- Tags da tela do dia mostram a restrição de ano/paridade
  (`... - Ano: Par`, `... - Ano: A, C`, `... - Ano: A, C · Paridade: Par`).
- Checkbox de seleção movido para a direita na lista de cantos do dia.
- Botão **Ouvir** (só quando há áudio/vídeo) na tela do dia, reutilizando
  `CantoMidiaModal`; a `/lista` também passou a usar o rótulo **Ouvir**.
- `Sugestão` não oculta mais o campo de cifra.
- Edição de links no `LinksInput` (mesmo formulário de adicionar, pré-preenchido).
- Autocomplete de artistas com busca no backend, sem acentos e com debounce.
- Clonagem de canto (botão ao lado de Salvar, com confirmação): copia todos os dados e
  vínculos e adiciona o sufixo `" (Cópia)"`.
- `Canto.tempos` fica **deprecado** (usar `genericoTempos`); a seção “Tags informativas”
  foi removida e “Momentos da missa” foi movido para o card **Uso litúrgico**.
- **Home:** novo card **Acesso rápido** abaixo do hero, com carrossel horizontal das
  **duas semanas** seguintes (do domingo da semana atual ao sábado da semana seguinte —
  14 dias), quadradinhos menores no formato `QUA` / `18/NOV` e cor litúrgica do dia
  principal (fallback para a cor do tempo). O botão **Liturgia e cantos de hoje** passou a
  mostrar a data curta (`QUI 19/NOV`) e veio antes de **Ver calendário litúrgico**.
- Atualização de `docs/` e `AGENTS.md` com as regras e o funcionamento.

Migration: `20261120000702_canto_nao_listar_e_paridades`
(`Canto.naoListar` + `CantoDia.paridades`).

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [ ] `refactor` — refatoração sem mudança de comportamento
- [ ] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- **Schema/migration:** `prisma/schema.prisma`,
  `prisma/migrations/20261120000702_canto_nao_listar_e_paridades/`
- **Backend:** `server/utils/canto-dias.ts`, `server/api/dia/cantos.get.ts`,
  `server/api/cantos/index.ts`, `server/api/cantos/[id].ts`,
  `server/api/cantos/artistas.get.ts`, `server/api/admin/cantos/index.ts`,
  `server/api/admin/cantos/[id].ts`, `server/api/admin/cantos/[id]/clonar.post.ts`,
  `server/api/calendario/proximos.get.ts`
- **Frontend:** `pages/admin/cantos/[id].vue`, `pages/dia/[data].vue`,
  `pages/cantos/index.vue`, `pages/index.vue`, `components/LinksInput.vue`,
  `components/ListaCantoCard.vue`, `components/ListaSidebar.vue`,
  `components/ArtistaAutocomplete.vue`, `components/AcessoRapidoDias.vue`
- **Utilitários:** `utils/liturgia.ts`, `utils/date.ts`
- **Docs:** `docs/banco-de-dados.md`, `docs/api/{README,publicas,admin}.md`,
  `docs/frontend.md`, `docs/estado-atual.md`, `AGENTS.md`,
  `docs/plans/concluidos/cantos-filtros-ano-paridade-e-nao-listar.md`,
  `docs/plans/concluidos/home-acesso-rapido-dias.md`

## Como testar

1. Aplicar a migration (`npm run db:migrate` ou subir o container) e regenerar o Prisma
   Client (`npx prisma generate`).
2. No admin, editar um canto vinculado a um dia específico e marcar combinações de
   **Anos** e **Paridade**. Salvar e abrir a tela do dia correspondente:
   - o canto deve aparecer apenas quando o ano litúrgico e a paridade da data passarem;
   - a tag deve exibir a restrição (`- Ano: ...`).
3. Marcar **Não listar** em um canto e conferir:
   - ele some da busca pública e da tela do dia;
   - o acesso direto `/canto/{id}` continua funcionando.
4. Marcar **Pendente** em um canto e conferir que ele continua aparecendo nas listagens.
5. Em um canto **Sugestão**, confirmar que o campo de cifra permanece visível e editável.
6. Editar um link pelo botão de lápis, testar o autocomplete de artistas e clonar um canto
   (confirmar o popup e verificar a cópia com sufixo `" (Cópia)"`).
7. Em um canto com áudio/vídeo, confirmar o botão **Ouvir** na tela do dia e na `/lista`.
8. Na home, conferir o card **Acesso rápido** (14 dias, começando no domingo da semana
   atual, cores litúrgicas e navegação para `/dia/<data>`) e o rótulo
   **Liturgia e cantos de hoje - QUI 19/NOV** antes de **Ver calendário litúrgico**.
9. Rodar `npm run test:regras-cantos`, `npm run test:liturgical` e `npm run build`
   (via Docker, se o Node local for < 20.12).

## Checklist

- [x] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

Nenhuma.
