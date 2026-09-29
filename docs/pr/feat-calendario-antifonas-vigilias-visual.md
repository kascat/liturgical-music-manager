<!--
  Template de Pull Request do Canto Sacro.
-->

## Descrição

Entrega que reúne **novas regras litúrgicas** (Advento por data fixa, antífonas e missas
próprias de Vigília/Noite), **revisão das prioridades** conforme a tabela oficial da CNBB e
o **visual do calendário** (cores, bolinhas, layout), incluindo a tela do dia e o admin de
dias litúrgicos.

**Regras novas / motor**
- **Advento — dias fixos 17–24/12 (`adv-d17..adv-d24`)**: a partir de 17/12 o Missal organiza
  as missas por **dia do mês** (não por semana/dia da semana). São férias privilegiadas e é
  onde ficam as **Antífonas do Ó**. Isso resolve o vínculo de antífonas/cantos por data fixa
  (o dia do mês cai em dias da semana diferentes a cada ano). O dia 24 tem a **Féria do
  Advento** + a **Missa da Noite do Natal**.
- **Formulários de Missa (Vigília/Noite/Dia)**: cada formulário vira um `DiasLiturgicos`
  próprio com sufixo no nome. **Vigílias de data fixa** ficam no **mesmo dia** da solenidade
  e **transferem juntas** (convenção de slug `-vigilia`); **vigílias móveis** (Pentecostes,
  Epifania) ficam na **véspera** com `ordemDestaque` baixo (não viram título). A **Páscoa
  não é duplicada** — o Sábado Santo já é a única missa (`quar-s6-sab`).
- **Antífonas**: regras de variação documentadas (A/B/C só em domingos/solenidades; férias
  estáticas; Advento em duas partes; par/ímpar não afeta antífonas).
- **Prioridades** revisadas com a **Tabela dos Dias Litúrgicos (Normas Universais n.59-61)**:
  **Festas do Senhor = 65** (n.5, acima dos Domingos do TC/Natal = 60); **Memória
  facultativa = 8** (abaixo da féria, para a féria ser o título/1º item); exceção de sistema
  para a **Vigília (5)**. Desvios documentados.

**Visual / UI**
- `GET /api/calendario/mes` passa a devolver **a lista de dias** de cada data
  (`{ nome, cor, grau, ordemDestaque }`) + `tempo`/`isDomingo` (consulta única, sem N+1).
- `CalendarioMensal`: **fundo = cor do tempo**; **número = cor do dia** (sem cor própria:
  dourado no domingo, senão cor do tempo); **sublinhado** em `ordemDestaque >= 45`; a cor
  `branco` vira **branco de exibição com borda** na bolinha e sombra no número; tooltip com
  os nomes.
- `/calendario`: lista lateral com **bolinha de cor** + **grau** ao lado + até 3 dias por data
  (`+N`); nomes **copiáveis** (link, não botão); **negrito só em `>= 45`**; **domingo em
  negrito** na data; **divisor sutil**; **calendário menor e sticky**, lista mais larga.
- `/dia/[data]`: **bolinha de cor** e **grau** no título principal e nos subtítulos.
- `/admin/dias`: expõe **`slug`/`tipo`/`regra`**; slug **gerado do nome** (editável) e erro
  amigável (**409**) em slug duplicado — corrige a criação com `slug` nulo.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [x] `fix` — correção de bug
- [ ] `refactor` — refatoração sem mudança de comportamento
- [x] `docs` — documentação
- [x] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- **Motor/dados**: `server/utils/liturgical-calendar.ts`,
  `scripts/gerar-dados-dias-liturgicos.ts`, `docs/liturgia/dias-liturgicos.csv`,
  `prisma/referencia-dias-liturgicos.ts`, `constants/liturgia.ts`.
- **API**: `server/api/calendario/mes.get.ts`, `server/api/admin/dias/index.ts`,
  `server/api/admin/dias/[id].ts`, `utils/slug.ts` (novo).
- **UI**: `components/CalendarioMensal.vue`, `pages/calendario.vue`,
  `pages/dia/[data].vue`, `pages/admin/dias/index.vue`, `assets/css/main.css`.
- **Docs**: `docs/calendario-liturgico-brasil.md` (§6 prioridades, §8 antífonas, §9 missas),
  `docs/calendario-liturgico.md`, `docs/api/publicas.md`, `docs/frontend.md`,
  `docs/estado-atual.md`, `docs/plans/**`.

## Como testar

1. `npm run test:liturgical` (231 verificações) e `npm run test:regras-cantos`.
2. Regenerar dataset e sincronizar: `npx tsx scripts/gerar-dados-dias-liturgicos.ts` e
   `npm run db:sync` (não-destrutivo). Em banco existente, **resetar os anos** em
   `/admin/calendario` para regenerar o `Calendario` com os novos dias.
3. `/calendario`: fundo por tempo, número na cor do dia (branco com borda), bolinha + grau,
   domingos em negrito, calendário sticky.
4. `/dia/2026-12-17` (féria do Advento), `/dia/2026-12-24` (Féria + Missa da Noite),
   `/dia/2026-08-16` (Assunção + Vigília no mesmo dia), `/dia/2028-08-06` (Transfiguração
   sobre o domingo), `/dia/2026-12-04` (féria antes da memória facultativa).
5. `/admin/dias`: criar/editar com slug automático e `tipo`; tentar slug duplicado (409).

## Checklist

- [x] Validei localmente (testes leves + páginas/rotas em dev sem erros)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

- Conclui os planos `docs/plans/concluidos/calendario-visual-e-form-dias.md` e
  `docs/plans/concluidos/calendario-cores-e-performance.md`.
- Avança `docs/plans/conteudo-liturgico-por-dia.md` (§§10–11 implementados; `DiaConteudo` /
  antífonas / leituras e o seletor de celebração seguem pendentes).
- Regras documentadas em `docs/calendario-liturgico-brasil.md` §§6, 8 e 9.
