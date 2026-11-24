# Plano: Limpeza pós-extração do conteúdo litúrgico

**Status:** ⬜ **bloqueado** — só executar **após** a extração do Pocket Terço terminar **e** ser
**validada**, e **somente com a confirmação explícita do dono**.
**Relacionado:** [`../liturgia/conteudo/INSTRUCOES.md`](../liturgia/conteudo/INSTRUCOES.md),
[`../liturgia/conteudo/PROGRESSO.md`](../liturgia/conteudo/PROGRESSO.md),
[`conteudo-liturgico-por-dia.md`](conteudo-liturgico-por-dia.md),
[`conteudo-liturgico-handoff.md`](conteudo-liturgico-handoff.md).

> **Por que este plano existe:** durante a extração 100% IA acumulamos scripts, JSONs e
> datasets **intermediários** (histórico do extrator antigo, amostras da API v3, relatórios,
> cópias de validação). Eles foram úteis no processo, mas **não** devem ficar no projeto final
> — podem confundir (IA ou humano) com informação **errada/ambígua/superada**. Ao final,
> deixar **apenas a versão canônica** e migrar as regras/nuances importantes para os docs
> permanentes.

---

## 1. Pré-requisitos (todos)

- [ ] Extração concluída (`PROGRESSO.proxima_data` anterior a `2021-01-01`).
- [ ] Validador determinístico rodado e sem pendências (ver §11 do INSTRUCOES).
- [ ] Conteúdo importado para o BD e conferido na tela (`/dia/[data]`).
- [ ] Comparação com a 2ª API (2023–2027) feita — faltantes cobertos/decididos.
- [ ] **Confirmação explícita do dono** para iniciar a limpeza.

## 2. Inventário — remover / avaliar / preservar

> Fazer `git status`, `git log` e um grep de referências antes de remover cada item. **Backup
> do `.db`** (`data/liturgy.db`) e commit da versão final **antes** de apagar.

### 2.1 Scripts (`scripts/`) — histórico do processo antigo

| Arquivo | Ação provável | Observação |
|---|---|---|
| `coletar-liturgia-api.ts` | remover | coleta a API v3, que **não** é mais fonte |
| `normalizar-conteudo.ts` | remover | normalizador da API v3 (histórico) |
| `extrair-pocketterco.ts` | remover | extrator automático com **erros** (Creio colado, Vigília incompleta…) |
| `normalizar-pocketterco.ts` | remover | normalizador automático (histórico) |
| `sync-dia-conteudo.ts` | **avaliar/reavaliar** | será **substituído** por um sync que lê o canônico por dia e grava `slot` |
| `coletar-pocketterco.ts` | **avaliar** | pode ser **mantido** para coletar dias **novos** do PT no futuro |
| `liturgia-info.ts` | **preservar** | apoio à extração; útil para conferência |
| `gerar-dados-dias-liturgicos.ts`, `validar-calendario.ts`, etc. | preservar | não são deste processo |

- Atualizar `package.json`: remover scripts npm órfãos (`liturgia:coletar`,
  `liturgia:normalizar`, `db:sync-conteudo` ou reapontar) e ajustar o que sobrar.
- Verificar `Dockerfile` (estágios que copiam `scripts/`, `utils/`, `constants/`) e o
  `docker-compose.dev.yml` (comando de boot).

### 2.2 Dados (`data/` — fora do git, mas confundem a IA)

| Caminho | Ação provável |
|---|---|
| `data/liturgia/conteudo/pocketterco-html/` | **avaliar**: é a fonte bruta. Manter só se quiser reprocessar/coletar novos dias; senão arquivar/remover |
| `data/liturgia/conteudo/pocketterco-json/` | **remover** (extração antiga, com erros) |
| `data/liturgia/conteudo/api/` | **remover** (amostra da API v3) |
| `data/liturgia/conteudo/pt/` (`relatorio.md`) | remover após migrar o que importa |
| `data/liturgia/conteudo/textos.json`, `relatorio.md` | remover após gerar o canônico final |
| `data/liturgy.db.bak-*` | remover backups antigos (manter 1 recente) |

> `data/` é **gitignored** — remover ali não altera o repo, mas evita que a IA (que lê o
> disco) se confunda. Ao remover, deixar claro no(s) doc(s) qual é a **fonte única**.

### 2.3 Documentação (`docs/`) — intermediária/interina

| Arquivo | Ação provável |
|---|---|
| `docs/liturgia/dias-conteudo.csv` + `dias-conteudo-textos.json` | avaliar à luz do formato final (per-day JSON × CSV); manter **um** canônico |
| `docs/liturgia/conteudo-faltantes.csv` | migrar pendencias e remover |
| `docs/liturgia/mapeamento-conteudo.json` | remover (override do normalizador antigo) |
| `docs/liturgia/verificacao-cnbb-pocketterco.md` | **preservar** (referência CNBB) ou anexar em `calendario-liturgico-brasil.md` |
| `docs/liturgia/regras gerais de seleção da liturgia diaria` | **migrar** o essencial p/ `calendario-liturgico-brasil.md` §lecionários e remover |
| `docs/plans/conteudo-liturgico-por-dia.md` + `conteudo-liturgico-handoff.md` | mover p/ `docs/plans/concluidos/` |
| `docs/liturgia/conteudo/INSTRUCOES.md` | manter enquanto for o processo; ao concluir, enxugar ou mover p/ `docs/liturgia/` |
| `docs/liturgia/conteudo/dias/<slug>.json` | **preservar** (canônico) ou gerar o formato final e arquivar |
| `docs/liturgia/conteudo/PROGRESSO.md`, `_TEMPLATE.json` | remover após concluir (ou mover p/ histórico) |

### 2.4 O que **preservar** de qualquer forma

- As **regras litúrgicas** e armadilhas (ver §3) — migrar para os docs permanentes.
- O **formato canônico final** e o **mecanismo de import** (script + `package.json` + docs).
- A doc de API (`docs/api/*`) e `docs/banco-de-dados.md` atualizados com `DiaConteudo`/`slot`.
- `AGENTS.md`, `docs/README.md`, `docs/estado-atual.md` coerentes com o estado final.

## 3. Nuances/regras a migrar para docs permanentes (antes de apagar)

1. **Armadilhas da extração** (evitar repetir os erros): Creio colado no Evangelho; aclamação
   colada na leitura; **referências múltiplas** na antífona gradual; **Vigília Pascal** com 7
   leituras/salmos/cânticos/orações (slots `primeira_leitura`…, `canto_i`, `oracao_i`,
   `epistola`); ruído de UI ("Apoiadores", "Graças a Deus", diálogos).
2. **Dimensões**: dominical **A/B/C** (`anoLiturgico`); ferial **I/II** só p/ 1ª leitura +
   salmo das férias do **Tempo Comum** (`anoParImpar`); tempos fortes e Natal/Páscoa são fixos.
3. **Associação**: féria×memória (própria substitui; antífonas/orações do santo; merge por
   `slot`); **regra da extensão** (férias repetem antífonas do domingo); formulários
   (Vigília/Noite/Aurora/Dia) têm `slug` próprio; **Comum** dos santos (fase 2).
4. **Vigília Pascal = `quar-s6-sab`** (única missa do Sábado Santo) — decisão de manter o
   slug; conteúdo com slots especiais.
5. **Modelo**: `DiaConteudo.slot` (identificador semântico) + tipos `canto`/`oracao`; merge
   em runtime por `slot` (fallback `tipo|ordem`).
6. **Cobertura da fonte**: PT cobre **2021-01-01 → data da coleta**; o que faltar será
   completado pela 2ª API (2023–2027).
7. Qualquer **erro litúrgico** percebido no processo: registrar aqui (ou em
   `PROGRESSO.Log de atenção`) e garantir que a **regra correta** vá para
   `docs/calendario-liturgico-brasil.md` (fonte de verdade) antes de apagar o histórico.

## 4. Procedimento (quando autorizado)

1. **Backup**: copiar `data/liturgy.db` (e a pasta canônica) para um local seguro.
2. **Commit** do estado final (canônico + import + docs atualizados).
3. **Grep de referências** a cada arquivo/script antes de remover (nada pode ficar quebrado).
4. Remover/arquivar conforme §2; ajustar `package.json`, `Dockerfile`, `docker-compose*`,
   `AGENTS.md`, `docs/README.md`, `docs/estado-atual.md`.
5. Atualizar `docs/banco-de-dados.md` e `docs/api/*` com o modelo final (`slot`, `canto`,
   `oracao`) e o processo de import.
6. Mover planos concluídos p/ `docs/plans/concluidos/` e marcar ✅.
7. Rodar `npm run build` + `npm run test:liturgical` + `npm run test:regras-cantos`.
8. Abrir a PR (`finalizar-entrega`) descrevendo a limpeza.

## 5. Resultado esperado

- Uma **única** fonte canônica do conteúdo litúrgico (sem duplicatas/artefatos ambíguos).
- Processo de import reproduzível e documentado.
- Regras/nuances preservadas nos docs permanentes.
- Nenhum script/dado morto capaz de induzir a erro no futuro.
