# 34ª semana — fontes locais, santos e dias paralelos (2026-11-24)

> **Status:** implementado e importado localmente; validação pt-BR/CNBB das leituras fica
> registrada como pendência. Fontes brutas agora estão **dentro do projeto** e ignoradas no git.
> Nada foi commitado nesta sessão.

## 1. Fontes movidas para dentro do projeto

Antes, os brutos estavam em `../curadoria-multifonte-main-untracked-20261124-151151`.
Foram movidos para:

| Origem | Destino interno | Qtde |
|---|---|---:|
| Pocket Terço HTML | `docs/liturgia/curadoria-multifonte/dados/fontes/pocketterco/html/` | 2.148 HTMLs (~106 MB) |
| Lecionários pt-PT | `.../liturgia-pt-leccionarios/bruto/` | 64 PDFs (~31 MB) |
| Texto extraído pt-PT | `.../liturgia-pt-leccionarios/texto/` | 3 amostras + README |
| IGMR (sinopse) | `.../igmr-sinopse/bruto/IGMR_Sinopse.pdf` | 1 PDF (112 pp.) |

- O `.gitignore` da staging (`docs/liturgia/curadoria-multifonte/.gitignore`) já cobre
  `dados/fontes/*/html|bruto|raw|texto`; os brutos **não aparecem no `git status`**.
- A pasta externa foi removida.
- Documentação: `dados/fontes/README.md`, `liturgia-pt-leccionarios/README.md`,
  `igmr-sinopse/README.md`, `fontes/liturgia-pt-leccionarios.md`, `fontes/igmr-sinopse.md`,
  `docs/liturgia/README.md`, `AGENTS.md` e o recorte
  `liturgia-pt-leccionarios/recortes-34-semana.md`.
- **Regra:** a IA consulta as fontes **nesse caminho**; não sai do projeto.

## 2. Dias litúrgicos da 34ª semana (2026)

| Data | Dias que caem | Principal | Conteúdo |
|---|---|---|---|
| 22/11 | Cristo Rei; 34º Domingo; Santa Cecília | Cristo Rei | CR 23; Cecília 13 |
| 23/11 | 34ª segunda; São Clemente; São Columbano | féria | féria 15; Clemente 4; Columbano 4 |
| 24/11 | 34ª terça; Santo André Dũng Lạc | **André** | André 12; féria 15 |
| 25/11 | 34ª quarta; Santa Catarina | féria | féria 15; Catarina 4 |
| 26–28/11 | 34ª quinta–sábado | féria | 15 por dia |

- **Cada dia tem seu `DiaConteudo`**. O **primeiro item** do seletor (“Liturgia do dia/Missa”) aplica a mistura explícita (antífonas/orações do principal + leituras da féria, quando memória obrigatória); os **demais itens** mostram só a liturgia própria do dia. **Não há mistura no modo próprio.**
- `2026-11-24` antes tinha **0 itens** no principal (André); agora tem o formulário próprio.
- O motor **não aplica fallback do dia principal** em nenhum modo `proprio`. A única mistura
  é a explícita do modo `dia` (antífonas/orações do principal + leituras da féria). Teste
  atualizado: Santa Cecília não mistura leituras do principal.

## 3. Conteúdo dos santos/memórias

| Santo | Antífonas/orações | Leituras/salmo/aclimação/evangelho | Categorias/Comum |
|---|---|---|---|
| Santa Cecília | próprias (Pocket Terço) | Lecionário `7_18` (Os 2; Sl 44; Mt 25) | `comum-martires`, `comum-virgens` |
| São Clemente I | **Comum** | Lecionário `7_16` (1Pd 5; Sl 88; Mc 1,17; Mt 16) | `comum-martires`, `comum-pastores` |
| São Columbano | **Comum** | `7_16` (Is 52; Sl 95) + `7_19` (Jo 8,12; Lc 9) | `comum-pastores`, `comum-santos-santas` |
| Santo André | próprias (Pocket Terço) | Lecionário `7_15` (Sb 3; Sl 125; Mt 5,10; Mt 10,17-22) | `comum-martires` |
| Santa Catarina | **Comum** | Lecionário `7_15` (Ap 21; Sl 123; Tg 1,12; Mt 10,28-33) | `comum-martires`, `comum-virgens` |

- **Regra dos Comuns:** antífonas/orações do Comum ficam no JSON do Comum, não são copiadas para
  o santo; o santo recebe `categorias`; o motor escolhe pela hierarquia
  (`comum-martires` > `comum-pastores` > ...). Ver `regras/15-comuns-regras-missal.md` §3/§6.
- **Leituras:** foram gravadas no `DiaConteudo` do **santo**, com `ciclo="*"` e `ferial="*"`,
  a partir do Lecionário pt-PT. **Texto provisório**, com `fonte="liturgia.pt"` e
  `observacao` para conferir CNBB/PT-BR. O ideal é substituir por PT-BR quando houver.
- **Cecília/André** já tinham antífonas/orações próprias; as leituras ferais que estavam
  atribuídas à féria foram complementadas com as leituras próprias do santo.
- **Relação com a féria:** a féria do mesmo dia continua com sua liturgia própria; o santo
  é uma alternativa (ou principal, no caso de André). Nada foi concatenado.

## 4. Importação e validação

- `liturgia:validar`: **35 arquivos, 28 dias, 7 Comuns, 0 erros/avisos**.
- `liturgia:importar --apply --only=... --prune`: **37 itens criados** nos 5 santos;
  `DiaConteudo` total **399** (antes 362); `CantoConteudo` 141.
- **Seletor/API:** sem `dia` = **modo `dia` (Missa do dia)**: antífonas/orações do principal +
  leituras da féria quando o principal é memória obrigatória; com `dia` = **modo `proprio`**,
  só a liturgia do dia. No 24/11, a primeira opção mostra **antífonas de André + leituras da
  féria**; selecionando André, mostra as leituras próprias (Sb 3 etc.).
- API:
  - `2026-11-24` (sem `dia`): modo `dia`; antífonas de André + leituras de `tc-s34-ter`.
  - `2026-11-22&dia=cristo-rei`: 13 itens (CR).
  - `2026-11-22&dia=santa-cecilia...`: 13 itens próprios, **sem** leituras do principal e sem duplicar o Comum.
  - `2026-11-23&dia=sao-clemente...` e `sao-columbano`: 10 itens cada (Comum + leituras próprias), sem misturar.
  - `2026-11-24&dia=andre`: 12 itens próprios; a féria continua selecionável; o modo `dia` usa as leituras da féria.
  - `2026-11-25&dia=santa-catarina...`: 10 itens (Comum + leituras próprias).
  - `2026-11-26..28`: férias inalteradas.
- **Validação comparativa com o Pocket Terço (2024/2025/2026):**
  | Data | Mistura no modo `dia` | Leitura no PT | Confere? |
  |---|---|---|---|
  | 2024-11-22 (Santa Cecília, sexta 33) | antífonas de Cecília + `tc-s33-sex` | Ap 10, 8-11 | ✅ |
  | 2025-11-22 (Santa Cecília, sábado 33) | antífonas de Cecília + `tc-s33-sab` | 1Mc 6, 1-13 | ✅ |
  | 2025-11-24 (André, segunda 34) | antífonas de André + `tc-s34-seg` | Dn 1, 1-6. 8-20 | ✅ |
  | 2026-11-24 (André, terça 34) | antífonas de André + `tc-s34-ter` | Ap 14, 14-19 | ✅ (par/ímpar) |
- `test:liturgia-conteudo`: passou (inclui “24/11: modo dia/leitura da féria”, “André próprio”, “22/11 2024/2025” e “Santa Cecília não mistura principal”).
- **Pendências de texto** em `docs/liturgia/conteudo/PENDENCIAS.md` (#25/#26) e no recorte.

## 5. Automação/processo

- Novo `npm run liturgia:auditar-semana -- --inicio=AAAA-MM-DD`:
  lista todos os dias litúrgicos de cada data, principal/alternativos, `categorias`/Comum,
  itens e lacunas. Usar **antes e depois** de qualquer importação de semana.
- Skill `importacao-inteligente-liturgia-cantos` atualizada:
  - Fase 0 resolve os 7 dias e **todos** os dias paralelos;
  - Fase 1.1 obrigatória para semanas;
  - fontes locais e regra de não usar pasta externa;
  - Comum × próprio; pt-PT provisório; pendências;
  - validação de cada alternativa sem mistura.
- Resolver atualizado: sem fallback do principal para santos/memórias.
- Slot corrigido: `sobre_oferendas` (antes o código usava `sobre_ofertas`, então o texto do
  Comum não era aplicado como fallback).

## 5.1 Correção do seletor e do #318

- **Bug do seletor:** ao escolher a féria, a opção “Santo André” desaparecia; ao escolher o
  santo, o label ficava vazio. Causa: o filtro escondia o dia principal quando não havia
  mistura. Correção: **todos os dias litúrgicos da data aparecem no seletor**.
- **Cor:** o badge/cores agora usa a `cor` do dia litúrgico **selecionado**; no primeiro item
  (“Liturgia do dia”) usa o principal.
- **`#318`** “O Senhor vai falar-nos de paz”: a revisão anterior limitou a **Ano A** e removeu
  `Canto.semanas`; estava errado. Restaurado `Canto.semanas=["tempo-comum-34"]` + `CantoDia`
  em `tc-s34-dom`, **sem restrição de ano**. A antífona do TC (entrada/ofertório/comunhão) é
  estável por semana/domingo em **A/B/C**; variam leituras/salmo/evangelho. Validado em
  2025/2026/2027.
- **Regra para o futuro:** antes de remover vínculo de semana/ano de uma antífona do TC,
  comparar o mesmo domingo/semana em outros ciclos/anos e no PT; não presumir que a antífona
  muda com o ciclo.

## 6. Pendências

1. Substituir/confirmar as leituras **pt-PT** por PT-BR/CNBB quando houver fonte.
2. Confirmar se Clemente/Columbano/Catarina têm antífonas/orações **próprias** no Missal;
   hoje usam o Comum (regra segura).
3. Adicionar à importação de **cantos** os vínculos aos novos `DiaConteudo`/Comuns quando o
   dono pedir; não foram importados cantos nesta sessão.
4. O conteúdo litúrgico geral continua amostra; não importar 498 dias sem pedido.
5. Commit/branch: nada commitado; o dono criará a branch depois de validar.

## 7. Referências

- `docs/liturgia/curadoria-multifonte/dados/fontes/liturgia-pt-leccionarios/recortes-34-semana.md`
- `docs/liturgia/curadoria-multifonte/regras/15-comuns-regras-missal.md`
- `docs/liturgia/conteudo/PENDENCIAS.md`
- `docs/plans/liturgia-comuns-e-vinculos.md`
- `docs/plans/liturgia-conteudo-local.md`
- `scripts/auditar-semana-liturgica.ts`
- `.opencode/skills/importacao-inteligente-liturgia-cantos/SKILL.md`
