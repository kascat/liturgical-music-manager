# Instruções para a IA — curadoria multifonte por dia litúrgico

> **Objetivo:** preencher/curar **um JSON por dia litúrgico** (`slug`) e por **Comum**, a partir de
> várias fontes, com análise e decisão feitas pela IA, **sem importar ao banco** até o final.
>
> **Para começar do zero**, use `COMECE-AQUI.md` e `PROMPT-INICIAL.md`.
>
> Este arquivo é o runbook. Leia também [`PLANO.md`](PLANO.md), [`PROCESSO-CORRECAO.md`](PROCESSO-CORRECAO.md),
> [`MODELO-DADOS.md`](MODELO-DADOS.md), [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md),
> [`fontes/README.md`](fontes/README.md) e [`regras/README.md`](regras/README.md).

---

## 0. Leitura obrigatória antes de começar

1. [`regras/00-convencoes.md`](regras/00-convencoes.md) — convenções gerais da curadoria.
2. [`PLANO.md`](PLANO.md) — fases, escopo e critério de pronto.
3. [`MODELO-DADOS.md`](MODELO-DADOS.md) — estrutura do JSON e vocabulários.
4. [`regras/01-calendario-liturgico-brasil.md`](regras/01-calendario-liturgico-brasil.md) — fonte de
   verdade das datas, precedência, transferências, antífonas (§8) e formulários (§9).
5. [`regras/03-selecao-leituras.md`](regras/03-selecao-leituras.md) — lecionários e árvore de
   decisão das leituras.
6. [`regras/04-arquitetura-conteudo.md`](regras/04-arquitetura-conteudo.md) — modelo alvo, Comuns,
   heranças e motor.
7. [`fontes/README.md`](fontes/README.md) + o mapeamento de cada fonte que você vai usar.
8. [`ESTADO.md`](ESTADO.md) — retomada.

> Se uma fonte ainda **não tem mapeamento** em `fontes/`, **não a use**: registre a pendência e
> peça o mapeamento. Não adivinhe seletores/estrutura.

---

## 1. Princípios (não violar)

1. **Unidade de análise = `slug`**, não data. A data serve para coletar e provar.
2. **Nada se perde.** Item no dia errado é **movido** com registro; nunca apagado.
3. **Toda associação precisa de evidência.** Sem evidência, marque `revisar`/`faltante` ou registre
   em `divergencias` — não invente.
4. **Texto integral só de fonte.** Não parafraseie, não complete oração/leitura "de cabeça".
5. **A IA decide, mas deixa rastro.** Cada item tem `fonte`, `fontes`, `evidencias`, `status`.
6. **Não sobrescreva às cegas.** Se o item já existe e confere, acrescente evidência; se diverge,
   decida (dimensão/variante/forma/tempo) ou registre conflito.
7. **Dimensão correta ou o item some na UI.** `ciclo` e `ferial` errados fazem a API filtrar e não
   exibir.
8. **`variante` = fonte.** Opção vai em `opcao`; forma em `forma`; contexto temporal em
   `contexto.tempo`; ad libitum em `uso`.
9. **Sem `null`.** Use `""`, `[]`, `0`.
10. **Checkpoint por `slug`.** Só avance quando o arquivo inteiro estiver gravado e validado.
11. **Não altere o banco do sistema.** Trabalhe somente em `dados/dias/` e `dados/comuns/`
    (a cópia de trabalho desta pasta).
12. **Não use o extrator antigo nem a tabela `DiaConteudo` como fonte de texto.**

---

## 2. Entradas e saídas

**Entradas**

- Dataset de dias: `dados/referencia/dias-liturgicos.csv` (fonte canônica de slugs/nomes/grau/cor/
  tempo/regra).
- Calendário/ocorrências: `dados/inventario/ocorrencias-por-slug.csv` (2018–2030) — use para saber
  **quando** e **com que dimensão** o `slug` ocorre, nunca para texto. O CSV já traz ciclo/ferial e
  `isTitulo`.
- Cópia de trabalho: `dados/dias/<slug>.json` (v2 atual ou v3 já iniciado) e `dados/comuns/`.
- Fontes brutas: `dados/fontes/<id>/...` + mapeamento em `fontes/<id>.md`.
- Regras: `regras/`.

**Saídas**

- `dados/dias/<slug>.json` v3 completo e validado.
- `dados/comuns/<slug>.json` v3 completo e validado.
- `dados/inventario/cobertura.csv` / worklist (quando a fase gerar).
- `ESTADO.md` atualizado.
- `PENDENCIAS.md` com dúvidas/bloqueios.
- Histórico de movimentações (no `historico` do arquivo e em `PENDENCIAS.md`).

---

## 3. Vocabulário operacional

- **Dia-título:** o dia litúrgico de **maior `ordemDestaque`** na data (o que o PT costuma pôr no
  `<h1>`).
- **Dia coexistente:** outro dia litúrgico que cai na mesma data (memória facultativa, santo,
  formulário).
- **Ocorrência:** uma data concreta em que o `slug` aparece (com seu ciclo/ferial).
- **Extensão (férias do TC):** a féria repete antífonas/orações do **domingo da mesma semana**;
  o link de melodia apontando para o domingo é indício forte.
- **Comum:** acervo genérico de antífonas/orações por categoria de santo (ver hierarquia).
- **Ad libitum:** opção livre (ex.: 7 Antífonas Eucarísticas Gerais), marcada em `uso`.
- **Formulário:** Missa distinta dentro da mesma celebração (Vigília/Noite/Aurora/Dia).

---

## 4. Pipeline por `slug` (passo a passo)

> Execute na ordem. Não pule a matriz esperada (§4.2): é ela que revela lacunas.

### 4.1 Carregar contexto

1. Leia a linha do `slug` em `dados/referencia/dias-liturgicos.csv`: nome, tipo, grau, cor, tempo,
   semana, regra.
2. Leia `dados/dias/<slug>.json` (se existir). Se não existir, crie a partir de
   [`_TEMPLATE-DIA.json`](_TEMPLATE-DIA.json) ou [`_TEMPLATE-COMUM.json`](_TEMPLATE-COMUM.json).
3. Liste as **ocorrências** do `slug` nos anos cobertos pelas fontes (data + ciclo + ferial +
   dia-título? + qual formulário). Use o motor/calendário ou relatório determinístico; **não**
   deduza de cabeça.
4. Verifique quais fontes têm aquelas datas e como acessá-las (mapeamento em `fontes/`).

### 4.1.1 Converter v2 → v3 (arquivos existentes)

Os **498 dias** em `dados/dias/` são uma cópia do canônico **v2**. Ao processar um `slug`, converta o
arquivo para o v3 (não crie um segundo arquivo):

1. **Topo:** adicione `schemaVersion`, `tipo`, `grau`, `cor`, `tempo`, `semanaSlug`, `categorias`,
   `nomeLiturgicoCurto`, `cobertura`, `faltantes`, `divergencias`, `historico` (o que já existir,
   preserve).
2. **Itens:** adicione `id`, `opcao` (use `0` se faltar), `uso` (`""`), `forma` (`""`),
   `contexto` (`{ "tempo": "", "nota": "" }`), `partitura` (`""`), `status` (`confirmado` ou
   `revisar`) e `fontes` (derive de `fonte` + `evidencias`; se vazio, `revisar`).
3. **Mídia:** se `observacao` contiver `video=<url>`/`melodia=<url>`, mova para `video`/`melodia` e
   limpe a observação (sem perder o texto restante).
4. **Cobertura:** preencha `slotsEsperados`/`dimensoesEsperadas` pela matriz de §4.2 e
   `slots`/`dimensões` preenchidos pelo que existe. `cobertura.status` inicial = `parcial` (ou
   `completo` se a matriz estiver coberta e validada).
5. **Não invente:** a conversão é estrutural; o conteúdo/dimensão continua o do v2 até você cruzar
   com as fontes. Marque `revisar` no que não foi reconferido.
6. **Valide** o arquivo convertido antes de seguir.

> A conversão pode ser feita por script (recomendado para o esqueleto) + IA para conferir/reclassificar.
> Nunca converta "no escuro" sem olhar a matriz esperada.

### 4.2 Montar a matriz esperada

Para o `slug`, liste o que **deveria** existir:

- **Slots esperados** (ver `MODELO-DADOS.md` §4.1): antecipa antífonas, coleta, leituras, salmo,
  aclamação, evangelho, ofertório, sobre as oferendas, comunhão, pós-comunhão, extras.
- **Dimensões:**
  - domingo/solenidade móvel: `ciclo` A/B/C nas leituras/salmo/evangelho/aclamação (e comunhão
    quando varia);
  - féria do Tempo Comum: `ferial` I/II na 1ª leitura **e** salmo;
  - tempos fortes/dias fixos: fixo (`*`);
  - formulários: um conjunto por formulário.
- **Variantes/opções:** missal × gradual × gradual_simplex; opções (`opcao`); longa/breve
  (`forma`); contexto de tempo.
- **Comuns:** se for santo, liste `categorias` candidatas e o Comum padrão provável.

Grave essa matriz em `cobertura.slotsEsperados`/`cobertura.dimensoesEsperadas`.

### 4.3 Coletar e ler as fontes

1. Para cada ocorrência, obtenha o texto da fonte no **dia correto** (confira o título/celebração).
2. Preserve o **texto integral** (incluindo rubricas/didascálias relevantes).
3. Anote a URL/data da consulta.
4. Se a fonte rotular "Dia/Noite/Vigília/Aurora", **não confie no rótulo**: confirme com o
   calendário/`slug` (ver `regras/01-calendario-liturgico-brasil.md` §9).
5. Se a fonte tiver mais de uma celebração no dia, separe por dia litúrgico (féria × santo ×
   formulário).

### 4.4 Determinar a associação (item → dia)

Aplique, nesta ordem:

1. **Dia-título:** maior precedência. Em geral o conteúdo principal vai para ele.
2. **Féria × memória/festa no mesmo dia:**
   - féria entrega **1ª leitura + salmo** (I/II) e **evangelho/aclamação** (fixos);
   - memória/festa entrega **antífonas e orações próprias**;
   - se a memória tiver **leitura própria**, ela substitui a da féria;
   - na dúvida, compare a mesma data em outro ano **sem** o santo: o que permanece é ferial.
3. **Solenidade/festa que assume o dia:** tudo vai para o `slug` dela; o dia suprimido não recebe
   conteúdo naquele ano.
4. **Domingo:** tudo para o `slug` do domingo, com `ciclo` A/B/C.
5. **Formulários:** associar ao `slug` do formulário correspondente (Vigília/Noite/Aurora/Dia), não
   ao rótulo do site.
6. **Extensão:** nas férias, antífonas/orações do domingo da semana podem ser repetidas — grave no
   `slug` da féria **ou** deixe para a herança de runtime (ver §5.4). Não duplique sem decidir.
7. **Comum:** textos genéricos não são "do santo"; vão para o Comum e o santo recebe
   `categorias` (ver §6).

### 4.5 Extrair e classificar cada item

Para cada bloco, preencha:

- `slot`/`tipo` (vocabulário de `MODELO-DADOS.md` §4.1);
- `ordem` (leitura/salmo/oração *i*; `0` nas antífonas/presidenciais; `8` na Epístola);
- `opcao` (alternativas dentro de `slot|variante|ordem`);
- `variante` (fonte: missal/gradual/gradual_simplex/`""`);
- `uso` (`ad_libitum` ou `""`);
- `forma` (`longa`/`breve`/`""`);
- `contexto.tempo` (quando o formulário muda por tempo);
- `ciclo`/`ferial` (tabela de `MODELO-DADOS.md` §4.6);
- `referencia`, `titulo`, `refrao`, `texto`, `textoLatim`, `video`, `melodia`, `partitura`;
- `fonte` principal + `fontes[]` com URL, data, resultado, confiança;
- `evidencias` (datas que provam);
- `status` (`confirmado`/`corroborado`/`conflito`/`revisar`);
- `observacao` (notas).

**Cuidados de extração**

- Evangelho **não** inclui o Creio; aclamação **não** fica colada na 2ª leitura.
- Aclamação: refrão em `refrao`, versículo em `texto`.
- Salmo: refrão em `refrao`, estrofes em `texto`.
- Antífonas do Missal e do Gradual são itens separados (`variante`).
- Referências: normalizar (`Sl`, não `SI`/`S1`; `Dn 3, 31…`, não `Dn 3. 31…`).
- Rubricas (ex.: Sexta-feira Santa sem antífona): gravar a rubrica em `texto` (é o que aparece).
- Preservar `(Nome)`/`(N.)` nos Comuns; não substituir.
- `textoLatim` só quando a fonte realmente trouxer latim.
- Não incluir ruído de UI (apoiadores, menus, botões, homilia, "Abstinência de carne" etc.).

### 4.6 Cruzar fontes e ocorrências

- Para cada item, procure a mesma informação em **outra fonte ou outra ocorrência** (outro ano com
  a mesma dimensão, ou o domingo no caso de extensão).
- Se **confere**, acrescente a data em `evidencias` e a entrada em `fontes[]` (`resultado:
  confere`) e marque `corroborado`.
- Se **diverge**, decida:
  - é **outra dimensão** (A/B/C, I/II)? → crie item separado;
  - é **outra forma** (longa/breve)? → `forma`;
  - é **outro contexto de tempo** (Pascal)? → `contexto.tempo`;
  - é **outra variante/opção** (missal × gradual, opção 1/2)? → `variante`/`opcao`;
  - é **erro de uma fonte**? → escolha a fonte prioritária (§5), registre em `divergencias`;
  - **não dá para decidir**? → `status: "conflito"` + `divergencias` aberta + `PENDENCIAS.md`.

### 4.7 Mesclar no arquivo do `slug`

- Se o item **não existe**, crie.
- Se **existe e confere**, acrescente evidência/fonte (não recrie).
- Se **existe e diverge legitimamente**, crie a variante/opção/forma/contexto.
- Se **existe e é de outro dia**, mova (ver §8).
- Se o item é **Comum/ad libitum**, garanta que está no arquivo do Comum e que o santo tem a
  `categoria` correspondente.

### 4.8 Registrar lacunas

Só registre `faltantes` depois de consultar **todas as fontes mapeadas** para aquele slot/dimensão
e de seguir a ordem de busca/desambiguação de [`PROCESSO-CORRECAO.md`](PROCESSO-CORRECAO.md) §3.0
(PT → outras fontes → cruzar datas/anos do mesmo `slug`).
Cada lacuna deve dizer o que falta, quais fontes foram consultadas, quais datas foram tentadas e o
status (`sem-fonte`, `pendente`, `nao-existe`, `suprimido`).

### 4.9 Validar e gravar

1. Rode as validações de [`CONTROLE-QUALIDADE.md`](CONTROLE-QUALIDADE.md) (checklist + script, se
   disponível).
2. Corrija o que for erro; trie avisos.
3. Grave o arquivo **completo** (não deixe estado parcial).
4. Atualize [`ESTADO.md`](ESTADO.md) (e marker, se adotado).

---

## 5. Regras de decisão (resumo aplicável)

> A fonte de verdade é `regras/01-calendario-liturgico-brasil.md` e `regras/03-selecao-leituras.md`. Aqui está o que a IA precisa aplicar no dia a dia.

### 5.1 Ciclo A/B/C

- Começa no **1º Domingo do Advento**; dezembro pertence ao ciclo do **ano litúrgico seguinte**.
- Use o **ano em que o ciclo termina**: resto 1 = A (Mateus), 2 = B (Marcos + João 6), 0 = C (Lucas).
- Aplica-se a domingos/solenidades móveis (leituras, salmo, evangelho, aclamação; comunhão quando
  varia).
- **Não** aplique A/B/C a férias de tempos fortes nem a dias fixos.

### 5.2 Ferial I/II

- Só **férias do Tempo Comum** (2ª–sáb), na **1ª leitura e salmo**; o resto é `*`.
- Paridade do **ano civil** em que a data ocorre.
- Confirme por outra ocorrência de paridade diferente: a 1ª leitura/salmo deve mudar; o evangelho
  deve coincidir.

### 5.3 Precedência e coexistência

- Solenidade/festa > memória > féria; o dia-título é o de maior `ordemDestaque`.
- Memória em tempo forte (Advento/Quaresma) pode ser **facultativa** e não assumir o dia.
- Domingos e solenidades de preceito assumem o dia inteiro.
- Transferências (ex.: São Pedro e Paulo, Assunção, Ascensão, Epifania) seguem `regras/01-calendario-liturgico-brasil.md` §3/§7.
- Memória/festa no domingo: o domingo permanece o título; o santo pode aparecer como coexistente
  (ver `regras/09-verificacao-cnbb-pocketterco.md`).

### 5.4 Extensão (féria → domingo)

- Nas férias do TC, antífonas/orações podem ser as do **domingo da mesma semana**.
- No modelo alvo, a herança é feita em **runtime** por `slot|variante` (Regra I). Portanto:
  - se o texto da féria **é exatamente** o do domingo, avalie **remover** da féria e deixar herdar
    (o dono já deduplicou 1.500 itens no canônico atual);
  - se a féria tem **variante própria** (ex.: gradual diferente), mantenha-a no `slug` da féria;
  - o link de melodia apontando para o domingo é indício de extensão.
- **Leituras/salmo/aclamação/evangelho não herdam** — são sempre do dia.

### 5.5 Comuns e santos

- Um santo pode ter **várias categorias**; guarde todas em `categorias`.
- O Comum **padrão** é calculado em runtime pela hierarquia oficial:
  `nossa-senhora > martires > pastores > doutores > virgens > santos-santas`.
- Próprio do santo > Comum; se faltar um slot, cai no Comum (não na féria).
- Antífonas/orações genéricas **não** devem ficar no arquivo do santo: vão para o Comum.
- Vários santos no mesmo dia com o **mesmo Comum**: o Comum é usado uma vez; nomes concatenados e
  orações no plural **em runtime** (não altere o texto-base agora; ver `regras/06-comuns-multiplos-santos.md`).
- Antífonas **ad libitum** (7 Eucarísticas etc.) ficam em `comum-geral-tempo-comum` com
  `uso: "ad_libitum"`.
- **Regras do Missal para Comuns** (combinação de antífonas/orações, singular/plural, Aleluia pascal,
  dois santos): ver `regras/15-comuns-regras-missal.md`.

### 5.6 Formulários (Vigília/Noite/Aurora/Dia)

- São `slugs` distintos; não misture.
- O rótulo do site não é confiável: confirme pelo calendário/`regras/01-calendario-liturgico-brasil.md` §9.
- Ex.: 24/12 "Missa da Noite" → `natal-noite`; "Missa da Vigília" → `natal-vigilia`; "Aurora" →
  `natal-aurora`; "Dia" (féria do Advento) → `adv-d24` (conferir o ano!).
- Se a fonte não traz o formulário, registre `formulario-ausente`/`faltante` e busque outra fonte.

### 5.7 Vigília Pascal e Semana Santa

- Vigília Pascal é `quar-s6-sab` (única missa do Sábado Santo).
- Estrutura: 7 leituras + orações + salmos/cânticos (Ex 15, Is 12, Dn 3), Epístola (Rm 6),
  evangelho (varia A/B/C), Exulte/bênção do fogo/extras.
- Cânticos usam `canto_i` (`tipo: canto`), não `salmo_i`.
- `oracao_i` é a oração **após** a leitura/salmo *i*.
- Não force A/B/C nas 7 leituras (fixas), só no evangelho.

### 5.8 Regras dinâmicas de exibição

- **Aleluia Pascal:** nos 50 dias da Páscoa, antífonas terminam com "Aleluia"; fora, o Aleluia é
  omitido (salvo se fizer parte do texto bíblico). Se o **texto-base** já difere por ser pascal,
  use `contexto.tempo: "pascal"` em vez de inventar variante.
- **Glória:** domingo, solenidade e festa (com exceções já implementadas no sistema).
- **Creio:** domingo e solenidade; memórias/férias omitem.
- Essas regras são do **motor/UI**; não altere o texto-base para simular o resultado, salvo quando a
  fonte realmente traga o texto com/sem Aleluia. Ver [`CONTROLE-QUALIDADE.md`](CONTROLE-QUALIDADE.md).

### 5.9 Advento 17–24/12 e Natal

- De 17 a 24/12 as leituras são **por data** (não por semana).
- Oitava de Natal e dias antes/depois da Epifania têm regras próprias (por data ou dia da semana);
  ver `regras/01-calendario-liturgico-brasil.md` §1 e `estado-atual/PENDENCIAS-PT.md` (#13/#14).
- Nessas faixas, o canônico por `slug` pode ser ambíguo; registre em `divergencias`/`observacao` e
  busque confirmação em mais de um ano/fonte.

---

## 6. Prioridade das fontes e conflitos

> A prioridade oficial será definida pelo dono em `fontes/`. Até lá, use a ordem provisória abaixo
> **e registre** que é provisória.

| Prioridade | Fonte | Uso |
|---|---|---|
| 0 | Missal Romano / Gradual / Leccionário (texto oficial) | Verdade doutrinal e rubricas. |
| 1 | Pocket Terço (PT) | Base de texto mantida e completa; pode ter erros/omissões. |
| 2 | CDML/Música Litúrgica | **Antífonas/orações e Comuns** (PT+LA), com regras de combinação/plural. |
| 3 | Gradual Romano | Antífonas do Gradual, referências e melodias/partituras (texto público pode estar mascarado). |
| 4 | Paulus | Leituras/evangelho/2ª leitura e formulários de Natal (Noite/Aurora/Dia); **sem** antífonas/orações. |
| 5 | Hoje é dia de Liturgia | Texto completo da Missa e leituras para conferência; cobertura irregular e sem latim. |
| — | GCatholic | **Calendário/precedência/coexistência** (não é texto). |
| — | API `liturgia-diaria` | Apoio/comparação; não confiável sozinha. |

### 6.1 Matriz rápida fonte × slot

- **Antífonas (entrada/comunhão)**: PT → CDML → Hoje é dia; **Gradual** para a versão do Gradual.
- **Antífona do ofertório**: PT (Gradual) → **Gradual Romano** → CDML/Hoje.
- **Coleta / sobre as oferendas / pós-comunhão**: PT → **CDML** → Hoje é dia.
- **Leituras / salmo / evangelho / 2ª leitura**: PT → **Paulus** → Hoje é dia; **Liturgia.pt** para conferência (pt-PT, cobertura parcial).
- **Aclamação**: PT → Paulus (versículo) → Hoje é dia; **Liturgia.pt** (ALELUIA/refrão) para conferência.
- **Comuns**: `dados/comuns` + **CDML** (7 Comuns) + regras; PT.
- **Formulários**: PT → **Paulus** (Natal Noite/Aurora/Dia) → CDML/Hoje.
- **Latim**: PT → **CDML** → Gradual (quando visível).
- **Melodia/partitura**: PT (`melodia`) → **Gradual Romano**.
- **Calendário/precedência**: dataset/`Calendario` → **GCatholic**.

### 6.1.1 Liturgia.pt (lecionários pt-PT)

- Usar apenas como **conferência/estrutura** de leituras/salmo/aclimação/evangelho; é **pt-PT**
  (Portugal), não CNBB/Brasil. Não substitua o texto do PT/CNBB sem aprovação do dono.
- Priorize celebrações **universais** (domingos, férias, solenidades do calendário romano geral).
  Para datas/transferências **específicas do Brasil**, confira o calendário e não use às cegas.
- A extração dos PDFs é limpa (`pdftotext -layout`), mas traz cabeçalhos/rodapés e quebras de linha;
  a IA deve ler e estruturar. Ver `fontes/liturgia-pt-leccionarios.md`.

### 6.2 Dois santos / combinação de Comuns

- **Mesmo Comum**: use o Comum **uma vez**, com os nomes concatenados e plural em runtime (Regra V).
  O CDML confirma que os textos do Comum podem ser usados no plural e que antífonas/orações do mesmo
  Comum podem ser combinadas.
- **Comuns diferentes**: prevalece o maior grau/próprio; o outro pode ser comemorado/omitido. Não
  concatene leituras; use o lecionário do dia de maior prioridade.
- **Formulário próprio combinado**: só use se o Missal/fonte o trouxer; registre como variante/item.
  Não presuma que exista.
- Detalhes: [`regras/15-comuns-regras-missal.md`](regras/15-comuns-regras-missal.md).

Regras de conflito:

1. **Não sobrescreva** o texto de uma fonte prioritária por uma secundária sem evidência.
2. Redação diferente com **mesma origem bíblica** pode ser tradução/edição: registre as duas em
   `fontes[]` e escolha a prioritária.
3. **Referência bíblica divergente** é conflito real: decida pela regra litúrgica + maioria das
   ocorrências, registre.
4. Erros óbvios da fonte (typo de sigla, `SI`→`Sl`, referência com pontos) podem ser corrigidos;
   anote em `observacao`/`divergencias`.
5. Se não houver como decidir, **não escolha no escuro**: `status: "conflito"` + `divergencias`
   aberta + `PENDENCIAS.md`.

---

## 7. Evidências e proveniência

- `evidencias`: datas `AAAA-MM-DD` que **provam** o item. Comece pela data que o gerou; acrescente
  cada ocorrência/fonte que confirmar. Sem duplicar, em ordem.
- Um item **não** é confirmado só porque "parece igual": precisa de ocorrência/fonte.
- `fontes[]`: registre **todas** as fontes consultadas para aquele item (principal + corroborações),
  com URL, data, resultado, confiança.
- `fonte`: id da fonte principal (compatibilidade com o importador).
- `status`: use `corroborado` só quando houver ≥ 2 fontes e ocorrências independentes.

---

## 8. Reclassificação: mover conteúdo (nada se perde)

Quando ficar provado que um texto é de **outro dia**:

1. Reúna a evidência (outro ano, outra fonte, título, melodia, comparação com o domingo/Comum).
2. **Remova** do `slug` atual e **adicione** no `slug` correto, com dimensão/variante/evidências
   corretas.
3. O conteúdo que estava no destino e for substituído também deve ser analisado: descubra de onde é
   e mova (ou mantenha, se for repetição legítima).
4. Registre no `historico` dos arquivos envolvidos e em `PENDENCIAS.md` (tabela de movimentações):
   data, item, de `slug`, para `slug`, motivo, status.
5. Sem evidência suficiente: **não mova**; registre em `PENDENCIAS.md` (abertas) o item e onde está.

---

## 9. Lacunas

- Lacuna só existe após consultar **todas** as fontes mapeadas para aquele slot/dimensão e cruzar
  outras datas/anos do mesmo `slug` (ver `PROCESSO-CORRECAO.md` §3.0).
- Registre em `faltantes[]` com `fontesConsultadas`, `datasConsultadas`, `status`.
- Se a dimensão **não ocorre** nas datas cobertas (ex.: domingo suprimido), use
  `status: "nao-existe"`/`"suprimido"` e explique.
- Se a fonte não tem aquele formulário, use `formulario-ausente` na cobertura e registre o formulário
  em `faltantes`.
- **Não** preencha lacuna com texto de outro dia/Comum "parecido" sem evidência.

---

## 10. Comuns

- Arquivos em `dados/comuns/<slug>.json`.
- O conteúdo não é "do santo": é da categoria. Marcadores `(Nome)`/`(N.)` permanecem.
- `categorias` no dia lista **todos** os Comuns aplicáveis (array), sem `categoria_padrao`.
- Antífonas/orações genéricas encontradas num santo devem ser **movidas** para o Comum e o santo
  passa a referenciá-lo por `categorias`.
- Antífonas gerais do Tempo Comum/ad libitum ficam em `comum-geral-tempo-comum` com `uso`.
- Ver `regras/05-comuns-hierarquia.md`, `regras/06-comuns-multiplos-santos.md` e `regras/08-antifonas-ad-libitum.md`.

---

## 11. Validação obrigatória antes de gravar

> A correção de associações erradas segue o processo detalhado em [`PROCESSO-CORRECAO.md`](PROCESSO-CORRECAO.md).

Checklist mínimo (detalhes em [`CONTROLE-QUALIDADE.md`](CONTROLE-QUALIDADE.md)):

- [ ] `schemaVersion`, `slug`, `nome`, `atualizadoEm` presentes.
- [ ] `cobertura` coerente (status, dimensões esperadas × preenchidas).
- [ ] Nenhum `null`; arrays/strings no tipo certo.
- [ ] Nenhuma chave lógica duplicada (`slug|ciclo|ferial|slot|variante|ordem|opcao` [+ forma/contexto]).
- [ ] Todo item tem `slot`, `tipo`, `ordem`, `opcao`, `variante`, `uso`, `ciclo`, `ferial`,
      `fonte`, `fontes`, `evidencias`, `status`.
- [ ] Evangelho **não** contém o Creio; aclamação separada; salmo com refrão.
- [ ] Referências com "cara" de livro bíblico e formato normalizado.
- [ ] Nada de ruído de UI/homilia.
- [ ] `faltantes`/`divergencias` com status e descrição.
- [ ] Itens movidos registrados no `historico`/`PENDENCIAS.md`.

---

## 12. Lotes, paralelismo e retomada

- **Lote sugerido:** 20–50 `slugs` por sessão (ajuste ao contexto disponível). A unidade é o `slug`
  inteiro.
- **Modo subagentes:** o orquestrador divide `slugs` **disjuntos**; cada subagente grava **somente**
  os arquivos dos seus `slugs` e **não** edita `ESTADO.md`/`PENDENCIAS.md` (o orquestrador agrega).
- **Checkpoint:** ao concluir um `slug`, gravar `_progresso/<slug>.json` com
  `{ "slug", "status", "itens", "faltantes", "atualizadoEm" }` (opcional, mas recomendado em modo
  paralelo).
- **Retomada:** `ESTADO.md` (`proxima_slug`/`ultimo_slug`) + markers. Um `slug` só conta como feito
  se o arquivo estiver completo e validado.
- **Nunca** reprocessar um `slug` completo só para "conferir" fora de uma rodada de QA.

---

## 13. Ledger (`ESTADO.md`)

Atualize no mesmo passo em que gravar o arquivo:

```md
## Estado
- fase: 5
- ultimo_slug: tc-s27-dom
- proximo_slug: tc-s28-dom
- slugs_concluidos: 42
- slugs_total: 505
- atualizado_em: 2026-10-29
```

- A ordem dos `slugs` é definida pelo orquestrador (ex.: por tempo/semana ou por prioridade de
  lacuna). Registre a ordem.
- `PENDENCIAS.md` é do orquestrador/dono; subagentes registram dúvidas no próprio JSON
  (`observacao`/`divergencias`/`faltantes`).

---

## 14. Antipadrões (não fazer)

- Usar `new Date()`/fuso local para decidir dimensão; use UTC/ISO.
- Colocar `opção N`, `breve`, `longa`, `(Tempo Pascal)` em `variante`.
- Criar item sem `ciclo`/`ferial` corretos (o item some na API).
- Duplicar na féria o que o domingo já tem (quando a herança de runtime resolve).
- Deixar texto de Comum no arquivo do santo.
- Preencher lacuna com texto de outro dia "por semelhança".
- Usar o extrator antigo/tabela `DiaConteudo` como fonte.
- Importar/alterar o banco durante a curadoria.
- Apagar item sem registrar a movimentação.
- Inventar latim, referência ou rubrica.
- Deixar `null` ou chave ausente obrigatória.

---

## 15. Entrega final

Ao terminar um lote:

1. Validar todos os arquivos gravados.
2. Atualizar `ESTADO.md` e `PENDENCIAS.md`.
3. Resumir no log: `slugs` concluídos, itens criados/movidos, lacunas, conflitos.
4. Não importar. A importação é uma etapa separada ([`IMPORTACAO.md`](IMPORTACAO.md)), com backup e
   `--dry`.

---

## 16. Comandos úteis (quando os scripts existirem)

```bash
# contexto de uma data (dias candidatos, dimensões) — processo antigo, útil como referência
npx tsx sistema/scripts/liturgia-info.ts --data AAAA-MM-DD --texto

# todas as ocorrências de um slug nos anos — referência
npx tsx sistema/scripts/liturgia-info.ts --slug <slug> --texto

# visão de leitura de um HTML do PT
npx tsx sistema/scripts/liturgia-view.ts --data AAAA-MM-DD

# validador atual (v2) — adaptar para v3
npx tsx sistema/scripts/liturgia-validar-conteudo.ts

# import atual (NÃO rodar agora)
npx tsx sistema/scripts/importar-dia-conteudo.ts --dry
```

> Se o Prisma local falhar por engine, rode dentro do container de dev. Scripts de leitura do PT
> (`liturgia-view`) não usam banco.
