<!--
  Template de Pull Request do Canto Sacro.
  Preencha as seções abaixo. Remova comentários que não se aplicam.
-->

## Descrição

Implementa a **liturgia por dia** (conteúdo, Comuns e vínculos com os cantos) e conclui a
**revisão dos lotes 33º Domingo do TC e Cristo Rei**, preparando a base para a revisão
completa dos 205 cantos na próxima sessão.

### Estrutura de liturgia

- Nova modelagem: `DiaConteudo` (itens por dia/Comum, com ciclo A/B/C, ferial I/II,
  slot, tipo, variante, tradução e proveniência) e `CantoConteudo` (vínculo canto ↔ item
  litúrgico). `DiasLiturgicos` ganhou `categorias` e `nomeLiturgicoCurto`.
- **7 Comuns sintéticos** (Nossa Senhora, mártires, pastores, doutores, virgens, santos e
  santas, geral do Tempo Comum), com hierarquia e fallback.
- Motor/resolver: próprio do dia > Comum > herança féria→domingo; `ORDEM_SLOT`, `(Nome)`
  substituído no Comum, fallback do dia principal e filtros por ciclo/ferial/variante/opção.
- API `GET /api/dia/conteudo`; `/api/dia/cantos` passou a incluir os vínculos de conteúdo e
  as regras de Glória/Creio.
- UI `/dia/[data]`: bloco “Liturgia do dia” colapsável, badges A/B/C vs Par/Ímpar **só
  quando cabíveis**, alternador **Latim/Vernáculo** por item e **seletores de celebração /
  Comum** quando há mais de uma opção.
- Importador/validador v3 (`--dry`/`--apply`, `--only`, `--prune`, Comuns, `categorias`,
  mídia paralela em `data/liturgia/midia`) e teste de fumaça do conteúdo.
- **Amostra validada:** **17 dias + 7 Comuns = 272 itens** (`DiaConteudo`) e **124**
  vínculos `CantoConteudo`; inclui a semana 33, 3 santos, Cristo Rei, Vigília Pascal,
  Natal Noite/Dia, 15º Domingo/féria e a Apresentação de Nossa Senhora.

### Revisão dos cantos (33º + Cristo Rei)

- **205 cantos únicos** (99 do 33º + 118 de Cristo Rei, com sobreposição):
  - 33º: **58 próprios** (54 completos + 4 sem vídeo), **41 genéricos do TC**, 29 vínculos
    de semana e 58 de conteúdo.
  - Cristo Rei: **80 próprios** (73 completos + 7 sem vídeo), **26 genéricos do TC**,
    66 de conteúdo e **10 incertos** com `naoListar=true`.
- Regra aplicada: **próprio** = dia/semana/conteúdo e listado; **genérico conhecido** =
  sem dia/semana, `genericoTempos=["tempo_comum"]` e listado; **incerto** = sem vínculo,
  `naoListar`+`rascunho`+`sugestao` e motivo em `observacoes`.
- **`#227`** (Salmo 127, Reginaldo Veloso): cifra/letra extraída da descrição do vídeo.
- **`#360`** (“Ó Senhor nosso Deus — Salmo 8”): letra completa extraída da descrição.
- **`#318`** (“O Senhor vai falar-nos de paz”): mantido em `tc-s34-dom` +
  `tempo-comum-34` e listado; `#210` artistas e `#130` momento corrigidos.
- Skill/comando de importação inteligente e regra de **ler a descrição de todos os cantos
  com vídeo** na revisão de um lote.
- Handoff e inventário para a próxima sessão:
  `docs/plans/cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md` e
  `dados/inventario-33-cristo-rei.csv` (205 linhas).
  Pendências: **10 incertos**, **11 sem vídeo**, **186 com vídeo e cifra vazia**.

### Documentação e dados

- Inclui a documentação/dataset de liturgia em `docs/liturgia/`: regras, conteúdo canônico
  em JSON, anotações de curadoria, conferência CNBB/Pocket Terço, referências de código e
  o staging multifonte. **A maior parte do diff é documentação/dados**, não código de
  runtime; nada disso é compilado.
- Atualiza `AGENTS.md`, `docs/estado-atual.md`, `docs/banco-de-dados.md`,
  `docs/frontend.md`, `docs/api/`, planos, skills e comandos.
- **Não inclui** o banco (`data/liturgy.db`), `data/liturgia/conteudo` ou
  `data/liturgia/midia` — são locais e gitignored. O conteúdo completo **não** foi
  importado em massa; a amostra serve para validar a estrutura.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [ ] `refactor` — refatoração sem mudança de comportamento
- [x] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- **Schema/migration:** `prisma/schema.prisma`,
  `prisma/migrations/20261124170000_add_liturgia_conteudo_comuns/`
- **Backend:** `server/utils/liturgia-motor.ts`, `server/utils/liturgia-resolver.ts`,
  `server/api/dia/conteudo.get.ts`, `server/api/dia/cantos.get.ts`
- **Frontend:** `pages/dia/[data].vue`
- **Scripts:** `scripts/lib/liturgia-conteudo.ts`, `scripts/validar-conteudo-liturgia.ts`,
  `scripts/importar-conteudo-liturgia.ts`, `scripts/test-liturgia-conteudo.ts`
- **Configuração:** `package.json` (scripts `liturgia:validar`, `liturgia:importar`,
  `test:liturgia-conteudo`)
- **Skills/comandos:** `.opencode/skills/importacao-inteligente-liturgia-cantos/`,
  `.opencode/skills/extrair-liturgia-pt/`, `.opencode/commands/` (`importar-liturgia-cantos`,
  `continuar-liturgia`, `faltantes`, `iniciar-importacao-liturgia`, `liturgia`)
- **Docs/dados:** `docs/liturgia/**` (conteúdo, curadoria, referências),
  `docs/plans/liturgia-comuns-e-vinculos.md`, `docs/plans/liturgia-conteudo-local.md`,
  `docs/plans/cadastro-automatico-cantos/**`, `docs/estado-atual.md`, `AGENTS.md`,
  `docs/banco-de-dados.md`, `docs/frontend.md`, `docs/api/`, `docs/plans/roadmap.md`

## Como testar

1. Aplicar a migration (`npm run db:migrate`) e regenerar o Prisma Client
   (`npx prisma generate`), ou subir o container de dev.
2. Validar o conteúdo local: `npm run liturgia:validar -- --dir=data/liturgia/conteudo`
   (ou `--dir=docs/liturgia/conteudo` se estiver usando o canônico tracked). O `--apply` é
   opcional e **não** deve ser usado em massa sem revisão.
3. Importar a amostra em `--apply` no banco local e abrir `/dia/2026-11-15` (33º) e
   `/dia/2026-11-22` (Cristo Rei):
   - bloco “Liturgia do dia” com leituras/salmos/antífonas/orações;
   - seletores de celebração/Comum quando houver mais de uma opção;
   - badges A/B/C vs Par/Ímpar somente quando a dimensão existir;
   - alternador Latim/Vernáculo onde houver `textoLatim`;
   - `#318` (“O Senhor vai falar-nos de paz”) no 34º Domingo/semana, não em Cristo Rei;
   - cantos próprios/genéricos listados e incertos ocultos.
4. Conferir as APIs:
   - `GET /api/dia/conteudo?data=2026-11-15&dia=tc-s33-dom`
   - `GET /api/dia/cantos?data=2026-11-15` e `?data=2026-11-22`
   - Sem banco de cantos, a resposta de cantos é vazia; restaurar o backup local
     (`data/liturgy.db.bak-pre-revisao-genericos-20261124-175154`) ou rodar os scripts de
     importação dos lotes para reproduzir os 150/173 cantos.
5. Rodar os testes (via Docker se o Node local for < 20.12):
   - `npm run test:liturgia-conteudo`
   - `npm run test:liturgical`
   - `npm run test:regras-cantos`
   - `npm run build`
6. Revisar o handoff e o inventário da próxima sessão:
   - `docs/plans/cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md`
   - `docs/plans/cadastro-automatico-cantos/dados/inventario-33-cristo-rei.csv`

## Checklist

- [x] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)
- [x] O banco/conteúdo/mídia local (`data/`) ficou fora do diff (gitignored)

## Issues relacionadas

Nenhuma.
