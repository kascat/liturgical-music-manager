# feat: regra automática de Glória/Creio na lista do dia + grau/cor do dia

## Descrição

Implementa a **regra litúrgica automática** de exibição do **Glória** e do **Creio** na lista
de cantos do dia (`/dia/[data]`) e adiciona dois metadados ao dia litúrgico: **grau** e **cor
litúrgica**.

Antes, o Glória/Creio eram controlados só manualmente pelo `genericoTempos` do canto — o que
fazia o Glória aparecer em **qualquer** dia de um tempo (inclusive férias/memórias). Agora o
`genericoTempos` é apenas o *gate de candidatura*: o canto entra na consulta do dia pelo tempo,
mas a **regra do dia decide** se o momento aparece.

Regra (GIRM):
- **Glória** (§53): domingos **fora** do Advento/Quaresma, **festas** e **solenidades**.
- **Creio** (§67): **domingos** (qualquer tempo) e **solenidades**.
- **Exceções** (dias com Glória sem grau de Festa/Solenidade): Oitava da Páscoa,
  Quinta-feira Santa (Ceia), Sábado Santo (Vigília Pascal) e Oitava do Natal (29–31/12).
- Cantos **vinculados ao dia** (`CantoDia`) são exceção e sempre entram.
- Se a data tiver mais de um dia litúrgico, basta **um** permitir o momento.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [ ] `refactor` — refatoração sem mudança de comportamento
- [x] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- **Regra/motor**: `server/utils/regras-cantos-dia.ts` (novo), `server/api/dia/cantos.get.ts`.
- **Banco**: `prisma/schema.prisma` (`DiasLiturgicos.grau`, `DiasLiturgicos.cor`),
  `prisma/migrations/20260918003747_add_grau_cor_dias/`,
  `prisma/upsert-dias-referencia.ts` (persiste `grau`).
- **Scripts**: `scripts/inferir-grau-dias.ts` (`db:inferir-grau`),
  `scripts/marcar-generico-gloria-creio.ts` (`db:generico-gloria-creio`),
  `scripts/test-regras-cantos-dia.ts` (`test:regras-cantos`).
- **Admin/UI**: `pages/admin/dias/index.vue` (selects de grau/cor + ajuda),
  `server/api/admin/dias/index.ts`, `server/api/admin/dias/[id].ts`.
- **Cor litúrgica**: `server/api/calendario/mes.get.ts`, `components/CalendarioMensal.vue`,
  `pages/dia/[data].vue`, `constants/liturgia.ts`, `assets/css/main.css`.
- **Docs**: `AGENTS.md`, `docs/banco-de-dados.md`, `docs/api/publicas.md`,
  `docs/api/admin.md`, `docs/frontend.md`, `docs/arquitetura.md`,
  `docs/calendario-liturgico-brasil.md`, `docs/calendario-liturgico.md`,
  `docs/operacoes.md`, `docs/estado-atual.md`, `docs/plans/roadmap.md`,
  `docs/plans/calendario-cores-e-performance.md` e o plano concluído
  `docs/plans/concluidos/regra-gloria-creio-na-lista-do-dia.md`.

## Como testar

1. Testes leves (sem build): `npm run test:regras-cantos` (18 casos) e
   `npm run test:liturgical` (224 verificações).
2. Build: `npm run build`.
3. Aplicar em banco existente (após deploy), nesta ordem:
   ```bash
   prisma migrate deploy          # adiciona grau/cor
   npm run db:sync                # grau da referência canônica
   npm run db:inferir-grau        # grau dos demais (sufixo do nome)
   npm run db:generico-gloria-creio  # Glória/Creio candidatos em todos os tempos
   ```
   Os dias sem grau podem ser revisados em `/admin/dias`.
4. Conferir `/dia/[data]` em datas representativas:
   - Domingo do Tempo Comum → Glória + Creio.
   - Terça do Tempo Comum / memória → sem Glória/Creio.
   - Domingo do Advento/Quaresma → só Creio.
   - Festa no Advento (Guadalupe, 12/12) → Glória.
   - Solenidade na Quaresma (São José, 19/03) → Glória + Creio.
   - Sexta-feira Santa → nenhum; Sábado Santo (Vigília) → Glória.
   - Oitava da Páscoa e Oitava do Natal (29–31/12) → Glória.
5. Admin `/admin/dias`: definir `grau`/`cor` e ver a cor refletida no calendário e na tela
   do dia (fallback para a cor do tempo quando vazia).

## Checklist

- [x] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

<!-- Ex.: Closes #123 -->
