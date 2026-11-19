# Fontes de conteúdo — índice, papéis e prioridade

> **Caminhos:** todos os caminhos citados são relativos à raiz de `curadoria-multifonte/` (ver
> `MAPA-ARQUIVOS.md`).
>
> **Além dos textos diários:** o `hoje-e-dia-de-liturgia` mantém a IGMR completa em posts
> individuais e uma categoria “Rito da Missa”; o `cdml-musicaliturgica` tem o Ordinário da Missa
> (“O Rito da Missa”) e seções de IGMR/Estudo. Ver os mapeamentos e
> [`../regras/16-pastoral-musica.md`](../regras/16-pastoral-musica.md).
>
> Cada fonte tem um **mapeamento explícito** em `fontes/<id>.md`. A IA **não adivinha** estrutura de
> site. Fonte sem mapeamento = bloqueada (registre em `PENDENCIAS.md`).

## 1. Conclusão da análise (2026-10-30)

**Nenhuma fonte foi descartada.** Cada uma tem um papel específico; **nenhuma é completa sozinha**.

| id | Papel principal | Decide? |
|---|---|---|
| `pocketterco` | Base de texto já extraída (leituras, salmos, evangelho, antífonas Missal/Gradual, orações, aclamação, extras). | Fonte principal atual; tem erros/omissões. |
| `cdml-musicaliturgica` | **Complemento principal de antífonas/orações e Comuns** (PT+LA), com regras de combinação/plural. | Sim, para Missal/Comuns; cobertura parcial. |
| `gradual-romano` | **Antífonas do Gradual, referências, melodias/partituras**. | Complemento; texto público pode estar mascarado. |
| `paulus` | **Leituras/evangelho/2ª leitura e formulários de Natal** (Noite/Aurora/Dia). | Complemento; sem antífonas/orações. |
| `hoje-e-dia-de-liturgia` | **Texto completo da Missa** (PT) e leituras para conferência. | Secundária; cobertura irregular. |
| `gcatholic` | **Calendário/precedência/coexistência** (já incorporado). | Referência de datas; sem texto. |
| `igmr-sinopse` | **IGMR**: estrutura, rubricas e comparação das três edições típicas. | **Sim para regras gerais/rubricas**; não para textos diários. |

### Regra de ouro da combinação

- **Mesmo Comum** para dois santos: usar o Comum **uma vez**, nomes concatenados e **plural em
  runtime** (Regra V). A fonte `cdml-musicaliturgica` confirma que os textos do Comum podem ir do
  singular ao plural e que antífonas/orações de um mesmo Comum podem ser combinadas.
- **Comuns diferentes**: prevalece o maior grau/próprio; o outro fica como alternativa/omissão.
- **Leituras**: prevalece o lecionário do dia de maior prioridade; não concatene leituras.
- Se o Missal tiver um **formulário próprio combinado**, capture-o como item/variante; **não
  presuma** que exista.
- Detalhes: [`../regras/15-comuns-regras-missal.md`](../regras/15-comuns-regras-missal.md).

## 2. Matriz fonte × slot

| Slot / informação | 1ª escolha (base) | Complementos | Evitar |
|---|---|---|---|
| `antifona_entrada` | PT (Missal/Gradual) | CDML (Missal, PT+LA); Hoje é dia (PT); Gradual (gradual) | Paulus (não tem) |
| `antifona_ofertorio` | PT (Gradual) | Gradual Romano; CDML (quando traz); Hoje é dia (às vezes) | Paulus |
| `antifona_comunhao` | PT (Missal/Gradual) | CDML; Gradual; Hoje é dia | Paulus |
| `coleta` | PT | CDML; Hoje é dia | Paulus |
| `sobre_oferendas` | PT | CDML; Hoje é dia | Paulus |
| `apos_comunhao` | PT | CDML; Hoje é dia | Paulus |
| `primeira_leitura` / `segunda_leitura` | PT | Paulus; Hoje é dia (texto integral); **Liturgia.pt (conferência pt-PT)** | CDML/Gradual |
| `salmo_*` | PT | Paulus; Hoje é dia; **Liturgia.pt (conferência pt-PT)** | CDML/Gradual |
| `aclamacao` | PT | Paulus (versículo); Hoje é dia; **Liturgia.pt (conferência)** | CDML/Gradual |
| `evangelho` | PT | Paulus; Hoje é dia; **Liturgia.pt (conferência pt-PT)** | CDML/Gradual |
| Comuns (textos/opções) | `dados/comuns` (base) | **CDML (7 Comuns + regras)**; PT | Paulus/Gradual |
| Calendário/precedência | dataset + `Calendario` | **GCatholic** | — |
| Formulários (Vigília/Noite/Aurora/Dia) | PT (quando tem) | **Paulus** (Natal Noite/Aurora/Dia); CDML (se tiver); Hoje é dia | — |
| Melodia/partitura | PT (`melodia`) | **Gradual Romano** (melodias/partituras) | — |
| Latim | PT (antífonas) | **CDML**; Gradual (quando visível) | Paulus/Hoje (não têm) |

## 3. Prioridade provisória

> A prioridade oficial será definida pelo dono. Até lá:

1. **Missal/Gradual/Leccionário + IGMR** (verdade doutrinal/rubricas). A IGMR (sinopse) é a referência de estrutura/rubricas; não fornece textos diários.
2. **PT** (base de texto mantida; pode ter erros/omissões).
3. **CDML** (Missal/Comuns, PT+LA) e **Gradual Romano** (Gradual/melodia).
4. **Paulus** (leituras/formulários) e **Hoje é dia de Liturgia** (texto completo/conferência).
5. **GCatholic** (calendário/precedência, não texto).
6. Outras fontes indicadas pelo dono.

## 4. Índice

| id | Nome | Tipo | Cobertura | Confiabilidade | Mapeamento |
|---|---|---|---|---|---|
| `pocketterco` | Pocket Terço (CNBB) | site/HTML | 2021-01-01 → 2026-11-18 (2.148 dias) | média-alta (mantido; tem erros) | ✅ [`pocketterco.md`](pocketterco.md) |
| `cdml-musicaliturgica` | CDML/Música Litúrgica (Google Sites) | site pastoral | Próprio do Tempo/Santos parcial; 7 Comuns | média-alta (Missal transcrito; não oficial) | ✅ [`cdml-musicaliturgica.md`](cdml-musicaliturgica.md) |
| `gradual-romano` | Gradual Romano/Simples | site colaborativo (beta) | antífonas do Gradual; cobertura variável | média (colaborativo; texto público mascarado) | ✅ [`gradual-romano.md`](gradual-romano.md) |
| `paulus` | Paulus — Liturgia Diária/O Domingo | site editorial | leituras/evangelho; formulários de Natal; ano corrente | média (editorial) | ✅ [`paulus.md`](paulus.md) |
| `hoje-e-dia-de-liturgia` | Hoje é dia de Liturgia | blog WordPress | celebrações/leituras de vários anos; irregular | média-baixa (blog; sem latim) | ✅ [`hoje-e-dia-de-liturgia.md`](hoje-e-dia-de-liturgia.md) |
| `gcatholic` | GCatholic | calendário | todos os dias/anos (datas/precedência) | alta para calendário | ✅ [`gcatholic.md`](gcatholic.md) |
| `liturgia-pt-leccionarios` | Liturgia.pt — Lecionários | PDFs | **64 PDFs** (coleção completa); 3 amostras extraídas/validadas | alta para conferência (pt-PT), **não CNBB** | 🟡 [`liturgia-pt-leccionarios.md`](liturgia-pt-leccionarios.md) (coleção completa; não lida; processar por volume) |
| `igmr-sinopse` | IGMR — Sinopse das três edições (SNL Portugal) | livro/manual (PDF) | IGMR 1ª/2ª/3ª edições (1969/1970/2003); 112 páginas | alta para estrutura/rubricas; pt-PT, não é tradução brasileira | ✅ [`igmr-sinopse.md`](igmr-sinopse.md) |
| `liturgia-diaria-api` | API liturgia-diaria v2/v3 | API JSON | 2024+ | média-baixa | ⬜ aguardando decisão |

## 5. Como cadastrar uma fonte nova

1. Escolha um `id` em slug.
2. Crie `fontes/<id>.md` a partir de [`_TEMPLATE-SITE.md`](_TEMPLATE-SITE.md) (e, se quiser,
   `fontes/<id>.json` de [`../_TEMPLATE-FONTE.json`](../_TEMPLATE-FONTE.json)).
3. Salve amostras em `dados/fontes/<id>/amostras/` (respeitando a licença).
4. Registre na tabela de §4 e na matriz de §2.
5. Se houver coleta automatizada, documente o comando/script e o manifesto.
6. Atualize `../PENDENCIAS.md` e `../ESTADO.md`.

## 6. Regras

- **Uma fonte = um id estável** (use o mesmo em `fonte`/`fontes[].id`).
- **Mapeamento versionado**; se o site mudar, atualize e registre a data.
- **Amostras são prova** (dia comum, domingo, santo, formulário, Comum).
- **Não versione conteúdo protegido em massa**; brutos grandes ficam em `dados/fontes/` conforme a
  licença.
- **Fonte sem mapeamento = bloqueada.**
- **Nunca** use uma fonte para um slot que ela não cobre (ver §2).

---

## 7. Fontes de cantos (módulo paralelo)

O catálogo/sugestões de cantos é um **módulo separado** (`cantos/`), com modelo e processo próprios.
As fontes de cantos são registradas em `cantos/FONTES-CANTOS.md`.

| id | Nome | Papel | Licença | Mapeamento |
|---|---|---|---|---|
| `hinario-catolico` | Hinário Católico | Catálogo/sugestões/partituras/vozes | uso pastoral; não cede direitos | [`hinario-catolico.md`](hinario-catolico.md) + `cantos/` |
| `__futuro__` | __preencher__ | __preencher__ | __preencher__ | `cantos/FONTES-CANTOS.md` |

> Cantos **não** substituem antífonas/leituras oficiais. A associação é decidida pela IA por
> referência bíblica, celebração, momento e tempo; ver `cantos/PROCESSO-CANTOS.md`.
