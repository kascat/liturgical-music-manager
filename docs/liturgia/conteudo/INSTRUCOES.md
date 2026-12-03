# Extração da liturgia do Pocket Terço por IA — instrução de execução

> **Objetivo:** popular a liturgia de **cada dia litúrgico** (leituras, salmos/cânticos,
> aclamação, antífonas, orações, extras) a partir dos HTMLs do **Pocket Terço** (PT), com
> **análise e decisão 100% feita pela IA**, dia a dia — **não** por script automático.
>
> Este arquivo é **autossuficiente**: uma sessão nova deve ler só ele (+ os docs de regras
> citados em §0) e conseguir **continuar de onde parou** consultando o
> [`PROGRESSO.md`](PROGRESSO.md).

**Status:** **em andamento** (iniciado em 09/10/2026). Retomada em
[`PROGRESSO.md`](PROGRESSO.md) → `proxima_data`.
**Direção:** do mais recente (**2026-09-29**) para o mais antigo (**2021-01-01**).
**Lote:** **500 dias** (em sessão nova, com contexto limpo, o lote grande rende; pode-se
executar vários lotes). A unidade de análise continua sendo **1 dia** (ver §10).

---

## 0. Leitura obrigatória antes de começar

1. [`AGENTS.md`](../../../AGENTS.md) — regras de ouro, convenções.
2. [`docs/calendario-liturgico-brasil.md`](../../calendario-liturgico-brasil.md) — **fonte de
   verdade** das datas/regras (atenção §§4, 8 antífonas, 9 formulários).
3. [`docs/liturgia/regras gerais de seleção da liturgia diaria`](../regras%20gerais%20de%20seleção%20da%20liturgia%20diaria)
   — lecionários e árvore de decisão.
4. Este arquivo e o [`PROGRESSO.md`](PROGRESSO.md).

---

## 1. Princípios (não violar)

1. **100% IA, do zero.** NÃO abrir `data/liturgia/conteudo/pocketterco-json/` nem
   `docs/liturgia/dias-conteudo.csv` como fonte: são o resultado do extrator **antigo por
   script**, que tem erros conhecidos. A fonte é sempre o **HTML** e a **inteligência**.
   Aqueles arquivos ficam só como histórico.
2. **Um arquivo canônico por dia litúrgico** (`slug`), versionado em
   `docs/liturgia/conteudo/dias/<slug>.json`. Ele **acumula** o que os vários anos/HTMLs provaram
   sobre aquele dia.
3. **Nada de BD durante a extração.** A importação para `DiaConteudo` é uma etapa **final**
   (§11). Aqui só se monta o canônico em `docs/`.
4. **Na dúvida, não invente.** Registre em `observacao` (do item) e/ou em `divergencias` (do
   dia) e siga. Melhor um campo vazio/criterioso do que um texto errado.
5. **Sem sobrescrever às cegas.** Quando o mesmo `slot` já existir no `<slug>.json` vindo de
   outro ano, **compare**: se confere, ok; se difere, decida se é variação de ciclo/ferial,
   revisão de redação (guarde a mais recente e anote) ou divergência real (registre).
6. **Toda data processada** atualiza o [`PROGRESSO.md`](PROGRESSO.md) **no mesmo passo** em
   que o `<slug>.json` é gravado (assim uma sessão interrompida retoma exatamente de onde parou).
7. **Extensível, sem quebrar.** Só **acrescente** chaves ao JSON — **nunca remova**. Nem todos
   os arquivos terão todas as chaves (ex.: `video`/`melodia` e futuras). Ao criar uma chave
   nova, registre-a em [`CHAVES.md`](CHAVES.md) e processe sempre **tolerando ausência**
   (default `""`/`null`/`[]`). Nunca reprocesse um HTML só para "não perder" algo que já podia
   estar no JSON — por isso preservamos tudo na primeira leitura.
8. **NADA do Pocket Terço se perde.** Se um item foi vinculado ao dia errado e será
   atualizado/substituído, ele **não é descartado**: descobrimos a qual **dia litúrgico** ele
   pertence e **movemos** para o `<slug>.json` correto (com as dimensões certas). Toda
   reclassificação é registrada em [`PENDENCIAS.md`](PENDENCIAS.md) → *Movimentações*. Se
   **faltarem evidências** (não há dias do PT em outros anos para comparar — comum quando a
   data tem **mais de um dia litúrgico** no ano), **não** mexa no escuro: anote o item e o dia
   em que **estava/está** associado em *Abertas*, para ajuste posterior.

---

## 2. Diretórios e artefatos

| Papel | Caminho | Versionado |
|---|---|---|
| Fonte (HTML `<main>` do PT) | `data/liturgia/conteudo/pocketterco-html/YYYY-MM-DD.html` | não (gitignored) |
| **Canônico por dia** (fonte única do import) | `docs/liturgia/conteudo/dias/<slug>.json` | **sim** |
| Meta (instruções/ledger) | `docs/liturgia/conteudo/*.md` + `_TEMPLATE.json` + `_progresso/` | **sim** |
| Ledger de progresso | `docs/liturgia/conteudo/PROGRESSO.md` | **sim** |
| Pendências/dúvidas | `docs/liturgia/conteudo/PENDENCIAS.md` | **sim** |
| Mapeamento de chaves | `docs/liturgia/conteudo/CHAVES.md` | **sim** |
| Template | `docs/liturgia/conteudo/_TEMPLATE.json` | sim |
| Agregado/import (futuro) | `docs/liturgia/dias-conteudo.csv` + `dias-conteudo-textos.json` | sim |

> **Organização:** os **JSONs de dia** ficam isolados em `docs/liturgia/conteudo/dias/`; no
> nível de `docs/liturgia/conteudo/` ficam apenas os **arquivos de organização** (instruções,
> ledger, pendências, chaves, template e `_progresso/`). Ao citar o canônico, use sempre
> `docs/liturgia/conteudo/dias/<slug>.json`.

Os HTMLs disponíveis cobrem **2021-01-01 → 2026-12-05** (2.165 arquivos). A extração começa do
fim e caminha para trás.

### 2.1 Fonte local × atualização online (obrigatório)

> Há **dois espelhos locais** do HTML do PT (o mesmo conteúdo, para não depender de internet):
> `data/liturgia/conteudo/pocketterco-html/` (usado pelos scripts) e
> `docs/liturgia/curadoria-multifonte/dados/fontes/pocketterco/html/` (pasta portátil).
> O índice fica em `.../fontes/pocketterco/manifesto-html.csv`.

1. **Para datas já cobertas pela fonte local** (`manifesto-html.csv`), leia o HTML local. Não
   precisa acessar o site.
2. **Para datas atuais/novas que ainda não existem localmente**, busque **atualizado no site**
   do Pocket Terço (`https://pocketterco.com.br/liturgia/DD/MM/AAAA`) e **salve o HTML
   localmente antes de extrair** (nos dois espelhos acima), atualizando o manifesto. Nunca
   extraia “de memória” nem use conteúdo de outra data/ano como substituto.
   ```bash
   # baixa só o que falta e mantém o formato <main> (pula existentes)
   npx tsx docs/liturgia/curadoria-multifonte/sistema/scripts/coletar-pocketterco.ts \
     --de AAAA-MM-DD --ate AAAA-MM-DD
   # depois copie os novos HTMLs de data/ para docs/liturgia/curadoria-multifonte/dados/fontes/pocketterco/html/
   # e regenere o manifesto (data,arquivo,bytes)
   ```
3. **A busca online é complemento**, não substitui a conferência das fontes locais já mapeadas
   (Lecionários pt-PT, Missal, Gradual, Comum) — ver §16.2.

---

## 3. Formato canônico de um dia (`docs/liturgia/conteudo/dias/<slug>.json`)

```jsonc
{
  "slug": "tc-s27-dom",
  "nome": "Domingo da 27ª Semana do Tempo Comum",
  "atualizadoEm": "2026-10-09",
  "itens": [
    {
      "slot": "antifona_entrada",   // identificador semântico (ver §3.1)
      "tipo": "antifona_entrada",   // classe de conteúdo (ver §3.1)
      "ordem": 0,                    // ordinal (exibição/associação; 0 quando não se aplica)
      "variante": "missal",          // missal|gradual|longa|breve|opção 1|opção 2|''
      "ciclo": "*",                  // A|B|C|*
      "ferial": "*",                 // I|II|*
      "referencia": "Cf. Est 4, 17",
      "titulo": "Antífona de entrada",
      "refrao": "",                  // só salmo
      "texto": "…",                  // vernáculo
      "textoLatim": "",              // latim (antífonas gradual/ofertório)
      "video": "",                   // (salmo) URL do vídeo do salmo
      "melodia": "",                 // (antífona) URL da melodia/partitura (Gradual)
      "fonte": "pocketterco",
      "evidencias": ["2026-10-04", "2023-10-08"], // datas que provaram este item
      "observacao": ""
    }
    // …
  ],
  "divergencias": [
    { "data": "2023-10-08", "slot": "evangelho", "descricao": "PT traz o Creio colado; desmembrado." }
  ]
}
```

Regras do item:
- **`evidencias`** = datas (AAAA-MM-DD) que **provam** o item. Começa com a data que o gerou;
  ao processar/consultar o **mesmo dia litúrgico em outro ano** e o item **bater** (mesmo
  `slot`/`ciclo`/`ferial`/`variante` + conteúdo/referência compatíveis), **acrescenta-se a nova
  data** à lista — **na hora**, mesmo que aquele outro ano ainda **não** tenha sido "varrido"
  pelo sweep. Ao final, `evidencias` reúne **todas** as datas que provaram o item (a base + as
  comparadas), **sem duplicar e em ordem**. Quando a outra data for processada como base, ela
  **já deve constar** ali (senão, é adicionada então).
  Serve para provar que o item é estável (fixo) e para confirmar a dimensão (A/B/C; I/II). Se o
  conteúdo **divergir**, **não** é o mesmo item → vira outra `variante` (ex.: A/B/C, I/II,
  `opção N`) ou `divergencia` — e a **outra data vai para a variante/evidência dela**, não para
  este item.
- **`slot`** = papel litúrgico (único dentro de `(ciclo, ferial, variante)`); é a **chave de
  mesclagem** em runtime.
- **`tipo`** = classe (para agrupar/filtrar/validar).
- **`ordem`** = número ordinal (1ª/2ª leitura; salmo/cântico/oração *i*). **Mantido** porque a
  exibição e o pareamento leitura↔salmo da Vigília dependem dele.
- **`video`** (opcional, **salmo**) = URL do vídeo (`iframe` logo após o salmo). Preservar
  para não precisar reprocessar o HTML.
- **`melodia`** (opcional, **antífona**) = URL das "Sugestões de melodia"
  (`gradualromano.com.br/a/<slug>-{entrada|ofertorio|comunhao}-*`). Em **férias**, o link
  aponta para o **domingo da semana** → prova da **regra da extensão**.
- **`refrao`**: no **salmo** é o refrão; na **aclamação** é o refrão (`Aleluia, Aleluia,
  Aleluia.` no Tempo Comum; na **Quaresma** `Louvor e glória a ti, Senhor…` / `Glória a
  Cristo, Palavra eterna do Pai, que é amor!`, etc.), ficando o **versículo em `texto`**.
- **Sentinela `*`** em `ciclo`/`ferial` = "serve a todos / não varia" (string vazia quebraria
  o índice único no SQLite; nunca use `null`).

### 3.1 Vocabulário de `slot` → `tipo` (canônico)

| `slot` | `tipo` | `ordem` | Observação |
|---|---|---|---|
| `antifona_entrada` | `antifona_entrada` | 0 | 2 linhas: `variante=missal` e `gradual` |
| `antifona_ofertorio` | `antifona_ofertorio` | 0 | latim em `textoLatim` |
| `antifona_comunhao` | `antifona_comunhao` | 0 | 2 linhas: `missal` e `gradual` |
| `coleta` | `coleta` | 0 | |
| `sobre_oferendas` | `sobre_oferendas` | 0 | |
| `apos_comunhao` | `apos_comunhao` | 0 | |
| `primeira_leitura` | `leitura` | 1 | |
| `segunda_leitura` | `leitura` | 2 | |
| `terceira_leitura` … `setima_leitura` | `leitura` | 3…7 | Vigília Pascal |
| `epistola` | `leitura` | 8 | Vigília Pascal (Rm 6) |
| `salmo_1` … `salmo_7` | `salmo` | 1…7 | `refrao` + estrofes em `texto` |
| `canto_1` … | `canto` | 1… | cânticos (Ex 15; Is 12; Dn 3) |
| `sequencia` | `sequencia` | 0 | |
| `aclamacao` | `aclamacao` | 0 | verso + `referencia` |
| `evangelho` | `evangelho` | 0 | |
| `oracao_1` … `oracao_7` | `oracao` | 1…7 | oração após a leitura *i* (Vigília) |
| `extra_<nome>` | `extra` | 0 | Exulte, bênção do fogo, anúncio da Páscoa… |

> **Por que `canto` e `oracao` separados:** na Vigília Pascal alguns "salmos" são **cânticos**
> (Ex 15; Is 12; Dn 3) e há uma **oração após cada leitura**. Representá-los como `salmo`
> seria errado. Este vocabulário é o que faltava no modelo anterior.

---

## 4. Regras de dimensão (`ciclo` A/B/C e `ferial` I/II)

`ciclo` = `anoLiturgico(data)` (começa no Advento). `ferial` = paridade do **ano civil**
(`anoParImpar`). O helper `scripts/liturgia-info.ts` já devolve os dois para a data.

| Situação | `ciclo` | `ferial` |
|---|---|---|
| Solenidade / festa / memória (conteúdo próprio) | `*` | `*` |
| Domingo/solenidade: 1ª e 2ª leitura, salmo, evangelho, aclamação | `A`/`B`/`C` | `*` |
| Domingo: antífona da comunhão (só no **Advento/Quaresma**) | `A`/`B`/`C` | `*` |
| Domingo: entrada, coleta, sobre as oferendas, depois da comunhão | `*` | `*` |
| Féria de 2ª–sáb do **Tempo Comum**: 1ª leitura **e salmo** | `*` | `I`/`II` |
| Féria: evangelho, aclamação, antífonas, orações | `*` | `*` |
| Féria dos **tempos fortes** (Advento/Natal/Quaresma/Páscoa) | `*` | `*` (fixo por dia/semana) |
| Advento 17–24/12 (`adv-d17…d24`) | `*` | `*` |
| Formulários de Missa (Vigília/Noite/Aurora/Dia) | `*` | `*` |

Pontos finos:
- Nas **férias do Tempo Comum**, só a **1ª leitura e o salmo** variam por I/II; o restante é `*`.
- **Confirmar por outro ano**: ao reprocessar o mesmo `slug` num ano de paridade diferente,
  o 1º item deve diferir (prova de que é I/II) e o evangelho deve coincidir.
- **Natal e Páscoa** não usam I/II (fixos por data/semana).

---

## 5. Regras de associação item → dia

Antes de associar, rode:
`npx tsx scripts/liturgia-info.ts --data AAAA-MM-DD --texto`
Ele lista os dias do sistema naquela data, já ordenados por `ordemDestaque` (prioridade).

1. **Dia-título** = maior `ordemDestaque`. Em geral o `<h1>` do PT corresponde a ele.
2. **Féria (estrutural) + memória/festa no mesmo dia de semana:**
   - Férial entrega **1ª leitura + salmo** (I/II) e o **evangelho/aclamação** (fixos).
   - A memória/festa entrega **antífonas e orações** (próprias) e, **se tiver leitura própria**,
     ela **substitui** a da féria.
   - Na prática: grave as leituras ferais no `slug` da féria e o próprio no `slug` do santo.
     A mesclagem em runtime (§11) resolve por prioridade.
3. **Solenidade/festa que assume o dia** (inclusive em domingo): tudo vai para o `slug` dela;
   o dia suprimido **não recebe conteúdo naquele ano** (é o correto).
4. **Domingo:** tudo para o `slug` do domingo com `ciclo` A/B/C (ver §4).
5. **Formulários de Missa** (H1 "Missa da Noite/Vigília/Aurora/Dia"): associar ao **slug do
   formulário** correspondente — ex.: 24/12 "Noite" → `natal-noite`; "Missa da Manhã" →
   `adv-d24`. **Não** confiar no rótulo; conferir com o calendário (`liturgia-info`).
6. **Regra da extensão:** nas férias, o PT **repete as antífonas do domingo anterior**. Isso
   está **correto**; grave no `slug` da féria (duplicado).
7. **Comum dos santos:** quando a antífona/oração for genérica (aparece em vários santos),
   marque em `observacao` (`provável Comum`) — **não** é tratado agora (fase 2).

---

## 5.1 Validação cruzada por dia litúrgico (recomendada)

O sweep é **por data** (o ledger avança data a data), mas a **consistência** se prova por
**dia litúrgico** (`slug`) ao longo dos anos.

- Use `npx tsx scripts/liturgia-info.ts --slug <slug> --texto` para listar **todas as datas**
  (2021–2026) em que aquele dia aparece, com **ciclo** e **paridade** de cada uma.
- **Férias do Tempo Comum**: a **1ª leitura + salmo** vêm em **I/II** (par/ímpar). Reúna as
  ocorrências de paridades diferentes; se uma ocorrência estiver **suprimida** por santo, pule.
  O resto (evangelho, aclamação, antífonas, orações) normalmente é `*`.
- **Domingos/solenidades móveis**: reúna as ocorrências para preencher **A/B/C**.
- **Féria × santo**: se a **mesma leitura** aparece no `slug` da féria em anos com **santos
  diferentes**, ela é **ferial**. Se só aparece na data do santo, é **própria**. As antífonas/
  orações seguem a mesma lógica (e a **regra da extensão**: em férias, o **link de melodia**
  aponta para o **domingo da semana** → são do domingo).
- Esse cruzamento pode ser feito **na hora** (consulta ao HTML de outro ano) ou pelo que já
  estiver acumulado no `<slug>.json`. Toda data que **provar** o item entra em `evidencias`
  **no momento da confirmação** (não espere o sweep chegar nela).
- **Importante (ledger):** a consulta a outro ano é **apoio** — só conta como "data
  processada" (e avança o `proxima_data`) a data do sweep. Uma data conta como processada se
  ela constar no **Diário** do [`PROGRESSO.md`](PROGRESSO.md).
- **Sem arquivo por data:** a associação mora **só** no `<slug>.json`. Reclassificar um item =
  editar **apenas** os `<slug>.json` envolvidos (nunca há um "espelho por data" a atualizar).

## 5.2 Reclassificação: mover conteúdo entre dias (nada se perde)

Ao cruzar anos (ou ao rever um item), pode ficar provado que um texto (leitura, salmo, antífona,
oração…) **não é daquele dia** e sim de **outro** (ex.: um trecho que na verdade é da féria e
não do santo; ou de uma memória que só aparece em outros anos). Nesse caso:

1. **Reúna a evidência** com as datas necessárias (`--slug`, HTML de outros anos, melodia,
   título) e conclua **de qual dia** o item é.
2. **Mova** o item: **remova** do `<slug>` atual e **adicione** no `<slug>` correto, com as
   dimensões (`ciclo`/`ferial`) e `evidencias` corretas.
3. **O item substituído não se perde:** o conteúdo que estava no destino (que será trocado)
   também deve ser **analisado** — descubra de qual dia ele é e **mova-o** para lá (ou, se for
   duplicação da extensão/repetição legítima, mantenha).
4. **Registre a movimentação** em [`PENDENCIAS.md`](PENDENCIAS.md) → *Movimentações*
   (`data`, `item`, `de slug`, `para slug`, `motivo`, `status`).
5. **Faltou evidência?** Não mova no escuro. Anote em *Abertas* o **item** e o **dia em que
   está/estava associado**, para resolver quando houver os dias do PT necessários (casos comuns
   quando a data tem **mais de um dia litúrgico** no mesmo ano).

> As movimentações podem alterar dias **já processados** — isso é esperado; o canônico é
> acumulativo e o `PROGRESSO.md` (Diário) registra o que foi tocado.

## 6. Procedimento por data (passo a passo)

Para cada `YYYY-MM-DD`, do mais recente para trás:

1. **Contexto:** rodar `npx tsx scripts/liturgia-info.ts --data YYYY-MM-DD --texto`.
2. **Ler o dia** com `npx tsx scripts/liturgia-view.ts --data YYYY-MM-DD` (visão de leitura:
   remove **só** ruído de UI — "Apoiadores", nav/calendário do topo, botões, links, scripts,
   Homilia — e preserva todos os rótulos e textos litúrgicos). Alternativa: ler o HTML
   `data/liturgia/conteudo/pocketterco-html/YYYY-MM-DD.html`. Identificar: `<h1>` (celebração)
   e os blocos (antífonas, coleta, leituras, salmo, aclamação, evangelho, ofertório, sobre as
   oferendas, comunhão, depois da comunhão, extras).
3. **Extrair os itens** com o vocabulário de §3.1 (texto **integral**, vernáculo e latim).
4. **Decidir a associação** conforme §5 e as dimensões de §4.
5. **Atualizar cada `<slug>.json`** atingido (merge criterioso, §1.5): se o item **já existe**
   e confere, **acrescente a data em `evidencias`**; se **não existe**, crie (com a data); se
   **diverge**, crie uma nova `variante`/`divergencia`.
6. **Registrar dúvidas/erros da fonte** em [`PENDENCIAS.md`](PENDENCIAS.md) (§6.1).
7. **Atualizar o `PROGRESSO.md`** (§9) e seguir para a data anterior. No **Diário**, uma linha
   por data com os `slugs` atingidos e o **`<h1>` do PT** (para flagrar divergência de título).

> Uma data pode **atingir mais de um** `<slug>.json` (féria + memória + formulário). É normal.

### 6.1 Dúvidas, erros da fonte e como registrar

- **A IA resolve sozinha** quando dá para decidir com segurança (ex.: um typo da fonte
  confirmado por outra passagem/variante): resolve, e **registra** em `PENDENCIAS.md` (seção
  "Registradas/resolvidas") que houve aquele detalhe.
- **A IA não consegue decidir** (dúvida litúrgica real, divergência entre anos, erro que muda
  o sentido): adiciona em `PENDENCIAS.md` (seção "Abertas") com `status: ⬜ aberta`, explica e
  **segue** — será resolvido no cruzamento/2ª API. **Pergunte ao dono** só se o item **travar**
  o andamento.
- Ao resolver depois: **não apague** — mude para `✅ resolvida` e anote a decisão.
- Sirvam para os **dois tamanhos**: pequenos detalhes (typo de sigla, pontuação) e erros
  grandes (texto/referência trocados). Exemplos já registrados: `SI`→`Sl` (2026-09-29) e o
  formato de referência com pontos (2026-09-28).

---

## 7. Armadilhas conhecidas (do extrator antigo — conferir sempre)

- **Evangelho × Profissão de Fé (Creio):** no domingo o Creio vem logo após o Evangelho; o
  texto do Evangelho **termina** em "…Palavra da Salvação." (ou "Glória a vós, Senhor.").
  **Não** incluir o Creio no `texto` do evangelho.
- **2ª leitura × Aclamação:** a aclamação ("Aleluia, Aleluia!") pode aparecer colada no fim da
  leitura anterior; separe.
- **Referências múltiplas na antífona (gradual):** o PT pode trazer 2 referências no mesmo
  parágrafo (uma no meio, `(Cf. MR: …)`, e outra no fim, `(Cf. LH: …)`). Capture **as duas**
  (ex.: `referencia = "Cf. MR: Est 4, 17; Cf. LH: Sl 118, 1"`) ou registre na `observacao`.
- **Vigília Pascal:** ver §8 — não é uma leitura "1ª/2ª/3ª" simples.
- **Ruído de UI:** lista "Apoiadores do Pocket Terço", botões, iframes de vídeo,
  "Graças a Deus", "Palavra do Senhor", "O Senhor esteja convosco…", rótulos "Missal"/
  "Gradual"/"Sugestões de melodia". O vídeo do salmo vai para `observacao` como `video=<url>`.
- **Capitulares:** `V isão`/`I rmãos` — preservar sem inserir espaço indevido.
- **NBSP/`&nbsp;`** → espaço; `\r` → remover.
- **Vídeo do salmo e melodia das antífonas**: capturar os URLs (chaves `video` e `melodia`);
  o helper `liturgia-view` já os mostra como `[VÍDEO: …]` / `Sugestões de melodia [LINK: …]`.
- **Aclamação**: o refrão vai em `refrao` e o versículo em `texto` (não juntar os dois em
  `texto`).
- **Rubricas/didascálias da fonte** (ex.: Sexta-feira Santa — sem Antífona de Entrada, sem
  oração Sobre as Oferendas e sem Antífona da Comunhão): o PT traz um **texto entre parênteses**
  no lugar do conteúdo. Gravar esse texto em **`texto`** (é o que aparece na tela), **não** só em
  `observacao` (que não é exibida).

### 7.1 Delimitação de textos — contaminação por seções vizinhas (obrigatório)

> **A extração/importação é decisão da IA, não cópia automática.** Scripts podem ajudar, mas
> cada texto deve ser lido, delimitado e conferido (primeiro/último trecho) antes de gravar.
> Relatório da revisão (resolvida em 2026-12-03): [`REVISAO-TEXTOS-3-IMPORTACOES.md`](REVISAO-TEXTOS-3-IMPORTACOES.md).

1. **Leitura/Evangelho:** o texto termina no fecho da fonte (“Palavra do Senhor.” nas leituras;
   “Palavra da salvação.” / “Glória a vós, Senhor.” no Evangelho). **Remover tudo depois**:
   aclamação seguinte, `ALELUIA`, `Repete-se`, `Bendito seja Deus…`, `Refrão`, `℟`/`℣`,
   cabeçalhos de página (`EVANGELHO 561`, `LEITURA I`, `NO TEMPO PASCAL`), números.
   - **Evangelho × Aclamação:** a aclamação (ex.: 2Cor 1,3-4) pode vir logo após o Evangelho;
     **não** faz parte dele.
2. **Salmo:** `refrao` = refrão; `texto` = somente as estrofes. Remover do `texto` o `(R. …)`,
   “Refrão:”, “Ou:” e cabeçalhos.
3. **Aclamação:** `refrao` = “Aleluia…” (ou “Louvor e glória a ti…” na Quaresma); `texto` =
   versículo. Remover “Refrão”/“Repete-se” do `texto`.
4. **Nunca** copiar a seção seguinte (salmo, aclamação, próxima leitura) para o `texto`.
5. **Conferir nos dois lugares** (canônico `docs/.../dias` e trabalho `data/.../dias`) e, se
   houver dúvida, registrar em `observacao`/`divergencias`.
6. **Caso conhecido (34ª semana, pt-PT):** em `santa-catarina…` o `evangelho` veio com a
   aclamação “Bendito seja Deus, Pai de misericórdia…” colada após “Palavra da salvação.”;
   `santa-cecilia…`/`sao-columbano…` têm cabeçalhos `EVANGELHO 561/635`; os salmos/aclamações
   dos 5 arquivos da 34ª semana têm `(R. …)`/“Refrão”/“Ou:” no `texto`.

---

## 8. Vigília Pascal e Semana Santa

- Hoje a Vigília Pascal **é o dia** `quar-s6-sab` ("Sábado Santo — Vigília Pascal"), a **única
  missa** do Sábado Santo (ver `mapSlugsPorData` no motor). **Decisão:** manter `quar-s6-sab`
  (não criar slug novo, para não mexer no cálculo do calendário). O conteúdo é gravado nele.
- Estrutura própria (usar os slots especiais):
  `primeira_leitura`…`setima_leitura` (+ `oracao_1`…`oracao_7` após cada uma), `salmo_i` **ou**
  `canto_i` (Ex 15; Is 12; Dn 3), depois do Glória: `epistola` (Rm 6) e `evangelho`.
  O **Exulte** e a **bênção do fogo** vão como `extra_<nome>`.
- Não force `ciclo` A/B/C para as 7 leituras (são fixas); o **evangelho** da Vigília varia por
  A/B/C (Mt/Mc/Lc) — confirmar nos anos.

---

## 9. Ledger (`PROGRESSO.md`) e retomada

O ledger tem uma seção **máquina-legível** no topo (chave: valor) que a IA **atualiza ao fim de
cada data**:

```md
## Estado
- ultima_data_processada: 2026-09-29
- proxima_data: 2026-09-28
- etapa: 1
- dias_processados: 1
- atualizado_em: 2026-10-09
```

Regras:
- `proxima_data` é a **única** forma de retomar: leia-a e continue a partir dela
  (retomada **contígua**). `dias_processados` é o total acumulado.
- **Checkpoint por dia** (obrigatório): um dia só avança quando está 100% concluído, com os
  `<slug>.json` gravados **e** o marker `_progresso/<data>.json` escrito (ver **§15**). Isso
  torna a retomada segura mesmo se a sessão for interrompida (limite de modelo gratuito,
  fim de créditos, queda).
- Quando `proxima_data` for anterior a `2021-01-01`, a extração terminou.
- No **Diário**, registre **cada data** quando o lote for pequeno; em **lotes grandes**
  (500), pode registrar **faixas** + as datas notáveis (celebridades, opções, formulários,
  dúvidas). O essencial para retomar é `proxima_data` + `dias_processados`.
- No **Log de atenção**, anote os achados relevantes (H1 divergente, Comum provável,
  divergência entre anos, datas que atingiram mais de um slug, padrões novos).

---

## 10. Lote e reavaliação

- **Lote padrão = 500 dias** (em sessão de contexto limpo). Pode-se executar mais de um lote.
- **A unidade de análise é 1 dia**, e cada dia é tratado de forma **independente, cautelosa e
  comparativa** (cruzando o dia litúrgico em outros anos antes de decidir cada texto). Nunca
  "em lote automático" por parecer repetição.
- Se o lote/sessão estourar, o ledger já aponta a `proxima_data` (retomada exata). **Não** é
  problema parar no meio: a retomada é contígua.

---

## 11. Validação e import final (futuro — não fazer agora)

1. **Validador determinístico** (script, a criar): para cada `<slug>.json`/data, conferir se as
   seções obrigatórias existem, se as referências têm cara de livro bíblico, se o evangelho
   **não** contém "Creio", se a leitura **não** contém aclamação, etc. — e confrontar com o HTML.
2. **2ª API (dono fornecerá; ~2023–2027):** usar só para **comparar/completar** os faltantes
   (`docs/liturgia/conteudo-faltantes.csv`), marcando `fonte` e divergências. Discutir depois.
3. **Import para o BD:** gerar `docs/liturgia/dias-conteudo.csv` +
   `dias-conteudo-textos.json` a partir de `docs/liturgia/conteudo/dias/*.json` e rodar um sync
   (novo script, que grava também `slot`). Aguardar a extração terminar.

**Mesclagem em runtime** (já preparada): `GET /api/dia/conteudo` funde os dias da data por
prioridade e casa por `slot` (fallback `tipo|ordem`), exibindo o que o dia-título tiver e
"completando" com a féria/outro dia onde faltar.

### 11.1 Fontes de apoio futuras (anotadas — usar só no fim)

- **Gradual Romano** — `https://gradualromano.com.br/`. Os links de melodia das antífonas já
  vêm do PT (`/a/<slug>-{entrada|ofertorio|comunhao}-…`, guardados em `melodia`). O site tem
  **busca** (ex.: `https://gradualromano.com.br/busca?q=<dia>`) e **informações adicionais**
  das antífonas do Gradual → **possível fonte de complemento/conferência** ao final da etapa
  do PT.
- **API `liturgia-diaria` v2** — `https://liturgia.up.railway.app/v2/?dia=DD&mes=MM&ano=AAAA`
  (repo/doc: `https://github.com/Dancrf/liturgia-diaria/blob/main/docs/v2/README.md`).
  ⚠️ **Não é confiável** (pode ter inconsistências). O **Pocket Terço é a fonte mantida/
  atualizada**. Usar apenas para **comparar/preencher lacunas**, marcando `fonte` e
  registrando divergências (nunca sobrescrever o PT sem conferência).

---

## 12. Comandos

```bash
# Contexto de uma data (dias candidatos, dimensões, estado dos arquivos)
npx tsx scripts/liturgia-info.ts --data 2026-09-29 --texto

# Todas as ocorrências de um dia litúrgico nos anos (I/II e A/B/C) — validação cruzada
npx tsx scripts/liturgia-info.ts --slug tc-s26-seg --texto

# Visão de leitura do dia (remove ruído de UI; preserva o conteúdo litúrgico)
npx tsx scripts/liturgia-view.ts --data 2026-09-29
# ou um intervalo (mais recente → mais antigo):
npx tsx scripts/liturgia-view.ts --de 2026-09-29 --ate 2026-09-20

# Montar uma FÉRIA do TC a partir do domingo-base (copiar a extensão + inserir as leituras)
node scripts/liturgia-assemble-feria.mjs <domingo-slug> <feria-slug> /tmp/<patch>.json

# Retomada: calcula o proxima_data a partir dos markers `_progresso/` (ver §15)
npx tsx scripts/liturgia-progresso.ts --inicio 2025-04-20 --texto
```

> `liturgia-info.ts` usa o Prisma/SQLite. Se o Prisma local estiver com erro de engine
> (`debian-openssl`), rode-o **dentro do container**:
> `docker exec liturgical-music-dev ./node_modules/.bin/tsx scripts/liturgia-info.ts …`.
> `liturgia-view`, `liturgia-assemble-feria` e `liturgia-progresso` **não** usam BD.

Os scripts antigos (`liturgia:coletar`, `liturgia:normalizar`, `extrair-pocketterco`,
`normalizar-pocketterco`, `db:sync-conteudo`) **foram removidos** (2026-10-17) — não fazem parte da
forma atual. O canônico é `docs/liturgia/conteudo/dias/<slug>.json` (+ `comuns/`), importado por
`db:import-conteudo`.

---

## 13. Referências

- Plano-mestre: [`../../plans/conteudo-liturgico-por-dia.md`](../../plans/conteudo-liturgico-por-dia.md).
- Handoff anterior (histórico): [`../../plans/conteudo-liturgico-handoff.md`](../../plans/conteudo-liturgico-handoff.md).
- Pendências/dúvidas: [`PENDENCIAS.md`](PENDENCIAS.md).
- Mapeamento de chaves: [`CHAVES.md`](CHAVES.md).
- Regras: `docs/calendario-liturgico-brasil.md` (§§4, 8, 9).
- Estado: `docs/estado-atual.md`.

## 14. Limpeza pós-conclusão (futura — só com confirmação do dono)

Quando a extração terminar **e** for validada/importada, e o dono confirmar, executar o
plano **[`../../plans/limpeza-conteudo-liturgico.md`](../../plans/limpeza-conteudo-liturgico.md)**:
remover scripts/JSONs/datasets intermediários (histórico do extrator antigo, API v3, relatórios),
deixar **apenas o canônico final**, migrar as regras/armadilhas de §4/§7/§8 para os docs
permanentes (`docs/calendario-liturgico-brasil.md`, `docs/banco-de-dados.md`, `docs/api/*`) e
atualizar `package.json`/`AGENTS.md`/`docs/README.md`. Não executar antes disso.

---

## 15. Modos de execução e checkpoint por dia (retomada segura)

A extração pode ser executada de **dois modos**. **Em ambos**, um dia só é considerado
processado quando sua análise está **100% concluída** (extração + cruzamento + gravação de
**todos** os `<slug>.json` do dia) — nunca deixar estado parcial de um dia. A **qualidade e a
associação dia↔conteúdo são idênticas** nos dois modos.

### 15.1 Modo A — Subagentes (orquestrado, paralelo)
- O **orquestrador** (agente principal) divide o lote em **faixas de datas contíguas e
  disjuntas** (ex.: ~7–10 dias) e dispara subagentes `general` em paralelo, cada um com o
  runbook [`RUNBOOK-SUBAGENTES.md`](RUNBOOK-SUBAGENTES.md) e a sua faixa.
- Cada subagente grava **somente** os `<slug>.json` das datas da sua faixa. **Nunca** edita
  `PROGRESSO.md` nem `PENDENCIAS.md` (evita corrida/sobrescrita). Dúvidas vão para
  `observacao`/`divergencias` do próprio JSON.
- **Marker por dia:** ao concluir cada data, o subagente grava
  `_progresso/<AAAA-MM-DD>.json` (`data`, `h1`, `slugs`, `observacao`). Faixas disjuntas ⇒
  **nunca** dois agentes gravam o mesmo marker ⇒ **sem sobrescrita**.
- **Confiabilidade com poucos créditos:** os arquivos já gravados (JSONs + markers) são
  completos e persistem. Se a sessão cair, uma nova sessão **reconstrói** o feito a partir dos
  markers e recalcula o `proxima_data` contíguo (ver §15.3).
- **Papel do orquestrador:** ao fim de cada onda, agrega os markers, valida os JSONs
  (chaves obrigatórias, sem `null`, `evidencias` não vazias, sem chave
  `slot|ciclo|ferial|variante` duplicada) e atualiza `PROGRESSO.md`/`PENDENCIAS.md`.

### 15.2 Modo B — Sessão única (sem subagentes)
- O próprio agente processa **dia a dia** (decrescente). Ao fim de **cada dia**:
  1. grava todos os `<slug>.json` tocados (arquivo completo, de uma vez);
  2. grava o marker `_progresso/<data>.json`;
  3. atualiza **imediatamente** `PROGRESSO.md` (Estado + Diário) e `PENDENCIAS.md`.
- Só então passa para a data anterior. Assim, se o modelo (gratuito ou pago) atingir o limite
  e parar, **nenhum dia fica pela metade**.

### 15.3 Retomada
- **Modo B:** `PROGRESSO.md` → `proxima_data` é a fonte primária (já atualizada a cada dia).
- **Modo A:** cruze `PROGRESSO.md` com os `_progresso/*.json`; o marker é a **prova por dia**.
  Use o helper determinístico para não "adivinhar":
  `npx tsx scripts/liturgia-progresso.ts --inicio <AAAA-MM-DD> --texto` (o `--inicio` é o
  ponto de partida do lote; ele calcula o `proxima_data` do bloco contíguo). `proxima_data` =
  data imediatamente anterior ao **bloco contíguo** já concluído.
- Em ambos: **valide** os JSONs antes de continuar. Nunca reprocesse um dia já completo só
  para "conferir"; o canônico é **acumulativo** (merge por `evidencias`).

### 15.4 Escolha do modo (a sessão nova PERGUNTA ao dono)
Ao retomar, a IA **pergunta ao dono qual modo usar** antes de começar, explicando:
- **Subagentes (Modo A):** mais rápido; **não** consome o contexto da sessão principal
  (evita estourar a janela); usa várias chamadas do **mesmo modelo/conta**; exige orquestração
  e uma passada de validação. **Recomendado para lotes grandes**, inclusive em modelo gratuito,
  desde que se use faixas disjuntas + marker por dia.
- **Sessão única (Modo B):** mais lento/auditável item a item; consome contexto (pode exigir
  compactação); ideal quando se quer máxima rastreabilidade ou em modelo gratuito com paradas
  frequentes (o checkpoint por dia protege o progresso).

> Em qualquer modo, **a confiabilidade é a mesma**: um dia só consta do ledger/marker quando
> está inteiro e associado ao `slug` correto.

### 15.5 Notas da rodada de 2026-10 (500 dias, Modo A)
- Processados **2026-09-02 → 2025-04-21** (500 dias) em ondas de subagentes; **446 canônicos**
  (5.856 itens), todos validados. `proxima_data` = **2025-04-20**.
- Detalhes que se provaram úteis/pontos de atenção:
  - **Ciclo por data**, não por ano civil: **dez/2025 (Advento) = ciclo A** (2025 civil = C).
  - **Translações**: Ss. Pedro e Paulo (2026) e Assunção (2025/2026) transferidas para o
    domingo; Ascensão transferida; Epifania no domingo.
  - **Gradual da comunhão** das férias/domingos **varia por ciclo** em várias semanas → criar
    variantes A/B/C, não é extensão simples.
  - **Vigília Pascal** em `quar-s6-sab` (39 itens); slots extras (`extra_*`), `evangelho_procissao`
    no Domingo de Ramos.
  - **Bug do helper** de montagem de férias: itens injetados ficavam sem `evidencias` — corrigido
    no `scripts/liturgia-assemble-feria.mjs` (agora força `evidencias`). **Sempre validar.**
  - Como o sweep parou em 2026-01 e nunca varreu out–dez/2026, ao processar set–dez/2025 **não**
    havia canônico de 2026 para mesclar (criação do zero; o "merge com 2026" só vale para
    jan–set/2026).
- Pendências de curadoria geradas: ver [`PENDENCIAS.md`](PENDENCIAS.md).

---

## 16. Modo por FALTANTES (gap-fill por dia litúrgico) — VIGENTE

> **Desde 2026-10-10, este é o modo primário** de completar conteúdo. O **sweep cronológico**
> (§6, §10, §15) fica **pausado**, reservado para **QA**/reconciliação.
> Plano completo: [`../../plans/conteudo-liturgico-faltantes.md`](../../plans/conteudo-liturgico-faltantes.md).
> Ledger de retomada: [`FALTANTES.md`](FALTANTES.md) (gerado na Fase 0).
> **Estado da execução + canônico (`dias/`) + decisões:** [`HANDOFF-GAPFILL.md`](HANDOFF-GAPFILL.md).
> **Protocolo do subagente:** [`RUNBOOK-FALTANTES.md`](RUNBOOK-FALTANTES.md).

### 16.1 Ideia

Em vez de varrer todas as datas, **detecta-se o que falta** (canônico ausente, ciclo A/B/C
ausente, ferial I/II ausente) e busca-se **só isso** na fonte HTML, nas datas em que **aquele
dia litúrgico** ocorre em outros anos — conferindo o **dia-título** para não pegar o dia errado.

### 16.2 Fontes (não confundir)

- **Conteúdo** (o que a IA extraiu): **os arquivos** `docs/liturgia/conteudo/dias/<slug>.json`.
  A cobertura/faltantes são medidos **aqui**.
- **Texto**: HTML `data/liturgia/conteudo/pocketterco-html/AAAA-MM-DD.html`.
- **Calendário** (quando o dia ocorre, `ciclo`/`ferial`, dia-título): DB
  (`DiasLiturgicos` + `Calendario`, via motor).
- ❌ **Nunca** usar a tabela `DiaConteudo` nem `dias-conteudo.csv`/`pocketterco-json/` como
  fonte (conteúdo do import antigo por script).

### 16.3 Fases

1. **Fase 0 — worklist determinística** (`scripts/liturgia-faltantes.ts`, ✅ implementada
   2026-10-15; `npm run liturgia:faltantes`): gera
   `docs/liturgia/conteudo/FALTANTES.md` com o que falta + datas candidatas (ano com
   ciclo/ferial correto, `html=sim` **e sendo dia-título**), classificando cada dia em
   `completo | parcial | gap-real | nao-ocorre-no-ciclo | sem-conteudo-proprio | formulario-ausente`.
2. **Fase 1 — preencher (Modo A, subagentes)**: ler só a(s) data(s) candidata(s), conferir o
   `<h1>`, extrair **apenas o que falta**, mesclar em `dias/<slug>.json`, registrar `evidencias`,
   e criar **variante de ciclo** quando um `*` divergir entre ciclos. **Checkpoint por slug**
   com marker em `docs/liturgia/conteudo/_progresso-slugs/<slug>.json`. Subagentes **não** editam
   `PROGRESSO.md`/`PENDENCIAS.md` (isso é do orquestrador). Runbook: `RUNBOOK-FALTANTES.md`.
3. **Fase 2 — validador + reconciliação** (`scripts/liturgia-validar-conteudo.ts`): checagens
   determinísticas em `dias/*.json` (sem `null`, `evidencias` não vazias, sem `Creio` no
   evangelho, aclamação separada, refs plausíveis) + reconciliação das pendências (inclui #10/#11).
4. **Fase 3 — ledger/docs**: `FALTANTES.md` é o ledger; `PROGRESSO.md` registra o sweep pausado.

### 16.4 Como retomar

Use o comando **`/faltantes`** (ou a mensagem da §8 do plano). **Não** use a skill
`extrair-liturgia-pt` nem `/continuar-liturgia`/`/liturgia` (são do sweep dia-a-dia).
