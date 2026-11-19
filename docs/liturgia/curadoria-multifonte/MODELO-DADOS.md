# Modelo de dados — JSON canônico v3 (multifonte)

> Estrutura padronizada de **um dia litúrgico** e de **um Comum** na staging de curadoria.
> Pensada para ser **conversível** para o banco (`DiaConteudo` + `DiasLiturgicos`). O contrato de
> chaves→colunas está em [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md); a execução/migrations em
> [`IMPORTACAO.md`](IMPORTACAO.md).
>
> **Versão:** `curadoria-multifonte-1` (2026-10-29).
>
> **Regras gerais:** nunca usar `null` (use `""`, `[]` ou `0`); sentinela `"*"` em `ciclo`/`ferial`
> quando não se aplica; datas `AAAA-MM-DD`; slugs em inglês/slug; textos em pt-BR.

---

## 1. Arquivos

| Arquivo | Papel |
|---|---|
| `dados/dias/<slug>.json` | Conteúdo do dia litúrgico (temporal, sanctoral, formulário). |
| `dados/comuns/<slug>.json` | Conteúdo de um Comum (dia sintético). |
| `dados/fontes/<fonte>/...` | Brutos/manifestos da fonte (HTML/JSON + índice). |
| `_progresso/<slug>.json` | Marker de checkpoint (opcional; ver `ESTADO.md`). |

O arquivo do dia **acumula** todas as dimensões, anos e fontes. Não existe arquivo por data.

---

## 2. JSON do dia — estrutura de topo

```jsonc
{
  "schemaVersion": "curadoria-multifonte-1",
  "slug": "tc-s27-dom",
  "nome": "Domingo da 27ª Semana do Tempo Comum",
  "tipo": "estrutural",              // fixo | movel | estrutural | comum
  "grau": "",                        // S | F | M | m | "" (conforme dataset)
  "cor": "",                         // verde | roxo | vermelho | branco | rosa | ""
  "tempo": "",                       // advento | natal | quaresma | pascal | tempo_comum | ""
  "semanaSlug": "",                  // ex.: tc-s27 (null no dataset vira "")
  "categorias": [],                  // ex.: ["comum-pastores","comum-martires"]
  "nomeLiturgicoCurto": "",          // opcional (substituição de (Nome) em runtime)
  "atualizadoEm": "2026-10-29",
  "cobertura": {
    "status": "parcial",             // ver §6
    "dimensoesEsperadas": ["A", "B", "C"],
    "dimensoesPreenchidas": ["A"],
    "slotsEsperados": ["antifona_entrada", "coleta", "primeira_leitura", "salmo_1", "segunda_leitura", "aclamacao", "evangelho", "antifona_ofertorio", "sobre_oferendas", "antifona_comunhao", "apos_comunhao"],
    "observacao": ""
  },
  "itens": [],
  "faltantes": [],
  "divergencias": [],
  "historico": []
}
```

### 2.1 `cobertura`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `status` | string | sim | `completo` \| `parcial` \| `conflito` \| `sem-conteudo-proprio` \| `formulario-ausente` \| `nao-ocorre-no-ciclo` \| `nao-iniciado` |
| `dimensoesEsperadas` | string[] | sim | `[]`, `["A","B","C"]`, `["I","II"]` etc. |
| `dimensoesPreenchidas` | string[] | sim | subconjunto do anterior |
| `slotsEsperados` | string[] | sim | slots que aquele dia deve ter (para detectar lacuna) |
| `observacao` | string | não | explicação da cobertura |

### 2.2 `faltantes[]`

Uma entrada por lacuna **real** (após consultar todas as fontes mapeadas).

```jsonc
{
  "slot": "evangelho",
  "tipo": "evangelho",
  "ordem": 0,
  "opcao": 0,
  "variante": "",
  "uso": "",
  "forma": "",
  "contexto": { "tempo": "", "nota": "" },
  "ciclo": "B",
  "ferial": "*",
  "descricao": "O site não traz o evangelho do ciclo B; PT não cobre esta ocorrência.",
  "fontesConsultadas": ["pocketterco", "site-x"],
  "datasConsultadas": ["2026-10-04", "2023-10-08"],
  "status": "sem-fonte",           // sem-fonte | pendente | nao-existe | suprimido
  "observacao": ""
}
```

### 2.3 `divergencias[]`

```jsonc
{
  "id": "tc-s27-dom:evangelho:B:*",
  "slot": "evangelho",
  "tipo": "evangelho",
  "ciclo": "B",
  "ferial": "*",
  "fontes": ["pocketterco", "site-x"],
  "descricao": "PT traz Mc 10,46-52; site X traz Mc 10,46-52 com versículo final diferente.",
  "resolucao": "Mantido o texto do PT; trecho final anotado como variante textual.",
  "status": "resolvida",           // aberta | resolvida | ignorada
  "observacao": ""
}
```

### 2.4 `historico[]` (opcional)

```jsonc
{ "data": "2026-10-29", "acao": "associacao", "detalhe": "Item movido de tc-s26-seg para tc-s27-dom." }
```

---

## 3. Item (`itens[]`)

```jsonc
{
  "id": "tc-s27-dom:primeira_leitura:A:*:*:1:0",
  "slot": "primeira_leitura",
  "tipo": "leitura",
  "ordem": 1,
  "opcao": 0,
  "variante": "",
  "uso": "",
  "forma": "",
  "contexto": { "tempo": "", "nota": "" },
  "ciclo": "A",
  "ferial": "*",
  "referencia": "Is 5, 1-7",
  "titulo": "Leitura do Livro do Profeta Isaías",
  "refrao": "",
  "texto": "…texto integral…",
  "textoLatim": "",
  "video": "",
  "melodia": "",
  "partitura": "",
  "fonte": "pocketterco",
  "fontes": [
    {
      "id": "pocketterco",
      "url": "https://pocketterco.com.br/liturgia/05/10/2025",
      "data": "2026-10-29",
      "resultado": "principal",    // principal | confere | parcial | diverge
      "confianca": "alta"          // alta | media | baixa
    }
  ],
  "evidencias": ["2025-10-05"],
  "status": "confirmado",          // ver §6
  "observacao": ""
}
```

### 3.1 Chaves

| Chave | Tipo | Obrigatória | Descrição |
|---|---|---|---|
| `id` | string | sim | `slug:slot:ciclo:ferial:variante:ordem:opcao` (legível e único). |
| `slot` | string | sim | Papel litúrgico; ver §4.1. |
| `tipo` | string | sim | Classe; ver §4.1. |
| `ordem` | number | sim | Ordinal litúrgico (nº da leitura/salmo/oração; `0` em antífonas/orações presidenciais; `8` na Epístola da Vigília). |
| `opcao` | number | sim | Índice da opção dentro de `slot|variante|ordem` (`0` principal; `1,2…` alternativas). |
| `variante` | string | sim | **Fonte**: `""` \| `missal` \| `gradual` \| `gradual_simplex`. |
| `uso` | string | sim | `""` \| `ad_libitum`. |
| `forma` | string | não | `""` \| `longa` \| `breve` (leitura com duas formas). |
| `contexto` | objeto | sim | `{ "tempo": "", "nota": "" }` — para formulários que mudam por tempo (ex.: Pascal). |
| `ciclo` | string | sim | `"*"` \| `A` \| `B` \| `C`. |
| `ferial` | string | sim | `"*"` \| `I` \| `II`. |
| `referencia` | string | não | Referência bíblica/litúrgica normalizada (ex.: `Is 5, 1-7`). |
| `titulo` | string | não | Rótulo do bloco (ex.: `Leitura do Livro do Profeta Isaías`). |
| `refrao` | string | não | Salmo: refrão; aclamação: refrão. |
| `texto` | string | sim* | Texto vernáculo integral (*exceto rubrica sem texto, que usa a própria rubrica). |
| `textoLatim` | string | não | Texto latino (Missal/Gradual). |
| `video` | string | não | URL de vídeo do salmo. |
| `melodia` | string | não | URL de melodia/partitura da antífona (Gradual). |
| `partitura` | string | não | URL de partitura (quando houver). |
| `fonte` | string | sim | Id da fonte **principal** (compatibilidade com import atual). |
| `fontes` | array | sim | Proveniência detalhada (principal + corroborações). |
| `evidencias` | string[] | sim | Datas `AAAA-MM-DD` que provam o item (sem duplicar). |
| `status` | string | sim | Ver §6. |
| `observacao` | string | não | Notas de curadoria. |

> **Sem `null`.** Campos vazios usam `""`, `[]` ou `0`.
>
> **`fonte` × `fontes`:** `fonte` é o id principal (usado pelo importador); `fontes` guarda a
> proveniência completa. Se um item só existe numa fonte, `fontes` tem uma entrada `principal`.

---

## 4. Vocabulários controlados

### 4.1 `slot` → `tipo`

| `slot` | `tipo` | `ordem` | Observação |
|---|---|---|---|
| `antifona_entrada` | `antifona_entrada` | 0 | Pode ter `missal` e `gradual`. |
| `antifona_ofertorio` | `antifona_ofertorio` | 0 | Latim em `textoLatim`. |
| `antifona_comunhao` | `antifona_comunhao` | 0 | Pode ter `missal` e `gradual`. |
| `coleta` | `coleta` | 0 | |
| `sobre_oferendas` | `sobre_oferendas` | 0 | |
| `apos_comunhao` | `apos_comunhao` | 0 | |
| `primeira_leitura` | `leitura` | 1 | |
| `segunda_leitura` | `leitura` | 2 | |
| `terceira_leitura` … `setima_leitura` | `leitura` | 3…7 | Vigília Pascal. |
| `epistola` | `leitura` | 8 | Vigília Pascal (Rm 6). |
| `salmo_1` … `salmo_7` | `salmo` | 1…7 | `refrao` + estrofes em `texto`. |
| `canto_1` … | `canto` | 1… | Cânticos (Ex 15; Is 12; Dn 3). |
| `sequencia` | `sequencia` | 0 | |
| `aclamacao` | `aclamacao` | 0 | Refrão em `refrao`, versículo em `texto`. |
| `evangelho` | `evangelho` | 0 | |
| `oracao_1` … `oracao_7` | `oracao` | 1…7 | Oração após a leitura *i* (Vigília). |
| `extra_<nome>` | `extra` | 0 | Exulte, bênção do fogo, anúncio da Páscoa, oração universal… |

Slots extras específicos já em uso podem ser preservados (ex.: `evangelho_procissao`). Registre
qualquer novo `slot`/`tipo` em [`PENDENCIAS.md`](PENDENCIAS.md) e neste vocabulário.

### 4.2 `variante` (fonte)

`""` (não se aplica) · `missal` · `gradual` · `gradual_simplex`

> **Nunca** usar `opção N`, `breve`, `longa`, `(Tempo Pascal)` ou `ad libitum` em `variante`.

### 4.3 `uso`

`""` · `ad_libitum`

### 4.4 `forma`

`""` · `longa` · `breve`

### 4.5 `contexto.tempo`

`""` · `advento` · `natal` · `quaresma` · `pascal` · `tempo_comum` · outro slug de tempo.

Usado quando o **mesmo dia** tem formulário distinto por tempo (ex.: antífonas pascais diferentes),
sem sobrecarregar `variante`.

### 4.6 `ciclo` / `ferial`

| Situação | `ciclo` | `ferial` |
|---|---|---|
| Solenidade/festa/memória com conteúdo próprio | `*` | `*` |
| Domingo/solenidade: 1ª/2ª leitura, salmo, evangelho, aclamação | `A`/`B`/`C` | `*` |
| Domingo: antífona da comunhão (quando varia por ciclo) | `A`/`B`/`C` | `*` |
| Domingo: entrada, coleta, sobre as oferendas, pós-comunhão | `*` | `*` |
| Féria do Tempo Comum: 1ª leitura **e** salmo | `*` | `I`/`II` |
| Féria do TC: evangelho, aclamação, antífonas, orações | `*` | `*` |
| Féria dos tempos fortes | `*` | `*` |
| Advento 17–24/12 | `*` | `*` |
| Formulários de Missa (Vigília/Noite/Aurora/Dia) | `*` | `*` |

### 4.7 `status` (item)

| Status | Significado |
|---|---|
| `confirmado` | Extraído de fonte principal e sem conflito conhecido. |
| `corroborado` | Confirmado por ≥ 2 fontes e ocorrências. |
| `conflito` | Fontes divergem; ver `divergencias`. |
| `revisar` | Existe, mas falta uma confirmação/propriedade (não é lacuna). |
| `faltante` | Não encontrado; ver `faltantes` (normalmente o item **não** existe em `itens`). |

### 4.8 Fonte (`fonte` / `fontes[].id`)

Ids definidos em `fontes/` (todos mapeados em 2026-10-30):

`pocketterco` · `cdml-musicaliturgica` · `gradual-romano` · `paulus` ·
`hoje-e-dia-de-liturgia` · `gcatholic` · `liturgia-diaria-api` (a decidir).

Sempre registre o id usado em `fontes/<id>.md` e na matriz `fontes/README.md` §2.

---

## 5. Comum — estrutura

O Comum usa o mesmo item, mas o topo muda:

```jsonc
{
  "schemaVersion": "curadoria-multifonte-1",
  "slug": "comum-martires",
  "nome": "Comum dos Mártires",
  "tipo": "comum",
  "categorias": [],
  "atualizadoEm": "2026-10-29",
  "cobertura": {
    "status": "completo",
    "dimensoesEsperadas": [],
    "dimensoesPreenchidas": [],
    "slotsEsperados": ["coleta", "sobre_oferendas", "apos_comunhao", "antifona_entrada", "antifona_comunhao"],
    "observacao": ""
  },
  "itens": [],
  "faltantes": [],
  "divergencias": [],
  "historico": []
}
```

- O conteúdo de Comum usa marcadores `(Nome)`/`(N.)` no texto; **não** substitua no arquivo.
- Itens `ad_libitum` usam `uso: "ad_libitum"`.
- A hierarquia dos Comuns e o fallback estão em [`regras/05-comuns-hierarquia.md`](regras/05-comuns-hierarquia.md)
  e [`regras/04-arquitetura-conteudo.md`](regras/04-arquitetura-conteudo.md).

---

## 6. Unicidade e ordenação

- **Chave lógica do item:** `slug + ciclo + ferial + slot + variante + ordem + opcao` (+ `forma` quando
  houver longa/breve; + `contexto.tempo` quando houver formulário por tempo).
- **`id`** deve refletir essa chave (sufixo extra quando necessário).
- **Não pode haver dois itens** com a mesma chave lógica no mesmo arquivo.
- Ordenação de exibição (referência atual): `ORDEM_SLOT` + `ordem` + `variante` (missal antes de
  gradual) + `opcao`.

---

## 7. Mapeamento para o banco (resumo)

| JSON v3 | `DiaConteudo` atual | Observação |
|---|---|---|
| `slug` | `diaSlug` + `diaId` | `diaId` resolvido pelo `slug` em `DiasLiturgicos`. |
| `slot` | `slot` | |
| `tipo` | `tipo` | |
| `ordem` | `ordem` | |
| `opcao` | `opcao` | |
| `variante` | `variante` | |
| `uso` | `uso` | |
| `ciclo` | `ciclo` | |
| `ferial` | `ferial` | |
| `referencia` | `referencia` | |
| `titulo` | `titulo` | |
| `refrao` | `refrao` | |
| `texto` | `texto` | |
| `textoLatim` | `textoLatim` | |
| `fonte` | `fonte` | |
| `observacao` | `observacao` | |
| `forma` | **nova coluna** | proposta |
| `contexto.tempo` | **nova coluna** | proposta |
| `video` | **nova coluna** | hoje vai em `observacao` |
| `melodia` | **nova coluna** | hoje vai em `observacao` |
| `partitura` | **nova coluna** | proposta |
| `fontes` / `evidencias` / `status` | **não persistir** (ou tabela de proveniência) | ver `IMPORTACAO.md` |
| `categorias` (topo) | `DiasLiturgicos.categorias` | já existe (JSON-string). |
| `nomeLiturgicoCurto` (topo) | **nova coluna** | proposta. |

Detalhes, migrations e alternativas (tabela de proveniência) em [`IMPORTACAO.md`](IMPORTACAO.md).

---

## 8. Compatibilidade com o importador atual

`sistema/scripts/importar-dia-conteudo.ts` lê `slug`, `itens[]` e campos homônimos; ele **ignora** chaves
desconhecidas. O v3 mantém todos os campos usados por ele (`slot`, `tipo`, `ordem`, `opcao`,
`variante`, `uso`, `ciclo`, `ferial`, `referencia`, `titulo`, `refrao`, `texto`, `textoLatim`,
`fonte`, `observacao`) e acrescenta `fontes`, `status`, `forma`, `contexto`, `partitura`.
Ajustes necessários:

- o importador deve **falhar** se `fontes`/`evidencias` estiverem ausentes (qualidade);
- `video`/`melodia`/`partitura` devem ir para colunas novas (não mais para `observacao`);
- `id` é ignorado (a chave real é a do banco).

---

## 9. Exemplo mínimo de dia

```jsonc
{
  "schemaVersion": "curadoria-multifonte-1",
  "slug": "exemplo",
  "nome": "Exemplo",
  "tipo": "estrutural",
  "grau": "",
  "cor": "",
  "tempo": "",
  "semanaSlug": "",
  "categorias": [],
  "nomeLiturgicoCurto": "",
  "atualizadoEm": "2026-10-29",
  "cobertura": {
    "status": "parcial",
    "dimensoesEsperadas": ["A", "B", "C"],
    "dimensoesPreenchidas": ["A"],
    "slotsEsperados": ["primeira_leitura", "salmo_1", "evangelho"],
    "observacao": ""
  },
  "itens": [
    {
      "id": "exemplo:primeira_leitura:A:*:*:1:0",
      "slot": "primeira_leitura",
      "tipo": "leitura",
      "ordem": 1,
      "opcao": 0,
      "variante": "",
      "uso": "",
      "forma": "",
      "contexto": { "tempo": "", "nota": "" },
      "ciclo": "A",
      "ferial": "*",
      "referencia": "Is 5, 1-7",
      "titulo": "Leitura do Livro do Profeta Isaías",
      "refrao": "",
      "texto": "…",
      "textoLatim": "",
      "video": "",
      "melodia": "",
      "partitura": "",
      "fonte": "pocketterco",
      "fontes": [
        { "id": "pocketterco", "url": "", "data": "2026-10-29", "resultado": "principal", "confianca": "alta" }
      ],
      "evidencias": ["2025-10-05"],
      "status": "confirmado",
      "observacao": ""
    }
  ],
  "faltantes": [],
  "divergencias": [],
  "historico": []
}
```
