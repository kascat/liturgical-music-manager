# Curadoria multifonte do conteúdo litúrgico

> **Pasta de trabalho independente** para reconstruir/curar o conteúdo litúrgico de **cada dia
> litúrgico** (`slug`) a partir de **várias fontes**, com análise feita por IA em execuções longas,
> antes de importar para o sistema.
>
> **Status:** Fase 0 concluída (2026-10-29); Fase 1 concluída para as fontes atuais (2026-10-30);
> Fase 2/3 em andamento. **Pronto para a IA externa começar** por [`COMECE-AQUI.md`](COMECE-AQUI.md).
>
> **A pasta é autossuficiente.** Tudo o que a IA precisa está aqui: os JSONs de trabalho, as fontes
> brutas (Pocket Terço HTML, Lecionários pt-PT e IGMR) em `dados/fontes/` — **locais e ignoradas
> pelo git** —, as regras, o mapeamento, o inventário de ocorrências e um snapshot do código do
> sistema (para consulta). **Não é necessário acessar nenhuma pasta externa.**
>
> **O sistema permanece intocado.** A cópia de trabalho do canônico está em `dados/dias/` +
> `dados/comuns/`; o banco só recebe o conteúdo na importação ([`IMPORTACAO.md`](IMPORTACAO.md)).

---

## 1. Por que esta pasta existe

O processo anterior (extração do Pocket Terço) cobriu a liturgia **só do PT**, por
data, com sweep/gap-fill. Ele provou que a análise funciona, mas:

- o PT **não é completo** (não traz alguns formulários, alguns dias/ciclos e nem sempre distingue
  Comum × próprio);
- o mesmo texto pode estar **associado ao dia errado** (féria × santo × Comum × ad libitum);
- decisões de **ciclo A/B/C**, **ferial I/II**, **precedência**, **extensão** e **Comuns** exigem
  comparação entre anos e entre fontes;
- a importação para o banco precisa de uma estrutura **mais rica** que a atual (`forma`, contexto de
  tempo, múltiplas fontes, status, lacunas).

A nova abordagem:

1. reúne **todas as fontes disponíveis** (PT + os sites que o dono indicar) e um **mapeamento de
   cada site** (rotas, seletores, cobertura, confiabilidade);
2. consolida todas as **regras litúrgicas** já conhecidas/mapeadas no projeto;
3. dá à IA uma **instrução sistemática** para extrair, classificar, cruzar, mover e preencher cada
   texto por `slug`;
4. produz **um JSON padronizado por dia litúrgico** (e por Comum), com proveniência, evidências,
   conflitos e lacunas;
5. só no final converte/importa esses JSONs para o banco do sistema e confere o motor/UI.

---

## 2. O que tem aqui

| Caminho | Para quê |
|---|---|
| [`AGENTS.md`](AGENTS.md) | **Atalho para a IA**: se o dono disser “pode iniciar importação da liturgia”, leia `COMECE-AQUI.md` e siga. |
| [`COMECE-AQUI.md`](COMECE-AQUI.md) | **Ponto de entrada da IA externa**: ordem de leitura, regra “IA decide, script não”, primeiro lote e limites. |
| [`PROMPT-INICIAL.md`](PROMPT-INICIAL.md) | Prompt pronto para colar/acionar a IA externa (“pode iniciar importação da liturgia”). |
| [`PLANO.md`](PLANO.md) | A ideia, as fases, o escopo, os riscos e o critério de pronto. |
| [`INSTRUCOES-IA.md`](INSTRUCOES-IA.md) | Runbook detalhado da IA: como processar cada `slug`, decidir, cruzar fontes e preencher. |
| [`PROCESSO-CORRECAO.md`](PROCESSO-CORRECAO.md) | **Correção minuciosa** das associações erradas: heurísticas, auditoria item a item, movimentações e ledger. |
| [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md) | **Contrato de dados**: arquivos, chaves e conversão para o banco (colunas novas/tabelas). |
| [`MODELO-DADOS.md`](MODELO-DADOS.md) | Estrutura JSON padronizada (v3), vocabulários e chaves. |
| [`IMPORTACAO.md`](IMPORTACAO.md) | Plano de conversão JSON → banco, migrations/colunas propostas, backup e verificação. |
| [`CONTROLE-QUALIDADE.md`](CONTROLE-QUALIDADE.md) | Critérios de aceite, validações determinísticas, matriz de conflitos e testes no sistema. |
| [`ESTADO.md`](ESTADO.md) | Ledger de retomada (máquina-legível) + log do que já foi feito. |
| [`PENDENCIAS.md`](PENDENCIAS.md) | Dúvidas, bloqueios e decisões pendentes **do processo novo**. |
| [`_TEMPLATE-DIA.json`](_TEMPLATE-DIA.json) | Template de um dia litúrgico. |
| [`_TEMPLATE-COMUM.json`](_TEMPLATE-COMUM.json) | Template de um Comum. |
| [`_TEMPLATE-FONTE.json`](_TEMPLATE-FONTE.json) | Template do mapeamento de uma fonte/site. |
| [`MAPA-ARQUIVOS.md`](MAPA-ARQUIVOS.md) | **Mapa de tudo** (o que é cada pasta/arquivo e onde encontrar). |
| [`fontes/`](fontes/README.md) | Índice e mapeamento das fontes (PT já mapeado; demais aguardando o dono). |
| [`regras/`](regras/README.md) | Cópias organizadas das regras litúrgicas e decisões já existentes no projeto. |
| [`estado-atual/`](estado-atual/README.md) | Snapshot dos relatórios/ledgers do processo antigo (contexto, não fonte). |
| [`dados/`](dados/README.md) | JSONs de trabalho, dataset de dias, inventário de ocorrências e fontes brutas. |
| [`sistema/`](sistema/README.md) | Snapshot do código do sistema para consulta (motor, APIs, schema, scripts). |
| [`cantos/`](cantos/README.md) | **Módulo de cantos**: catálogo, sugestões por dia, fontes e mapeamento para `Canto`/`Link`/`CantoDia`. |
| [`_progresso/`](_progresso/README.md) | Markers opcionais de checkpoint por `slug`. |

---

## 3. Regras de ouro desta pasta

1. **Nada de importar/alterar o banco durante a curadoria.** A importação é etapa final.
2. **Um arquivo por `slug`** em `dados/dias/<slug>.json` (e `dados/comuns/<slug>.json`). O arquivo
   é **acumulativo** entre anos e fontes.
3. **Nada se perde.** Texto no dia errado é **movido** (com registro), não apagado.
4. **Toda associação precisa de evidência** (outra data e ano, outra fonte, link de melodia, título do
   dia). Na dúvida, registre em `faltantes`/`divergencias` e siga — **não invente**.
5. **Fonte não é verdade absoluta.** O PT é mantido, mas tem erros; a API e os sites podem divergir.
   A decisão é da IA com base nas regras + cruzamento, e fica registrada.
6. **Nunca usar o extrator antigo** (`pocketterco-json/`, `dias-conteudo.csv`, tabela
   `DiaConteudo` como fonte de texto). A fonte é o **HTML/JSON bruto do site** + a análise.
7. **Padronize antes de acumular.** Use os vocabulários de [`MODELO-DADOS.md`](MODELO-DADOS.md);
   `variante` guarda a **fonte** (`missal|gradual|gradual_simplex`), nunca `opção N`.
8. **Checkpoint por `slug`.** Um `slug` só avança quando todos os itens e lacunas dele estiverem
   gravados. Atualize [`ESTADO.md`](ESTADO.md) no mesmo passo.
9. **Datas em UTC/ISO** (`AAAA-MM-DD`); textos de UI/docs em pt-BR; campos/slugs em inglês/slug.
10. **Nada de chute de tradução.** Divergência de redação entre fontes é registrada; escolha a fonte
    prioritária e anote a outra em `corroboracoes`.

---

## 4. Ordem de leitura para uma nova sessão de IA

1. [`regras/00-convencoes.md`](regras/00-convencoes.md) (convenções gerais da curadoria).
2. [`PLANO.md`](PLANO.md).
3. [`MODELO-DADOS.md`](MODELO-DADOS.md).
4. [`INSTRUCOES-IA.md`](INSTRUCOES-IA.md) e [`PROCESSO-CORRECAO.md`](PROCESSO-CORRECAO.md).
5. [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md).
6. [`regras/README.md`](regras/README.md) → docs de regra citados (especialmente o calendário
   Brasil e a seleção de leituras).
7. [`ESTADO.md`](ESTADO.md) → ponto de retomada.
8. [`fontes/README.md`](fontes/README.md) → fontes mapeadas e prioridade.

---

## 5. Fontes analisadas (Fase 1, 2026-10-30)

| Fonte | Papel |
|---|---|
| [Pocket Terço](fontes/pocketterco.md) | Base de texto já extraída. |
| [CDML/Música Litúrgica](fontes/cdml-musicaliturgica.md) | **Antífonas/orações e Comuns** (PT+LA), com regras de combinação/plural. |
| [Gradual Romano](fontes/gradual-romano.md) | **Antífonas do Gradual, referências e melodias/partituras**. |
| [Paulus](fontes/paulus.md) | **Leituras/evangelho/2ª leitura e formulários de Natal**. |
| [Hoje é dia de Liturgia](fontes/hoje-e-dia-de-liturgia.md) | **Texto completo da Missa** e leituras (secundária). |
| [GCatholic](fontes/gcatholic.md) | **Calendário/precedência** (já incorporado). |
| [Liturgia.pt — Lecionários](fontes/liturgia-pt-leccionarios.md) | **Fonte paralela de conferência** de leituras/salmo/aclimação/evangelho (PDF, pt-PT). **64 PDFs recebidos**; 3 amostras validadas; restante não lido; não substitui o texto CNBB/Brasil. |

Nenhuma foi descartada; a **matriz fonte × slot** está em [`fontes/README.md`](fontes/README.md) §2.
Prioridade definida em 2026-10-30: **PT é a base**; as demais confirmam/preenchem. Faltam apenas
fontes adicionais/confirmações de cobertura. O PT bruto está em
[`dados/fontes/pocketterco/`](dados/fontes/pocketterco/README.md).

---

## 6. Relação com o processo antigo

- **Canônico de trabalho (nesta pasta):** `dados/dias/*.json` + `dados/comuns/*.json`. É a base que
  será curada; não é o banco do sistema.
- **Relatórios do processo antigo:** `estado-atual/` (contexto histórico, não fonte).
- **Código do sistema (consulta):** `sistema/` (motor, APIs, schema, scripts).
- Quando a curadoria terminar e for validada, os JSONs de `dados/dias/` são convertidos/importados
  (ver [`IMPORTACAO.md`](IMPORTACAO.md)).

## 7. Convenção de caminhos

**Todos os caminhos citados nos documentos são relativos à raiz desta pasta**
(`curadoria-multifonte/`), mesmo quando o arquivo está em uma subpasta. Exemplos:

- `dados/dias/<slug>.json` (não `../dados/...`);
- `regras/01-calendario-liturgico-brasil.md`;
- `sistema/scripts/liturgia-view.ts`;
- `fontes/pocketterco.md`.

Isso vale para os textos e para os links Markdown. Não há dependência de nenhuma pasta externa:
as fontes brutas, as regras e o código de consulta estão aqui dentro.

---

## 8. O que o resultado final é (e não é)

**É:**

- **Um JSON por `slug` de dia litúrgico** (`dados/dias/<slug>.json`) e **um por Comum**
  (`dados/comuns/<slug>.json`), com conteúdo próprio/atribuído, proveniência, evidências e lacunas
  explícitas.
- Cobertura de **todos os `slugs` do dataset** (ou justificativa formal para os que não têm conteúdo
  próprio), incluindo os **Comuns** e os **formulários** (Vigília/Noite/Aurora/Dia).
- A base para o **motor montar a liturgia de qualquer data**: próprio do dia > Comum > herança
  (féria→domingo) > regras (Glória/Creio/Aleluia pascal).
- Um conjunto de **lacunas registradas** (`faltantes`) quando nenhuma fonte tem o texto; o sistema
  mostra o que existe e sinaliza o que falta — **sem inventar**.

**Não é:**

- Um arquivo por data civil. A unidade é o **dia litúrgico (`slug`)**; uma data pode ter vários dias
  e o motor resolve a precedência/merge.
- “100% dos slots preenchidos” a qualquer custo. Se a fonte não tem o texto, ele **não é inventado**;
  fica registrado como lacuna. O compromisso é **100% dos `slugs` cobertos ou justificados**.
- A importação para o banco. Isso é a **Fase B**, separada (`IMPORTACAO.md`/`MAPA-IMPORTACAO.md`),
  com backup/`--dry`, após a curadoria.

**Depois da curadoria** ainda faltam: importar para o banco (com as colunas novas), validar o motor
(precedência/herança/Comuns/Regra V/VI) e conferir a UI. Só então o sistema exibirá a liturgia
montada de qualquer data.
