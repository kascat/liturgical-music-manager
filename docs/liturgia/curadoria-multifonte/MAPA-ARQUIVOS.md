# Mapa de arquivos — tudo o que a curadoria precisa

> **Convenção:** todos os caminhos são relativos à raiz desta pasta (`curadoria-multifonte/`),
> mesmo quando o arquivo está em uma subpasta. Não é necessário acessar nada fora daqui.

---

## 1. Documentos de comando

| Caminho | Para quê |
|---|---|
| `README.md` | Visão geral, regras de ouro, status e ordem de leitura. |
| `AGENTS.md` | Atalho para a IA: frase-gatilho → `COMECE-AQUI.md`. |
| `COMECE-AQUI.md` | **Ponto de entrada da IA externa** (ordem, regra IA×script, primeiro lote). |
| `PROMPT-INICIAL.md` | Prompt pronto para a IA externa. |
| `PLANO.md` | Ideia, fases, escopo, riscos e critério de pronto. |
| `ORQUESTRACAO-EXTRACAO.md` | **Orquestração da extração**: inventário das fontes, alvos, regras de associação de antífonas, fila de jobs e protocolo de execução longa. |
| `INSTRUCOES-IA.md` | Runbook detalhado por `slug` (extrair, classificar, cruzar, preencher). |
| `PROCESSO-CORRECAO.md` | Correção minuciosa: heurísticas, auditoria item a item, movimentações e ledger. |
| `MAPA-IMPORTACAO.md` | Contrato de dados: arquivos, chaves e conversão para o banco. |
| `MODELO-DADOS.md` | JSON v3, vocabulários, unicidade e mapeamento para o banco. |
| `MODELO-INSTRUCOES.md` | JSON das instruções para músicos (IGMR/Missal), campos, importação proposta e primeiro lote. |
| `IMPORTACAO.md` | Conversão JSON → banco, migrations/colunas propostas, backup e verificação. |
| `../NOTAS-REFAZER-CODIGO.md` | Notas do experimento: o que descartar, o que reutilizar como referência e o schema final da implementação limpa. |
| `../referencia-codigo/` | Cópias `.txt` do código do experimento (API, motor, pages, scripts, migrations) para consulta; não é código ativo. |
| `CONTROLE-QUALIDADE.md` | Gates, checklists, matriz de conflitos, amostra e testes no sistema. |
| `ESTADO.md` | Ledger de retomada + log. |
| `PENDENCIAS.md` | Dúvidas/bloqueios do processo novo. |
| `_TEMPLATE-DIA.json` | Template de um dia litúrgico. |
| `_TEMPLATE-COMUM.json` | Template de um Comum. |
| `_TEMPLATE-FONTE.json` | Template do mapeamento de uma fonte/site. |

## 2. Dados de trabalho

| Caminho | O que é |
|---|---|
| `dados/dias/<slug>.json` | **498 arquivos** copiados do canônico v2 do PT. Base da curadoria; serão evoluídos para o v3. |
| `dados/comuns/<slug>.json` | **7 Comuns** (dias sintéticos) copiados do canônico v2. |
| `dados/referencia/dias-liturgicos.csv` | Dataset canônico de dias (629): `slug`, `tipo`, `nome`, `grau`, `cor`, `tempo`, `regra`. |
| `dados/referencia/dias-fixos.csv` | Celebrações fixas (referência). |
| `dados/referencia/dias-moveis.csv` | Celebrações móveis com regra (referência). |
| `dados/referencia/calendario-gcatholic/` | Fontes de calendário 2025–2029 (conferência de datas/precedência). |
| `dados/inventario/ocorrencias-por-slug.csv` | **Ocorrências 2018–2030** (7.970 linhas): `data`, ciclo, ferial, `diaSlug`, nome, grau, tempo, semana, destaque, `isTitulo`. |
| `dados/inventario/cobertura.csv` | Placeholder da matriz de cobertura (a gerar). |
| `dados/inventario/correcoes.csv` | Ledger de correções/movimentações. |
| `dados/inventario/fila-extracao.csv` | Fila orientativa de jobs de extração (fonte → alvo → saída → checkpoint). |
| `dados/instrucoes/<slug>.json` | Conteúdo curado das instruções para músicos (um arquivo por instrução). |
| `dados/fontes/pocketterco/html/` | **2.148 HTMLs** do PT (2021-01-01 → 2026-11-18), cópia física (~106 MB). |
| `dados/fontes/pocketterco/manifesto-html.csv` | Índice `data,arquivo,bytes` dos HTMLs. |
| `dados/fontes/pocketterco/amostras/` | Pasta para amostras de mapeamento. |
| `dados/fontes/igmr-sinopse/bruto/IGMR_Sinopse.pdf` | PDF da IGMR — sinopse das três edições (112 páginas), cópia local ignorada pelo git. |
| `dados/fontes/igmr-sinopse/amostras/` | Pasta para amostras/referências da IGMR. |
| `dados/fontes/liturgia-pt-leccionarios/` | Coleção completa (64 PDFs em `bruto/`, gitignored); 3 amostras extraídas (`texto/`), manifesto e `inventario.md`. |
| `dados/staging/` | Área opcional de staging antes de promover para `dados/dias`. |

> Os brutos grandes (HTML) estão fisicamente aqui para a pasta ser copiada a outra máquina, mas são
> ignorados pelo git local (`.gitignore`). O `manifesto-html.csv` é versionado.

## 3. Regras e conhecimento

| Caminho | Conteúdo |
|---|---|
| `regras/00-convencoes.md` | Convenções gerais da curadoria. |
| `regras/01-calendario-liturgico-brasil.md` | **Fonte de verdade** das datas/regras CNBB (tempos, precedência, transferências, antífonas, formulários). |
| `regras/02-calendario-liturgico-motor.md` | Implementação do motor de calendário. |
| `regras/03-selecao-leituras.md` | Lecionários, ciclo A/B/C, ferial I/II, precedência. |
| `regras/04-arquitetura-conteudo.md` | Modelo alvo, Comuns, chaves, motor, fases. |
| `regras/05-comuns-hierarquia.md` | Hierarquia dos Comuns e multicategoria. |
| `regras/06-comuns-multiplos-santos.md` | Vários santos no mesmo dia / plural. |
| `regras/07-motor-conteudo.md` | Regras de herança e Glória/Creio. |
| `regras/08-antifonas-ad-libitum.md` | Ad libitum, 7 Eucarísticas, opções. |
| `regras/09-verificacao-cnbb-pocketterco.md` | Conferência CNBB/PT, cobertura e cuidados. |
| `regras/10-processo-extracao-pt.md` | Runbook histórico do processo PT (insumo). |
| `regras/11-chaves-canonico-v2.md` | Dicionário de chaves do v2. |
| `regras/12-calendario-liturgico-geral.md` | Visão consolidada do calendário. |
| `regras/13-banco-de-dados.md` | Schema, migrations, seed. |
| `regras/14-frontend.md` | Páginas/UI (para a verificação final). |
| `regras/15-comuns-regras-missal.md` | Regras dos Comuns (combinação, plural, Aleluia pascal, dois santos). |
| `regras/16-pastoral-musica.md` | Pastoral da música: fontes, regras IGMR/Missal, avaliação do Rito da Missa e proposta de instruções para músicos. |
| `regras/README.md` | Índice e ordem de leitura. |

## 4. Fontes

| Caminho | O que é |
|---|---|
| `fontes/README.md` | Como cadastrar/mapear fontes e prioridade provisória. |
| `fontes/pocketterco.md` | Mapeamento completo do PT (URL, blocos, limitações, erros). |
| `fontes/cdml-musicaliturgica.md` | Missal/Comuns (antífonas/orações, PT+LA, regras). |
| `fontes/gradual-romano.md` | Antífonas do Gradual, referências e melodias/partituras. |
| `fontes/paulus.md` | Leituras/evangelho/2ª leitura e formulários de Natal. |
| `fontes/hoje-e-dia-de-liturgia.md` | Texto completo da Missa e leituras (secundária). |
| `fontes/gcatholic.md` | Calendário/precedência (já incorporado). |
| `fontes/hinario-catolico.md` | Cantos/partituras/vozes (módulo separado). |
| `fontes/liturgia-pt-leccionarios.md` | Lecionários PDF (pt-PT): coleção completa (64 PDFs); 3 amostras validadas; não lida; conferência. |
| `fontes/igmr-sinopse.md` | **IGMR** (sinopse das 3 edições): estrutura/rubricas; referência normativa, não fonte de textos diários. |
| `fontes/_TEMPLATE-SITE.md` | Template de mapeamento de um site. |
| `_TEMPLATE-FONTE.json` | Mesmo template em JSON (máquina-legível). |

## 5. Estado do processo antigo

| Caminho | O que é |
|---|---|
| `estado-atual/README.md` | Índice do snapshot. |
| `estado-atual/PROGRESSO-PT.md` | Ledger do sweep PT (pausado). |
| `estado-atual/PENDENCIAS-PT.md` | Pendências #1–#24 (insumo). |
| `estado-atual/HANDOFF-GAPFILL.md` | Handoff do gap-fill/staging. |
| `estado-atual/PROCESSO-NORMALIZACAO.md` | Normalizações aplicadas. |
| `estado-atual/FALTANTES.md` / `.csv` | Worklist de cobertura. |
| `estado-atual/VALIDACAO.md` / `.csv` | Relatório do validador. |
| `estado-atual/DUPLICADOS-FERIAS.md` | Duplicação féria↔domingo + casos mistos. |
| `estado-atual/DIVERGENCIAS-FERIAS.md` | 306 divergências féria × domingo. |
| `estado-atual/CROSS-CHECK-FERIAS.md` | Onde mais cada divergência aparece. |
| `estado-atual/RUNBOOK-FALTANTES.md` | Protocolo do gap-fill. |
| `estado-atual/RUNBOOK-SUBAGENTES.md` | Protocolo do sweep. |
| `estado-atual/PLANO-PT-conteudo-por-dia.md`, `estado-atual/PLANO-PT-faltantes.md`, `estado-atual/PLANO-PT-handoff.md`, `estado-atual/PLANO-PT-limpeza.md` | Planos do processo antigo. |
| `estado-atual/TEMPLATE-v2.json` | Template v2. |

## 6. Snapshot do sistema (consulta)

| Caminho | Para quê |
|---|---|
| `sistema/README.md` | Mapa do snapshot e aviso de que não é executável. |
| `sistema/constants/` | Constantes litúrgicas (tempos, graus, cores, semanas, slugs). |
| `sistema/utils/liturgia.ts` | `anoLiturgico` e `anoParImpar`. |
| `sistema/server/utils/` | Motor do calendário, motor de conteúdo, Glória/Creio, Prisma. |
| `sistema/server/api/dia/` | APIs de conteúdo e cantos do dia. |
| `sistema/pages/` | UI (para a verificação final). |
| `sistema/prisma/` | Schema, dataset gerado, seed/upsert e migrations. |
| `sistema/scripts/` | Scripts de coleta, view, validação, import e apoio. |
| `sistema/components/`, `sistema/composables/`, `sistema/layouts/`, `sistema/types/`, `sistema/assets/`, `sistema/public/` | Demais arquivos do app (UI) para consulta. |
| `sistema/api-docs/` | Documentação da API. |
| `sistema/arquitetura.md` | Contexto de arquitetura. |

## 7. Cantos (módulo paralelo)

| Caminho | O que é |
|---|---|
| `cantos/README.md` | Visão do módulo, fontes, regras e gatilho. |
| `cantos/MODELO-CANTO.md` | JSON do canto e da associação. |
| `cantos/PROCESSO-CANTOS.md` | Runbook da IA (fonte → catálogo → associação por dia). |
| `cantos/MAPEAMENTO-BANCO-CANTOS.md` | Chaves → `Canto`/`Link`/`CantoDia`; colunas propostas. |
| `cantos/FONTES-CANTOS.md` | Registro de fontes de cantos + template. |
| `cantos/PROMPT-CANTOS.md` | Gatilho “pode iniciar importação dos cantos”. |
| `cantos/ESTADO-CANTOS.md`, `cantos/PENDENCIAS-CANTOS.md`, `cantos/correcoes-cantos.csv` | Ledger/pendências/auditoria. |
| `cantos/_TEMPLATE-CANTO.json`, `cantos/_TEMPLATE-ASSOCIACAO.json` | Templates. |
| `fontes/hinario-catolico.md` | Mapeamento da fonte principal de cantos. |
| `dados/cantos/` | Catálogo e associações (a preencher). |

## 8. Checkpoints

| Caminho | O que é |
|---|---|
| `_progresso/README.md` | Formato dos markers por `slug`. |
| `_progresso/<slug>.json` | Marker opcional de conclusão. |

---

## 9. O que **não** está aqui (e não é necessário)

- O banco `liturgy.db` e backups (o import é feito no projeto, com backup).
- O extrator antigo e seus datasets (`pocketterco-json`, `dias-conteudo.csv`, `textos.json`).
- Builds (`.output`, `.nuxt`) e `node_modules`.

> **Não use** os artefatos do extrator antigo como fonte de texto. A fonte de texto é o HTML do PT
> em `dados/fontes/pocketterco/html/` (e as demais fontes que o dono indicar).
