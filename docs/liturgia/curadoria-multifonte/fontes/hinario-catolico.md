# Fonte de cantos — Hinário Católico

> **id:** `hinario-catolico` · **tipo:** site de partituras/repertório · **idioma:** pt-BR
> **Status:** ✅ analisada (2026-10-30) · **Decisão:** **usar como fonte principal de cantos**
> (metadados, referências, partituras e sugestões), **não** como fonte de textos litúrgicos oficiais.
>
> **Licença:** uso pastoral gratuito para baixar/imprimir/executar nas celebrações; **não** cede
> direitos. Vender/redistribuir/incluir em aplicativos exige autorização dos titulares. Ver
> `https://hinariocatolico.com.br/direitos-autorais.html`. **Pendência #30.**

## 1. Acesso

- Base: `https://hinariocatolico.com.br/`
- Índice principal: `https://hinariocatolico.com.br/indice-biblico.html`
- Oficina do Antifonário: `https://hinariocatolico.com.br/oficina.html` (texto + melodia + partitura)
- Aprenda sua voz: `https://hinariocatolico.com.br/vozes.html?c=<slug>`
- Partituras de arranjos: `https://hinariocatolico.com.br/partituras/especiais/<arquivo>.pdf`
- Direitos/uso: `https://hinariocatolico.com.br/direitos-autorais.html`
- Busca: `indice-biblico.html?q=<termo>` (passagem, celebração, título/trecho).

## 2. O que o site é

Um **índice bíblico-litúrgico de cantos, antífonas e arranjos** mantido pela São Paulo Schola
Cantorum. Reúne repertório de **Pe. José Weber**, **Delphim Rezende Porto**, **Abadia da
Ressurreição** e outros, com partituras/PDFs, estudo por naipe e referências de celebração.

O HTML do índice é **estático** (com busca em JS) e contém uma lista grande de itens. Na análise de
2026-10-30, o `indice-biblico.html` tinha **~1.537 itens** (contagem por `li.it`), incluindo:
- **247 textos de antífonas de entrada** (Oficina);
- **59 arranjos especiais** com PDF;
- itens de **Entrada, Ordinário, Salmo, Oferendas, Comunhão, Coro, CDs, Folheto do domingo**;
- seções por livro/capítulo bíblico (`ib-c-*`), comuns, sinóticos, volumes, Schola, Missa, fixas e
  discografia.

## 3. Estrutura observada do HTML

Cada item é um `<li class="it" data-f="...">` com:

| Elemento | Uso |
|---|---|
| `data-f` | Filtros/flags (ex.: `en` entrada, `of` oferendas, `com` comunhão, `esp` especial, `W` Weber, `D` Delphim, `R` repertório). Guardar **cru** e mapear pela IA. |
| `a.t` | Título do canto/antífona; `href` para `oficina.html?id=...&tune=...` ou PDF. |
| `div.rf` | Celebração/data e seção (ex.: `Primeiro domingo do Advento · Advento`, `São Brás · Próprio dos Santos`). |
| `div.ant-texto` | Letra com acentos/negritos (`<b>`), quebras `<br>`. |
| `a.vz-link` | Link para `vozes.html?c=...` (estudo por naipe) e/ou Oficina. |
| PDFs | `partituras/especiais/*.pdf` para arranjos; créditos de compositores/arranjadores no `rf`. |
| Seções | `ib-entradas-oficina`, `ib-especiais`, `ib-c-*`, `ib-com-individuais`, `ib-sinotico`, `ib-outras`, `ib-volumes`, `ib-schola`, `ib-missa`, `ib-fixas`, `ib-discos`. |

> A **referência bíblica** nem sempre aparece como campo estruturado; está no contexto da seção
> (livro/capítulo), no `rf`, no título e/ou na letra. A busca do site funciona por passagem, mas a
> extração precisa ser feita pela IA (ler/decidir), não por um campo fixo.

## 4. O que fornece bem

- **Cantos e antífonas** com título, letra acentuada, melodia/tune, celebração sugerida e seção.
- **Partituras PDF** (arranjos especiais) e **estudo por naipe** (`vozes.html`).
- **Créditos** de compositores/arranjadores (no `rf`/página).
- **Referências bíblicas e litúrgicas** (via seção, busca, celebração e letra).
- **Sugestões por momento** (entrada, oferendas, comunhão, ordinário, salmo, coro).
- Excelente para o **catálogo de cantos** e para **sugestões por dia**.

## 5. O que **não** fornece / limitações

- **Não é fonte de leitura/evangelho/orações** (é repertório musical).
- A referência bíblica **não é um campo estruturado** em todos os itens; exige interpretação.
- **Sem API**; HTML estático + busca JS. A coleta precisa de parser robusto e validação.
- **Cobertura variável** (não necessariamente todos os dias/cycles; muitos cantos são genéricos ou
  para celebrações específicas).
- **Licença**: não é domínio público; ver §0. Não copiar letras/partituras para o app sem
  autorização; preferir metadados + links.
- Muitos itens são **partes fixas** (Ordinário) ou **arranjos corais**; não são “canto do dia”.

## 6. Como usar na curadoria de cantos

1. **Coletar** o HTML do índice e das páginas de partitura/vozes; preservar o bruto.
2. **Extrair metadados**: título, `data-f`, `rf`, links, PDFs, créditos, letra (se permitido),
   referências inferidas.
3. **Classificar**: `tipo` (antífona/canto/salmo/ordinário/arranjo), `momento` (Abertura, Ofertório,
   Comunhão…), `tempo`, `celebracaoSugerida`, `referenciasBiblicas`, `tune`.
4. **Associar por IA** ao `slug`/dia: cruzar referência bíblica com as leituras/salmo/evangelho do
   dia; conferir momento, celebração sugerida, tempo e adequação. **Nunca** associar em massa por
   palavra-chave.
5. **Registrar** no catálogo (`Canto`) e nos vínculos (`CantoDia`), com `anos` A/B/C quando aplicável,
   `evidencias`, `confianca` e `fonte`.
6. **Guardar links** (partitura, áudio/vozes, vídeo) como `Link`; não copiar PDFs/letras para o
   repositório sem licença.

## 7. Amostras verificadas

- `indice-biblico.html` — seções e itens (1537 `li.it`), ex.: “A vós, meu Deus…” (1º Domingo do
  Advento), “São Brás lutou…” (Comum dos Santos), arranjos especiais com PDF.
- `oficina.html?id=1&tune=advento-de-cristo` — texto/melodia/partitura.
- `vozes.html?c=en-a-vos-meu-deus-i-domingo-do-advento` — estudo por naipe.
- `direitos-autorais.html` — regras de uso.

## 8. Decisão

**Usar** como **fonte principal de cantos** (catálogo/sugestões/links), com **revisão de licença**
antes de armazenar letras/partituras no sistema. **Não** usar como fonte de textos litúrgicos
oficiais. Ver o esquema em `cantos/README.md`, `cantos/MODELO-CANTO.md`,
`cantos/PROCESSO-CANTOS.md` e `cantos/MAPEAMENTO-BANCO-CANTOS.md`.
