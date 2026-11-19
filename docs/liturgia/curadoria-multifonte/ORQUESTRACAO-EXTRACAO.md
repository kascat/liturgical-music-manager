# Orquestração da extração de dados litúrgicos

> **Divisão de trabalho:** esta sessão entrega o **inventário das fontes** e a
> **orquestração da extração**. A **outra IA** executa a coleta/curadoria por
> `slug`, em lotes, com tempo suficiente para varrer tudo. O objetivo final é a
> **liturgia completa**: todos os dias litúrgicos, todos os slots esperados e todas
> as **versões de antífonas devidamente associadas** (Missal, Gradual, Simples,
> opções, ciclos, férias, formulários e Comuns).
>
> Este documento é operacional. As regras de decisão continuam em
> [`PLANO.md`](PLANO.md), [`INSTRUCOES-IA.md`](INSTRUCOES-IA.md),
> [`PROCESSO-CORRECAO.md`](PROCESSO-CORRECAO.md), [`MODELO-DADOS.md`](MODELO-DADOS.md)
> e [`regras/`](regras/README.md). O contrato de dados está em
> [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md).

## 1. Ideia central

1. **Unidade de trabalho = `slug`** (dia litúrgico), não data. A data serve para
   coletar e provar; o arquivo final é por `slug`.
2. **Nada se perde:** item no dia errado é movido com registro; nunca apagado.
3. **Toda associação precisa de evidência:** outra data/ano, outra fonte, título,
   melodia, regra. Sem evidência: `revisar`/`faltante`/`divergencia`.
4. **A IA decide; o script só apoia** (coleta, inventário, validação, relatórios).
5. **Fonte não é verdade absoluta:** o PT é a base atual; as demais confirmam,
   preenchem e divergem. Toda divergência é registrada.
6. **Execução longa:** lotes de 10–30 `slugs`, checkpoint por `slug`, arquivo
   completo ou nada. A outra IA pode rodar em várias sessões; o ledger é a
   retomada.
7. **Busca e desambiguação:** PT primeiro → outras fontes → se não houver, `faltantes`/
   `PENDENCIAS.md` (com fontes/datas). Data com mais de um dia litúrgico: separar por
   dia-título/coexistentes e cruzar outras datas/anos do mesmo `slug` (o que repete é
   estável/ferial/próprio; o que só aparece em certos anos/ciclos é próprio/variante; o
   que aparece em anos sem o santo é ferial). Detalhes em `PROCESSO-CORRECAO.md` §3.0.

## 2. Inventário das fontes

| id | Tipo | O que tem | Melhor uso | Limitações |
|---|---|---|---|---|
| `pocketterco` | HTML local (2.148 arquivos) | Textos diários, antífonas, orações, leituras por referência, extras. | Base atual de texto. | Erros/omissões; sem latim; nem todos os dias/anos. |
| `cdml-musicaliturgica` | Google Sites | Antífonas/orações PT+LA, 7 Comuns, **O Rito da Missa** (Ordinário com opções), seções IGMR/Estudo. | Complemento principal de antífonas/orações/Comuns; base para textos fixos do Ordinário. | Cobertura parcial do Próprio; site não oficial; pode não refletir ajustes recentes da CNBB; extração perde estrutura. |
| `gradual-romano` | Site colaborativo | Antífonas do Gradual, referências, melodias/partituras. | Variante `gradual`/`gradual_simplex`, melodia/partitura. | Texto público pode estar mascarado; cobertura variável. |
| `paulus` | Site editorial | Leituras, evangelho, 2ª leitura, formulários de Natal. | Conferência/preenchimento de leituras. | Sem antífonas/orações/latim; cobertura por data do ano corrente. |
| `hoje-e-dia-de-liturgia` | Blog WordPress | Texto completo da Missa, antífonas/orações, **IGMR completa em ~402 posts**, **Rito da Missa (~106 posts)**, estudo. | Fonte secundária de conferência e camada explicativa; IGMR em pt-BR. | Blog, não oficial; cobertura irregular; data do post ≠ data litúrgica; posts podem repetir/omitir. |
| `gcatholic` | Calendário (já incorporado) | Datas, precedência, coexistência. | Calendário/precedência. | Sem texto. |
| `igmr-sinopse` | PDF local (112 pp.) | IGMR nas 3 edições típicas, 3 colunas, pt-PT; 3ª edição nn. 1–399. | **Referência normativa de rubricas/estrutura**; pastoral da música. | Não é Missal/Lecionário; pt-PT; sinopse, não edição oficial isolada. |
| `liturgia-pt-leccionarios` | PDFs (pt-PT) | **64 PDFs (~31 MB)**: Preliminares, Dominical A/B/C, Ferial (tempos fortes, anos ímpares/pares), Santoral (meses/Comuns), Missas rituais/votivas/defuntos/diversas, Virgem Santa Maria. 3 amostras extraídas/validadas; restante **não lido**. | **Conferência/estrutura** de leituras/salmo/aclimação/evangelho; referências; formas longa/breve. | pt-PT (não CNBB); cobertura por arquivo, mas não validada; processar por volume; licença. |
| `missal-oficial` (pendente) | Missal/CNBB | Textos fixos do Ordinário, opções, rubricas atualizadas. | **Fonte normativa dos textos fixos**. | Ainda não disponível/validado; licença. |

> Regra: **não usar tudo indiscriminadamente**. Usar cada fonte para o que ela
> cobre, com prioridade e proveniência. A matriz fonte × slot está em
> [`fontes/README.md`](fontes/README.md).

> **Cantos (módulo separado):** a fonte inicial é o **Hinário Católico**
> (`fontes/hinario-catolico.md`). O catálogo/sugestões de cantos **não** entram no
> `DiaConteudo`; seguem o modelo/processo em [`cantos/`](cantos/README.md) e o mapeamento
> `Canto`/`Link`/`CantoDia` em [`cantos/MAPEAMENTO-BANCO-CANTOS.md`](cantos/MAPEAMENTO-BANCO-CANTOS.md).
> A associação canto × dia é decidida pela IA por referência bíblica/celebração/momento, não por
> script.

## 3. O que precisa ser extraído

### 3.1 Dias litúrgicos

- Todos os `slugs` de `dados/referencia/dias-liturgicos.csv` (fixos, móveis,
  estruturais e Comuns).
- Para cada `slug`: a **matriz esperada** de slots × dimensões
  (`slotsEsperados`/`dimensoesEsperadas`).
- Dimensões: `ciclo` A/B/C; `ferial` I/II; formulários (Vigília/Noite/Aurora/Dia);
  `forma` longa/breve; `contexto.tempo`; `uso` ad libitum.
- Evidências: datas de ocorrência em `dados/inventario/ocorrencias-por-slug.csv`.

### 3.2 Antífonas (foco do pedido)

Para cada dia/Comum, extrair e associar:

- **`antifona_entrada`**: Missal (`variante="missal"`), Gradual
  (`variante="gradual"`), Simples (`variante="gradual_simplex"`) quando houver.
- **`antifona_ofertorio`**: Missal/Gradual, com latim quando a fonte trouxer.
- **`antifona_comunhao`**: Missal/Gradual/Simples, com opções.
- **`opcao`**: alternativas dentro do mesmo slot/variante/ordem.
- **`forma`**: longa/breve quando a fonte distinguir.
- **`contexto.tempo`**: variação por tempo (ex.: Pascal).
- **`uso="ad_libitum"`**: antífonas e opções livres.
- **`melodia`/`partitura`**: URL/arquivo quando o Gradual fornecer.
- **`textoLatim`**: só quando a fonte realmente trouxer latim.
- **Comuns**: antífonas/orações genéricas ficam no Comum; o santo recebe
  `categorias` e usa o Comum por fallback. Não duplicar no santo.

### 3.3 Orações, leituras e demais slots

- `coleta`, `sobre_oferendas`, `apos_comunhao`, `primeira_leitura`,
  `salmo_1`/`salmo_2`, `segunda_leitura`, `aclamacao`, `evangelho`, `sequencia`,
  `extra`.
- Referências bíblicas normalizadas; texto integral; refrão de salmo/aclamação.
- Rubricas relevantes (ex.: Sexta-feira Santa sem antífona) preservadas em `texto`.

### 3.4 Comuns e categorias

- Os 7 Comuns (Dedicação, Nossa Senhora, Mártires, Pastores, Doutores, Virgens,
  Santos e Santas) e suas opções.
- `categorias` para cada santo, com hierarquia/fallback.
- Regras de combinação/plural (dois santos, mesmo Comum) em
  [`regras/15-comuns-regras-missal.md`](regras/15-comuns-regras-missal.md).

### 3.5 Ordinário da Missa e instruções

- **Ordinário da Missa** (textos fixos e opções): fonte semente `cdml` “O Rito da
  Missa”; validação obrigatória contra o **Missal oficial**.
- **IGMR**: rubricas/estrutura; fonte `igmr-sinopse` + série IGMR do
  `hoje-e-dia-de-liturgia`.
- **Pastoral da música**: regras por momento/tempo/ministerio; ver
  [`regras/16-pastoral-musica.md`](regras/16-pastoral-musica.md).

### 3.6 Como extrair por fonte (resumo operacional)

- **`pocketterco`** (local): `dados/fontes/pocketterco/html/` + `manifesto-html.csv`.
  Parsear HTML; usar o manifesto para achar a data. Não buscar fora da pasta.
- **`cdml-musicaliturgica`** (online): base `https://sites.google.com/view/musicaliturgica/`.
  Seções: `.../missal-romano/o-rito-da-missa`, Próprio do Tempo/Santos, Formulários
  Comuns, Missas Rituais/Votivas/Defuntos, IGMR/Estudo. Google Sites é pesado:
  preservar URL, usar navegador/leitor quando necessário e conferir o PDF completo
  linkado na página. Não confiar em extração que perca links/estrutura.
- **`gradual-romano`** (online): base `https://gradualromano.com.br/`; busca
  `.../busca?q=<celebração>`. Extrair antífonas/referências; texto pode estar
  mascarado; melodias/partituras são o principal.
- **`paulus`** (online): `https://www.paulus.com.br/portal/liturgia-diaria/` e
  páginas de formulário (`missa-da-noite`, `missa-da-aurora-2`, `missa-do-dia`);
  usar “O Domingo” como conferência. Páginas por dia do mês/ano corrente; conferir
  celebração/ano antes de usar.
- **`hinario-catolico`** (online, **cantos**): `https://hinariocatolico.com.br/indice-biblico.html`;
  itens `li.it` com `data-f`, título, celebração, letra, links para Oficina/vozes/PDFs. Usar para o
  catálogo de cantos e sugestões por dia; metadados/links (licença). Ver `cantos/`.
- **`liturgia-pt-leccionarios`** (PDFs, pt-PT): **64 PDFs** recebidos (`bruto/`), cobrindo toda a
  coleção; **3 amostras** extraídas/validadas com `pdftotext -layout`; o restante **não foi lido**.
  Processar **um volume por vez** e comparar com PT/CNBB. Ver
  `fontes/liturgia-pt-leccionarios.md`, `dados/fontes/liturgia-pt-leccionarios/inventario.md` e
  `.../estrutura.md`.
- **`hoje-e-dia-de-liturgia`** (online): base
  `https://hojeediadeliturgia.wordpress.com/`; celebrar por título/celebração, não
  pela data do post. Série IGMR: buscar `?s=IGMR` (~402 posts); categoria
  **Rito da Missa** (~106 posts); `Orações` e `Você Sabia que…`.
- **`gcatholic`** (local/online): dataset em
  `dados/referencia/calendario-gcatholic/`; página anual
  `https://gcatholic.org/calendar/AAAA/BR-pt` e iCal `.../AAAA-pt-BR.ics?v=3`.
  Usar só calendário/precedência.
- **`igmr-sinopse`** (local): `dados/fontes/igmr-sinopse/bruto/IGMR_Sinopse.pdf`
  (112 pp., 3 edições). Extrair com `pdftotext -layout` para preservar colunas;
  a coluna da direita é a 3ª edição. Usar para rubricas/estrutura, não para textos
  diários.
- **`missal-oficial`** (pendente): obter edição atual da CNBB/licenciada; usar para
  validar textos fixos, opções e ajustes do Ordinário. Até lá, o CDML é semente.


## 4. Regras de associação das antífonas

1. **Chave lógica:** `slug + ciclo + ferial + slot + variante + ordem + opcao`
   (+ `forma`/`contexto.tempo` quando distinguirem).
2. **Missal ≠ Gradual:** são itens separados, não substituir um pelo outro.
   `variante` guarda a fonte (`missal`, `gradual`, `gradual_simplex`).
3. **Opções:** `opcao=0` principal; `1,2…` alternativas. Nunca usar “opção 2” em
   `variante`.
4. **Forma:** longa/breve vai em `forma`, não em `variante`.
5. **Tempo:** variação pascal/outra vai em `contexto.tempo`.
6. **Ad libitum:** vai em `uso`, não em `variante`.
7. **Dia-título × coexistente:** associar ao `slug` correto; usar precedência e
   transferências de `regras/01-calendario-liturgico-brasil.md`.
8. **Féria × domingo:** a féria pode repetir antífonas/orações do domingo; decidir
   entre gravar no `slug` da féria ou deixar para a herança de runtime. Não
   duplicar sem decisão.
9. **Comum:** antífona genérica não é “do santo”; fica no Comum, com
   `categorias` no santo.
10. **Dois santos/mesmo Comum:** usar o Comum uma vez; plural em runtime; não
    duplicar.
11. **Formulários:** separar Vigília/Noite/Aurora/Dia no `slug` do formulário;
    não confiar no rótulo do site.
12. **Evidência:** toda associação com `fontes[]`, URL/data e `evidencias` (datas
    que provam). Divergência não é apagada; vai para `divergencias`.
13. **Sem invenção:** se nenhuma fonte tiver, registrar em `faltantes` após
    consultar todas as fontes mapeadas.

## 5. Fila de extração (jobs)

A fila está em [`dados/inventario/fila-extracao.csv`](dados/inventario/fila-extracao.csv).
Ela é **orientativa**: a IA pode dividir/reordenar, mas deve manter o vínculo
job → fonte → alvo → saída → checkpoint.

Prioridade sugerida:

1. **Inventário/cobertura** de todos os `slugs` (determinístico) — base para saber
   o que falta.
2. **PT base** (local): converter/auditar v2→v3 e preencher slots.
3. **CDML**: antífonas/orações/Comuns + “O Rito da Missa” + IGMR/Estudo.
4. **Gradual**: antífonas do Gradual/melodias.
5. **Paulus**: leituras/formulários.
6. **Hoje é dia**: conferência/Missa completa + IGMR + Rito da Missa.
7. **IGMR sinopse**: rubricas/pastoral da música.
8. **GCatholic**: calendário/precedência.
9. **Missal oficial**: validação dos textos fixos (quando disponível).
10. **Associação/cruzamento/validação** por `slug`.

## 6. Protocolo de execução longa

### Fase 0 — Inventário e cobertura (antes de extrair)

- Gerar/atualizar `dados/inventario/cobertura.csv` e worklist por `slug`.
- Para cada `slug`, calcular a matriz esperada (slots × dimensões).
- Identificar lacunas prováveis e fontes candidatas.
- **Não** decidir conteúdo nesta fase.

### Fase 1 — Coleta bruta (determinística)

- Coletar HTML/JSON/PDF por fonte e por data/ocorrência.
- Preservar bruto + URL + data + hash/manifesto.
- Normalizar só o mínimo (encoding, NBSP, scripts/menus).
- Não usar parser antigo como fonte; ele é oráculo de diff.

### Fase 2 — Extração/classificação (IA)

- Por `slug`, ler as fontes, extrair texto integral, classificar slots/dimensões.
- Aplicar as regras de associação (§4).
- Registrar proveniência/evidências/status.
- Movimentar itens; nunca apagar.

### Fase 3 — Cruzamento e associação

- Cruzar fontes/ocorrências; corroborar ou registrar divergência.
- Resolver variantes/opções/forma/contexto.
- Vincular Comuns/categorias.
- Preencher `faltantes` só após consultar todas as fontes.

### Fase 4 — Validação

- Validador determinístico v3 (schema, duplicatas, `null`, chaves, truncamento).
- Matriz de conflitos e alertas.
- Amostra estratificada (domingos A/B/C, férias I/II, santos, Comuns,
  formulários, Vigília Pascal, dois santos).
- `CONTROLE-QUALIDADE.md`.

### Fase 5 — Handoff

- `ESTADO.md` atualizado; `_progresso/<slug>.json` (se adotado).
- Relatório do lote: concluídos, movidos, lacunas, conflitos, próximo `slug`.
- Atualizar `PENDENCIAS.md`.

### Checkpoints e retomada

- Lote de **10–30 `slugs`**; um `slug` por vez; nunca deixar pela metade.
- Checkpoint por `slug` em `ESTADO.md` e, se adotado, `_progresso/<slug>.json`.
- Se a sessão cair, retomar pelo ledger; não reprocessar concluído (salvo QA).
- Registrar contagens antes/depois para detectar perda.

## 7. Estrutura de armazenamento

| Caminho | Uso |
|---|---|
| `dados/fontes/<id>/bruto/` | Bruto coletado (ignorado pelo git quando grande). |
| `dados/fontes/<id>/amostras/` | Amostras/fixtures pequenas. |
| `dados/fontes/<id>/manifesto*` | Índice de coletas (URL, data, bytes/hash). |
| `dados/dias/<slug>.json` | Conteúdo curado do dia (v3). |
| `dados/comuns/<slug>.json` | Conteúdo do Comum. |
| `dados/inventario/` | Cobertura, ocorrências, correções, fila. |
| `_progresso/<slug>.json` | Checkpoint (opcional). |
| `fontes/<id>.md` | Mapeamento/extrato da fonte. |
| `regras/` | Regras de decisão. |

## 8. Critérios de “liturgia completa”

- [ ] Todos os `slugs` do dataset com JSON v3, ou lacuna justificada.
- [ ] Matriz esperada coberta (slots × dimensões) ou `faltantes` explícito.
- [ ] Todas as **antífonas** com `variante` correta (missal/gradual/simplex),
      `opcao`, `forma`, `contexto` e `uso` quando aplicável.
- [ ] Comuns vinculados; `categorias` corretas; plural/combinação.
- [ ] Formulários separados; ciclos A/B/C e ferial I/II corretos.
- [ ] Todo item com `fonte`, `fontes[]`, `evidencias`, `status`.
- [ ] Nenhum texto perdido; movimentações registradas.
- [ ] Divergências registradas/resolvidas.
- [ ] Validador v3: 0 erros; avisos triados.
- [ ] `ESTADO.md` e `PENDENCIAS.md` atualizados.

## 9. Primeiro lote sugerido para a IA executora

Seguir [`PROCESSO-CORRECAO.md`](PROCESSO-CORRECAO.md) §2 e [`PLANO.md`](PLANO.md) §5:

1. Inventário/cobertura inicial.
2. Dias com múltiplas liturgias (féria + memória/festa; dois santos; formulário).
3. Dias novos do PT (`worklist-novos-pt.csv`).
4. Santos/memórias com leituras ferais ou textos genéricos.
5. Férias do TC com suspeita de extensão/Comum.
6. Comuns e `categorias`.
7. Formulários e Vigília Pascal.
8. Demais.

## 10. Riscos e decisões pendentes

- **Edição oficial do Missal/CNBB**: obter/validar; sem ela, os textos fixos e as
  antífonas do Missal ficam como “semente” (CDML) e não como norma.
- **Licença**: texto integral da IGMR/Missal; usar edição licenciada para
  armazenar/publicar.
- **CDML desatualizado**: não assumir que reflete ajustes recentes; conferir.
- **Disponibilidade online**: sites podem bloquear/mudar; preservar bruto e
  registrar falhas.
- **Data do post ≠ data litúrgica**: associar por celebração/slug, não pela data.
- **Duplicação féria×domingo**: decidir herança × próprio; não duplicar.
- **Numeração IGMR**: usar a 3ª edição (399) e conferir referências.

## 11. Como retomar

1. Ler `ESTADO.md` (`ultimo_slug`/`proximo_slug`, contagens).
2. Ler `dados/inventario/fila-extracao.csv` e `cobertura.csv`.
3. Ver `_progresso/` (se adotado).
4. Continuar pelo próximo job/slug; não reprocessar concluído sem QA.
5. Ao final do lote, atualizar `ESTADO.md`, `PENDENCIAS.md` e relatório.


## 12. Handoff para a importação (Fase B)

Quando o dono disser **“o processo foi concluído, quero puxar para o sistema”**, a
sessão de importação deve:

1. Ler `ESTADO.md`, `CONTROLE-QUALIDADE.md`, `MAPA-IMPORTACAO.md`, `IMPORTACAO.md`
   e `MODELO-INSTRUCOES.md`.
2. Confirmar os critérios de pronto:
   - todos os `slugs` com JSON v3 (ou lacuna justificada);
   - validador v3 com 0 erros;
   - antífonas com `variante`/`opcao`/`forma`/`contexto`/`uso` corretos;
   - `fontes[]`/`evidencias`/`status` presentes;
   - instruções (`dados/instrucoes/`) válidas, se forem importadas nesta fase.
3. Fazer **backup do banco** antes de qualquer migration.
4. Criar/aplicar as migrations das colunas novas (`forma`, `contextoTempo`,
   `video`, `melodia`, `partitura`, `nomeLiturgicoCurto`; e a tabela de instruções,
   se aprovada).
5. Rodar o validador e o importador em `--dry`; conferir contagens.
6. Rodar `--commit` apenas com `--dry` limpo.
7. Conferir API/UI e os casos de teste (`CONTROLE-QUALIDADE.md`).
8. Atualizar `ESTADO.md`, `PENDENCIAS.md` e o relatório final.

**Não** reextrair/alterar conteúdo durante a importação. Se um JSON estiver
inválido, voltar para a curadoria e registrar a pendência.
