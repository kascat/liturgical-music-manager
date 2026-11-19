# Mapeamento das chaves do JSON canônico (`dados/dias/<slug>.json`)

> Dicionário das chaves usadas no canônico. Processo: [`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md).

## Política de extensão (importante)

1. **Nunca remover** uma chave existente. Pode-se **acrescentar** novas chaves quando surgir
   informação relevante que não caiba nas atuais — **sem quebrar** a estrutura.
2. **Nem todos os JSONs terão todas as chaves.** As chaves marcadas como *opcional* (e as novas
   que forem criadas) podem faltar em arquivos antigos ou em dias que não têm aquele dado.
   Quem lê/processa **deve tolerar ausência** (usar default: `""`, `null`, `[]`).
3. Ao criar uma chave nova: **adicioná-la nesta tabela** (com data) no *Histórico de chaves*.
4. Ao reprocessar/importar, tratar as chaves conhecidas e preservar/ignorar as desconhecidas.

## Chaves de topo

| Chave | Tipo | Obrigatória | Descrição |
|---|---|---|---|
| `slug` | string | sim | slug do dia litúrgico (`DiasLiturgicos.slug`) |
| `nome` | string | sim | nome do dia (`DiasLiturgicos.nome`) |
| `atualizadoEm` | string `AAAA-MM-DD` | sim | data da última atualização do arquivo |
| `itens` | array\<Item\> | sim | itens de conteúdo |
| `divergencias` | array\<Divergência\> | não | divergências/observações de curadoria do dia |

## Chaves de `itens[]`

| Chave | Tipo | Obrigatória | Descrição |
|---|---|---|---|
| `slot` | string | sim | papel litúrgico (chave de mesclagem). Ver `regras/10-processo-extracao-pt.md` §3.1 |
| `tipo` | string | sim | classe (`leitura`,`salmo`,`canto`,`evangelho`,`aclamacao`,`sequencia`,`oracao`,`antifona_*`,`coleta`,`sobre_oferendas`,`apos_comunhao`,`extra`) |
| `ordem` | number | sim | ordinal litúrgico (nº da leitura/salmo/oração *i*); `0` nas antífonas/presidenciais |
| `opcao` | number | sim | índice da opção dentro do `slot|variante|ordem` (`0` = principal; `1,2…` = alternativas) |
| `variante` | string | sim | **fonte**: `''` \| `missal` \| `gradual` \| `gradual_simplex` (sem `opção N`) |
| `ciclo` | string | sim | `*` \| `A` \| `B` \| `C` |
| `ferial` | string | sim | `*` \| `I` \| `II` |
| `referencia` | string | não | referência bíblica/litúrgica (ex.: `Jo 1, 47-51`) |
| `titulo` | string | não | rótulo (ex.: `Leitura do Livro de Jó`, `Aclamação ao Evangelho`) |
| `refrao` | string | não | **salmo**: refrão; **aclamação**: o refrão (ex.: `Aleluia, Aleluia, Aleluia.`) |
| `texto` | string | não* | texto vernáculo (*obrigatório quando há conteúdo textual) |
| `textoLatim` | string | não | texto latino (antífonas gradual/ofertório) |
| `fonte` | string | sim | origem do texto (`pocketterco`, `manual`, …) |
| `evidencias` | array\<string\> | sim | datas `AAAA-MM-DD` que provam o item (acumula por ano) |
| `observacao` | string | não | nota de curadoria/proveniência |
| `video` | string | não | URL do vídeo (YouTube embed) **do Salmo** |
| `melodia` | string | não | URL da melodia/partitura da **antífona** (Gradual) |

> `refrao` na aclamação: usar sempre o **refrão** ali e o **versículo** em `texto` — no
> Tempo Comum o refrão é `Aleluia, Aleluia, Aleluia.`; na Quaresma (sem Aleluia) pode ser
> `Louvor e glória a ti, Senhor…` / `Glória a Cristo, Palavra eterna do Pai, que é amor!`, etc.

> **`variante` — normalizado (2026-10-17).** O campo agora guarda a **fonte**:
> `''` | `missal` | `gradual` | `gradual_simplex`. As **opções** de uma mesma fonte são
> distinguidas por **`ordem`** (duas entradas `missal` = as opções 1 e 2). **Não** usar
> `opção N`. `sistema/scripts/normalizar-variantes.ts` fez a conversão (406 itens).
> Exceções remanescentes (curadoria): **13 contextuais** (`(Tempo Pascal)`, `(Comum)`,
> `ad libitum 2`) e **25 `longa`/`breve`** (forma de leitura — avaliar campo `forma`).

## Estruturas auxiliares

| Estrutura | Campos | Descrição |
|---|---|---|
| `divergencias[]` | `data` (string), `slot` (string), `descricao` (string) | divergência/erro registrado sem quebrar o item |
| `evidencias[]` | string `AAAA-MM-DD` | ver `regras/10-processo-extracao-pt.md` §3 |

## Mapeamento para o BD (import final, futuro)

| JSON | `DiaConteudo` |
|---|---|
| `slug` | `diaSlug` + `diaId` (resolvido) |
| `slot` | `slot` |
| `tipo`/`ordem`/`variante`/`ciclo`/`ferial`/`referencia`/`titulo`/`refrao`/`texto`/`textoLatim`/`fonte`/`observacao` | colunas homônimas |
| `video` | ainda sem coluna → `observacao` (`video=<url>`) ou coluna nova (decidir no import) |
| `melodia` | idem (`melodia=<url>`) ou coluna nova |
| `evidencias` | descartado no BD (prova do canônico) |

## Histórico de chaves

| Data | Chave | Motivo |
|---|---|---|
| 2026-10-09 | `video` | preservar o vídeo do Salmo (antes ia só para `observacao` do extrator antigo) |
| 2026-10-09 | `melodia` | preservar o link "Sugestões de melodia" (Gradual) das antífonas |
