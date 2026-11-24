# Plano — curadoria multifonte do conteúdo litúrgico

> **Ideia do dono (resumo fiel):** usar uma IA sem preocupação de custo, com tempo suficiente, para
> **vincular todos os textos litúrgicos** (antífonas, leituras, salmos, aclamação, evangelho,
> orações, extras) a **cada dia litúrgico** (`slug`), cruzando **várias fontes** e **registrando o
> que faltar** quando nenhuma fonte tiver a informação. O resultado são **JSONs finais por dia**,
> depois importados para o banco e conferidos no sistema (regras de exibição/prioridade).
>
> **Status:** Fase 0 concluída em **2026-10-29** (pasta, cópias, modelo e instruções). Fases
> seguintes dependem da lista de sites do dono.

---

## 1. Problema que estamos resolvendo

O conteúdo atual (processo PT) tem **muita informação**, mas ainda há:

- textos associados ao **dia errado** (féria × santo × Comum, formulários, dias com mais de uma
  celebração);
- **lacunas** de ciclo A/B/C e ferial I/II que o PT não cobre;
- **Comuns/ad libitum** ainda não vinculados corretamente aos dias;
- **formulários ausentes** (Vigília/Noite/Aurora);
- divergências de redação e erros da fonte que precisam de uma segunda opinião;
- modelagem insuficiente para guardar **proveniência**, **forma**, **contexto de tempo** e
  **status de curadoria**.

A análise é quase individual por texto e exige comparação entre **dias, anos e fontes**.

---

## 2. Objetivo

Produzir, **por dia litúrgico** (`slug`) e por **Comum**, um JSON padronizado com:

- todos os **slots esperados** para aquele dia (por ciclo/ferial/variante/opção/forma);
- o **texto integral** (vernáculo e latim quando houver);
- **proveniência** de cada item (fonte, URL, data, confiança) e **corroborações**;
- **evidências** (datas/ocorrências que provam o item);
- **lacunas explícitas** (`faltantes`) quando as fontes não têm o conteúdo;
- **divergências** entre fontes e como foram resolvidas;
- `categorias` de Comuns para cada santo;
- status de cobertura do dia.

Depois: **importar** para o banco, **implementar as colunas que faltam** e **verificar o motor/UI**
para que a tela mostre a liturgia correta por data.

---

## 3. Escopo

**Dentro do escopo**

- Dias litúrgicos do dataset canônico (`dados/referencia/dias-liturgicos.csv`): fixos, móveis,
  estruturais e **Comuns** (dias sintéticos).
- Fontes: Pocket Terço (já mapeado) + sites/APIs indicados pelo dono.
- Extração/transcrição, classificação, associação, cruzamento, movimentação e registro de lacunas.
- Estrutura JSON padronizada e conversão para `DiaConteudo`.
- Proposta de colunas/migrations e verificação do motor/UI.
- Documentação de regras e mapeamento das fontes.

**Fora do escopo (por ora)**

- Alterar o banco do sistema durante a curadoria (o trabalho é em `dados/dias/` e `dados/comuns/`).
- Reescrever o motor litúrgico de calendário.
- Coletar/cadastrar cantos (cifras) — módulo separado.
- Publicar/licenciar textos de terceiros além do uso interno já praticado pelo projeto.

---

## 4. Estratégia

### 4.1 Unidade de trabalho = `slug` (dia litúrgico), não data

Uma data pode ter **mais de um dia litúrgico** e um `slug` ocorre em **vários anos/ciclos**. A
análise por `slug` permite:

- comparar as ocorrências (A/B/C, I/II) e provar o que é fixo × variável;
- separar próprio × extensão × Comum;
- mover textos com segurança entre dias;
- medir cobertura de forma estável.

A data continua sendo usada para **coletar** e **provar** (evidências), mas o arquivo final é por
`slug`.

### 4.2 Pirâmide de custo/qualidade

1. **Determinístico (script, 0 token):** inventário, cobertura, candidatos, diff entre fontes,
   validações, relatórios.
2. **IA (no recorte):** leitura e decisão dos casos ambíguos, redação, classificação, associação,
   conflitos.
3. **Cruzamento:** toda decisão relevante é confirmada por ≥ 2 ocorrências/fontes quando possível.

### 4.3 Fontes

- O **PT** é a fonte atual mantida, mas **não é verdade absoluta**.
- Os sites novos entram com **mapeamento explícito** e **prioridade** definida em
  [`fontes/`](fontes/README.md).
- Para cada item, guardar **fonte principal + corroborações**; divergência não é apagada.
- Lacuna só é declarada depois de consultar **todas as fontes mapeadas** para aquele slot.

### 4.4 Execução longa

- Processar em **lotes de slugs** com contexto limpo; cada lote grava arquivos completos.
- Checkpoint por `slug` (`ESTADO.md` + markers em `_progresso/`, se adotado).
- **Nunca** deixar um `slug` pela metade: ou o arquivo está inteiro e validado, ou não avança.
- Se a sessão cair, retomar pelo ledger, sem reprocessar o que já está completo (salvo QA).

> A **orquestração detalhada** (inventário das fontes, alvos, associação de antífonas, fila de jobs e
> protocolo de execução longa) está em [`ORQUESTRACAO-EXTRACAO.md`](ORQUESTRACAO-EXTRACAO.md).

---

## 5. Fases

### ✅ Fase 0 — Fundação (2026-10-29)

- Criar esta pasta e a estrutura de trabalho.
- Copiar o snapshot do canônico do projeto (498 dias + 7 Comuns) para `dados/` como ponto de partida.
- Copiar o dataset de dias e os CSVs de referência.
- Copiar/organizar todas as regras e relatórios existentes.
- Copiar **fisicamente** o HTML do PT para `dados/fontes/pocketterco/html/` + manifesto. O bruto
  fica **presente na pasta** (para copiar a pasta a outra máquina), mas é **ignorado pelo git**
  localmente (~106 MB; ver `.gitignore`).
- Incluir o snapshot do código do sistema (`sistema/`) e o inventário de ocorrências 2018–2030.
- Definir a estrutura JSON v3, o runbook da IA, o plano de importação e o controle de qualidade.
- Registrar a ideia, o escopo e as pendências.

### ✅ Fase 1 — Mapeamento das fontes (concluída para as fontes atuais, 2026-10-30)

Já mapeadas: `pocketterco`, `cdml-musicaliturgica`, `gradual-romano`, `paulus`, `hoje-e-dia-de-liturgia` e `gcatholic` (ver `fontes/`). Ainda faltam a prioridade oficial do dono e outras fontes que ele indicar.

Para cada site/API indicado:

- preencher `fontes/<id>.md` + `_TEMPLATE-FONTE.json`;
- mapear rotas, parâmetros, paginação, cobertura e limites;
- documentar a **estrutura do HTML/JSON** (seletores/ids/blocos) com amostras reais;
- identificar o que cada bloco significa (entrada, coleta, leituras, salmo, aclamação, evangelho,
  ofertório, comunhão, pós-comunhão, extras, Comum);
- registrar confiabilidade, prioridade e licença;
- salvar amostras/fixtures em `dados/fontes/<id>/amostras/` (se permitido).

**Saída:** índice de fontes pronto para a IA coletar sem adivinhar HTML.

### 🟡 Fase 2 — Base de conhecimento e regras (em andamento)

- Revisar [`regras/`](regras/README.md) e transformar o que estiver disperso em **tabelas de
  decisão** (precedência, ciclo, ferial, extensão, Comuns, formulários, Aleluia pascal, Glória/Creio).
- Consolidar armadilhas do processo PT (`estado-atual/PENDENCIAS-PT.md`) e do HANDOFF.
- Criar um **checklist de decisão** que a IA usa antes de gravar cada item.

### 🟡 Fase 3 — Inventário e cobertura (em andamento)

- Para cada `slug`, calcular a **matriz esperada** de slots × dimensões:
  - domingos/solenidades: A/B/C para leituras, salmo, evangelho, aclamação, comunhão (quando varia);
  - férias do Tempo Comum: I/II para 1ª leitura e salmo;
  - tempos fortes e dias fixos: fixo (independe de ano);
  - formulários (Vigília/Noite/Aurora/Dia) separados;
  - Comuns: slots e opções.
- Comparar com o que já existe em `dados/` e com as fontes disponíveis.
- Gerar **worklist por `slug`** (não por data), com o que falta e as datas candidatas.

**Saída:** `dados/inventario/cobertura.csv` (+ relatório) e worklist de curadoria.

### ⬜ Fase 4 — Coleta

- Coletar/atualizar as fontes para as datas necessárias (por `slug` e por ocorrência).
- Preservar **bruto** (HTML/JSON) + **manifesto** (URL, data da coleta, hash).
- Normalizar apenas o mínimo (encoding, NBSP, remoção de scripts e menus), preservando o conteúdo.
- Não usar parser antigo como fonte; ele só serve como oráculo de diff.

### ⬜ Fase 5 — Curadoria por `slug` (núcleo)

Para cada `slug`, seguir [`INSTRUCOES-IA.md`](INSTRUCOES-IA.md) e [`PROCESSO-CORRECAO.md`](PROCESSO-CORRECAO.md):

1. carregar contexto (dia, ocorrências, fontes, o que já existe);
2. identificar o **dia-título** e os dias coexistentes na mesma data;
3. extrair os itens de cada fonte (texto integral);
4. classificar (`slot`, `tipo`, `ordem`, `opcao`, `variante`, `uso`, `forma`, `contexto`);
5. atribuir dimensões (`ciclo` A/B/C, `ferial` I/II);
6. cruzar fontes e anos e resolver conflitos;
7. **mover** itens deslocados (nada se perde);
8. vincular **Comuns/ad libitum** (`categorias` e itens de Comum);
9. registrar `evidencias`, `faltantes`, `divergencias`;
10. validar e gravar o arquivo completo; atualizar o ledger.

### ⬜ Fase 6 — Validação final

- Rodar o **validador determinístico** (a adaptar para o v3) em todos os arquivos.
- Revisar a **matriz de conflitos** e os alertas.
- Conferir uma amostra estratificada (domingos A/B/C, férias I/II, santos, Comuns, formulários,
  Vigília Pascal, dias com dois santos).
- Confirmar que **não há `null`**, chaves duplicadas, texto truncado, Creio no evangelho etc.

### ⬜ Fase 7 — Importação para o sistema

Ver [`IMPORTACAO.md`](IMPORTACAO.md):

- backup do banco;
- validação e `--dry`;
- migrations/colunas propostas;
- import (`--commit`);
- conferência de contagens e da API.

### ⬜ Fase 8 — Verificação no sistema (motor/UI)

- Conferir precedência, herança féria→domingo, santo→Comum, múltiplos santos, formulários.
- Conferir a **ordem de exibição** (`ORDEM_SLOT`) e a regra do **Aleluia pascal** e **Glória/Creio**.
- Testar datas reais em vários anos/ciclos.
- Só então substituir o canônico vigente e planejar a limpeza do processo antigo.

---

## 6. Critério de pronto (Definition of Done)

- [ ] Todas as fontes indicadas mapeadas e coletáveis de forma reproduzível.
- [ ] 100% dos `slugs` do dataset com arquivo v3 (incluindo Comuns), ou justificativa explícita.
- [ ] Matriz esperada coberta: A/B/C e I/II onde aplicável; formulários separados.
- [ ] Todo item com `slot`/`tipo`/dimensão corretos, fonte e evidência.
- [ ] Nenhum texto perdido: movimentações registradas.
- [ ] Lacunas reais registradas em `faltantes` após consultar todas as fontes.
- [ ] Divergências registradas e resolvidas (ou explicitamente abertas).
- [ ] Validador v3: 0 erros; avisos triados.
- [ ] Import `--dry` limpo; `--commit` com contagens conferidas; backup feito.
- [ ] Motor/UI validados em amostra de datas (incluindo casos difíceis).
- [ ] `ESTADO.md` atualizado e docs do sistema ajustados.

---

## 7. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Fonte com erro/typo | Cruzar ≥ 2 fontes; registrar divergência; não sobrescrever sem evidência. |
| Associação ao dia errado | Análise por `slug` + dia-título + outras ocorrências; mover com registro. |
| Perder texto | Nunca apagar; mover e registrar em `PENDENCIAS.md`/histórico. |
| Alucinação/paráfrase | Texto integral só de fonte; IA não "recria" oração/leitura. |
| Licença/direitos | Manter o bruto fisicamente na pasta, mas fora do git (`.gitignore` local); seguir a prática atual do projeto para o canônico. |
| Import destrutivo | Backup + `--dry` + validação + rollback documentado. |
| Custo/contexto | Inventário determinístico; IA só no recorte; lotes por `slug`. |
| Mudança de estrutura do site | Mapeamento versionado + fixtures; reprocessar só o afetado. |
| Duplicação féria×domingo | Regra de herança por `slot|variante`; dedup validada. |
| Comuns não vinculados | Popular `categorias` e comparar textos tolerando tradução. |

---

## 8. Decisões pendentes (dono)

1. **Lista de sites** e o que cada um oferece (Fase 1).
2. **Prioridade oficial** entre fontes (ex.: Missal/Gradual > site A > PT > API).
3. **Política de licença** dos textos no repositório (manter como hoje?).
4. Nome/estrutura final dos campos novos (`forma`, `contextoTempo`, `partitura`, `status`).
5. Se a IA pode **editar `dados/` diretamente** (recomendado) ou se trabalha em `dados/staging/`
   e o dono promove.
6. Formato do ledger de retomada (marker por `slug` × seção no `ESTADO.md`).
7. Se os **Comuns** serão importados como dias sintéticos (hoje sim) ou tabela separada.
