# docs/liturgia — Base do calendário litúrgico

Pasta de **dados e referência** do calendário litúrgico (Brasil), consolidada e validada
para corrigir o sistema. Fonte de verdade para a tabela `DiasLiturgicos` e as regras móveis.

## Arquivos

| Arquivo | O que é |
|---|---|
| `calendario-liturgico-geral.md` | **Documento principal**: Parte 1 (datas fixas por mês), Parte 2 (móveis com regra), Parte 3 (tempos/férias), convenções e divergências. |
| `dias-fixos.csv` | **234** celebrações de data fixa (`data,nome,grau,sigla,cor,observacoes`), nomes em **pt-BR**. |
| `dias-moveis.csv` | **21** celebrações móveis com a regra/fórmula (`regra,nome,grau,sigla,cor,observacoes`). |
| `dias-liturgicos.csv` | **Dataset canônico** (629 dias: fixos + móveis + estruturais, com `slug`/`tipo`/`grau`/`cor`/`tempo`/`regra`). Fonte do `prisma/referencia-dias-liturgicos.ts`. |
| `reconciliacao-cantos.md` | Relatório da reconciliação do banco legado (dias casados/criados/removidos e `CantoDia` preservados). |
| `verificacao-cnbb-pocketterco.md` | Conferência no site `pocketterco.com.br` (textos CNBB) do que estava em dúvida, em 2 anos por data. |
| `2025/2026/2027-pt-BR.ics` | Fontes GCatholic originais (`.ics`). |
| `2028/2029-pt-BR.{html,md,csv}` | Páginas GCatholic 2028–2029 salvas (HTML bruto + versões legível/planilha; cores extraídas das classes CSS `feast*`). |

## Status

- **234 datas fixas** validadas (231 GCatholic 2025–2029 + 3 particulares confirmadas no
  site CNBB). **21 móveis** com regra. Nomes normalizados para **pt-BR**, uma linha por
  celebração.
- Regra de transferência: **“domingo seguinte”** (São Pedro e Paulo em 2ª-feira → anterior;
  Todos os Santos em sábado → fica em 01/11).
- **Finados (02/11) = Solenidade.** **Memórias no domingo: exibir** (decisão do site CNBB).
- **Aplicado no sistema**: o dataset canônico é `dias-liturgicos.csv` (629 dias: fixos,
  móveis e estruturais, com `slug`/`tipo`/`regra`); `DiasLiturgicos` tem `slug` único e o
  motor resolve móveis por slug (`pascoa`, `domingo-de-ramos`, ...). Ver
  `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md`.

## Decisões aplicadas

- Fonte de verdade = esta pasta (corrige o resto do sistema).
- Vínculo canto↔dia: `CantoDia.diaId` + **`slug` único e estável** em `DiasLiturgicos`.
- Slug de dias de semana: `{tempo}-s{n}-{dia}` (ex.: `tc-s25-qua`).
- `tempo` = nulo nos santos; só estruturais/domingos/tempos.
- `cor` = cor própria + override de estação no motor/UI.
- **Sem `identificador`:** o `slug` é o código de resolução das datas móveis.
- No CSV canônico: `tipo` = sistema (como resolve), `grau` = conteúdo; `regra` = só
  documentação.
- Reconciliação do banco legado em `reconciliacao-cantos.md`.

## Futuro (anotado)

Percorrer todos os dias de um ano no `pocketterco` para capturar **antífonas, leituras e
orações** (conteúdo por dia), repetindo em mais anos para datas que variam/omitidas.

**A estrutura suporta esse conteúdo:** a tabela `DiaConteudo` (ciclo **A/B/C**, ferial
**I/II**, tipo, variante) fica ligada ao dia por slug/id — ver §15 do plano
`docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md` e o plano de execução
`docs/plans/conteudo-liturgico-por-dia.md`. É aditivo: não muda o modelo de dias.
