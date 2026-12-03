# Fonte — IGMR (Sinopse das três edições)

> **id:** `igmr-sinopse` · **tipo:** livro/manual (PDF) · **idioma:** pt-PT
> **Status:** ✅ mapeada (2026-11-05) · **PDF local presente** em
> `dados/fontes/igmr-sinopse/bruto/IGMR_Sinopse.pdf` (ignorado pelo git) · **Decisão:** usar como
> **referência normativa de estrutura e rubricas** da Missa; **não** usar como fonte de textos
> diários.

## 1. Identificação

- **id:** `igmr-sinopse`
- **nome:** Instrução Geral do Missal Romano — Edições latinas sucessivas e
  respectivas variantes (sinopse)
- **urlBase:** `https://www.liturgia.pt/edrel/pdf/IGMR_Sinopse.pdf`
- **tipo:** livro/manual (PDF)
- **idioma:** português de Portugal (pt-PT)
- **licença/uso:** texto litúrgico protegido. Uso interno de curadoria; **não
  redistribuir**. O PDF fica em `dados/fontes/igmr-sinopse/bruto/` (ignorado pelo
  git).
- **confiabilidade:** alta para estrutura/rubricas da IGMR (edição do Secretariado
  Nacional de Liturgia de Portugal); não é uma edição típica autônoma — é uma
  sinopse comparativa. Confirmar contra a edição oficial antes de decisão
  canônica.
- **prioridade (provisória):** fonte normativa de rubricas/estrutura, acima das
  fontes de texto diário; não substitui Missal/Lecionário para os textos próprios.
- **status do mapeamento:** ✅ (2026-11-05)

## 2. Acesso

- **Método:** PDF local; leitura por `pdftotext`/visualizador.
- **Arquivo local:** `dados/fontes/igmr-sinopse/bruto/IGMR_Sinopse.pdf`
- **Páginas:** 112.
- **Formato:** PDF gerado a partir de Word (2014), texto extraível (não é scan).
- **Origem:** `https://www.liturgia.pt/edrel/pdf/IGMR_Sinopse.pdf` (o site bloqueia
  acesso automatizado por Cloudflare; o PDF foi obtido pelo dono e colocado
  localmente).
- **Como extrair texto:**

```bash
pdftotext -layout \
  docs/liturgia/curadoria-multifonte/dados/fontes/igmr-sinopse/bruto/IGMR_Sinopse.pdf \
  /tmp/igmr-sinopse.txt
```

> A opção `-layout` preserva as três colunas. A leitura em texto puro tende a
> intercalar colunas; para comparação, usar `-layout` ou o visualizador.

## 3. Cobertura

- **Documento:** *Institutio Generalis Missalis Romani* (IGMR), nas três edições
  típicas latinas e nas correspondentes versões portuguesas:
  - **1ª edição típica** (1969) — tradução de D. Tomás Gonçalinho de Oliveira
    (“Ora et Labora”, 1969), com alterações publicadas em *Notitiae* (1970/1973).
  - **2ª edição típica** (1970/1979) — tradução do Secretariado Nacional de
    Liturgia (SNL), Gráfica de Coimbra, setembro de 1979.
  - **3ª edição típica** (2000/2003) — tradução do SNL, Gráfica de Coimbra,
    dezembro de 2003. A IGMR passou de 8 para **9 capítulos** e de 341 para
    **399 artigos**; a numeração começa no Proêmio.
- **Estrutura da sinopse:**
  - **Proêmio** em coluna única (não existia na 1ª edição típica e o texto é o
    mesmo nas três).
  - **Capítulos I–VIII** em três colunas comparativas (1ª, 2ª e 3ª edições).
  - **Capítulo IX** (novo na 3ª edição) aparece apenas na coluna da 3ª edição.
- **Texto integral:** a coluna da 3ª edição vai do n. 1 ao n. 399; o PDF termina
  no n. 399, na página 112.
- **O que falta:** não é o Missal completo nem o Lecionário; não traz os textos
  próprios de cada dia, o calendário litúrgico, as cores litúrgicas nem as
  leituras. Também não é a tradução brasileira (CNBB); é pt-PT.

## 4. Estrutura (o que cada parte significa)

| Parte | Onde | Significado | Uso na curadoria |
|---|---|---|---|
| Nota inicial | p. 1 | Explica as três edições típicas e a lógica da sinopse. | Entender qual coluna é qual. |
| Proêmio | p. 1–3 | Natureza da Missa, tradição, adaptação. | Contexto doutrinal; não é rubrica operacional. |
| Capítulos I–VIII | p. 4–109 | Estrutura, elementos, partes da Missa, ministérios, formas de celebração, igreja e requisitos. | Validar estrutura/rubricas e nomenclatura. |
| Capítulo IX | p. 109–112 | Adaptações e inculturação (nn. 386–399). | Regras de adaptação/competência. |
| Coluna 1 | à esquerda | 1ª edição típica (1969). | Comparação histórica. |
| Coluna 2 | ao centro | 2ª edição típica (1979). | Comparação histórica. |
| Coluna 3 | à direita | 3ª edição típica (2003). | **Referência principal atual.** |

## 5. O que fornece bem

- Texto integral da IGMR (3ª edição) em português, com parágrafos numerados.
- Comparação lado a lado das três edições, útil para entender mudanças de
  rubrica, competência e nomenclatura.
- Base para validar:
  - estrutura da Missa (Liturgia da Palavra + Liturgia Eucarística);
  - leituras, salmo, aclamação, homilia, profissão de fé, oração universal;
  - preparação dos dons, Oração Eucarística, comunhão e ritos finais;
  - funções e ministérios (bispo, presbítero, diácono, leitor, salmista, acólito,
    coro, assembleia);
  - música, silêncio, gestos e posições;
  - adaptações e inculturação;
  - competências da Sé Apostólica, Conferência dos Bispos e Bispo diocesano.

## 6. O que **não** fornece / limitações

- **Não é fonte de textos diários** (antífonas, coletas, leituras, evangelho).
- **Não é a tradução brasileira**: é pt-PT; não usar para conferir texto pt-BR da
  CNBB.
- **Não é uma edição oficial isolada**: é uma sinopse; para decisão canônica,
  confirmar na edição típica/Missal oficial.
- **Não traz calendário, cores, lecionário** nem textos próprios.
- Pode conter diferenças de grafia/terminologia por ser pt-PT (ex.: “acção”,
  “Eucaristia”, “Bispo diocesano”).
- A extração de texto em três colunas exige `-layout`; parsers simples podem
  misturar as colunas.

## 7. Como usar na curadoria

1. Para **validar estrutura/rubricas** de um item ou campo, localizar o parágrafo
   na coluna da 3ª edição (coluna da direita) e registrar `fonte: "igmr-sinopse"`,
   número do parágrafo e página.
2. Para **entender uma diferença entre edições**, comparar as três colunas no
   mesmo trecho; registrar a edição afetada.
3. **Não** usar esta fonte para preencher slots de texto diário; para isso, usar
   PT/CDML/Paulus/Gradual, conforme `fontes/README.md`.
4. Ao usar uma regra para o motor/validação, extrair a regra para `regras/` com a
   referência (documento + número do parágrafo), sem copiar o texto integral.
5. Em caso de conflito com a prática atual do projeto, prevalece a regra da IGMR
   para rubricas; para textos, prevalece a fonte textual indicada na matriz.

## 8. Amostras verificadas

- **p. 1–3** — nota sobre as três edições e Proêmio (nn. 1–15).
- **p. 4–5** — início do Capítulo I nas três colunas; a 3ª edição começa no n. 16.
- **p. 110–112** — Capítulo IX (nn. 393–399) e fechamento no n. 399.

> As amostras são referências de página/parágrafo; o PDF bruto está em
> `dados/fontes/igmr-sinopse/bruto/` (ignorado pelo git).

## 9. Decisão

**Usar** como referência normativa de **estrutura e rubricas** da Missa.
**Não usar** como fonte de textos diários nem para substituir a tradução brasileira.
Manter o PDF apenas localmente (`bruto/`, ignorado) e registrar o mapeamento aqui.
Se o projeto precisar do texto integral versionado, usar uma edição oficial
licenciada e registrar a licença.

## 10. Pendências

- Confirmar a licença/uso do PDF e se ele pode permanecer no diretório local.
- Extrair para `regras/` as rubricas que impactarem o modelo de dados/importação
  (ex.: estrutura da Missa, leituras, homilia, Oração Eucarística, adaptações).
- Definir se a referência principal será a 3ª edição (coluna direita) ou a edição
  brasileira da CNBB; não misturar traduções.
