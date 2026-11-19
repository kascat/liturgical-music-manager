# Convenções gerais da curadoria

> Resumo das convenções estáveis que valem para todo o trabalho nesta pasta.
> Regras litúrgicas específicas estão em `regras/01-calendario-liturgico-brasil.md`–`regras/14-frontend.md`; o modelo de dados está em
> `MODELO-DADOS.md`.

## 1. Idioma e nomes

- Textos de UI, documentação e conteúdo: **pt-BR**.
- `slug`, campos e valores de enum: **inglês/slug** (`tempo_comum`, `primeira_leitura`,
  `missal`, `gradual`, `ad_libitum`).
- Um arquivo por `slug`: `dados/dias/<slug>.json` (e `dados/comuns/<slug>.json`).

## 2. Datas e dimensões

- Datas em **ISO/UTC**: `AAAA-MM-DD`. Não use fuso local para decidir dimensão.
- `ciclo` = `A` | `B` | `C` | `*`; começa no 1º Domingo do Advento.
- `ferial` = `I` | `II` | `*`; só férias do Tempo Comum (1ª leitura + salmo), paridade do ano civil.
- Sentinela `*` = “serve a todos / não varia”. Nunca use `null`.
- Tempos: `advento`, `natal`, `quaresma`, `pascal`, `tempo_comum` (e `semana_santa` na UI).

## 3. Estrutura do item

- `slot` = papel litúrgico; `tipo` = classe; `ordem` = ordinal litúrgico; `opcao` = alternativa;
  `variante` = **fonte** (`missal`/`gradual`/`gradual_simplex`/`""`); `uso` = `ad_libitum`/`""`;
  `forma` = `longa`/`breve`/`""`; `contexto.tempo` = contexto (ex.: `pascal`).
- **Nunca** coloque `opção N`, `longa`/`breve`, `(Tempo Pascal)` ou `ad libitum` em `variante`.
- Texto integral só de fonte; não parafraseie.
- Salmo: refrão em `refrao`, estrofes em `texto`. Aclamação: refrão em `refrao`, versículo em
  `texto`.
- Evangelho **não** inclui o Creio. Aclamação não fica colada na leitura anterior.
- Preserve `(Nome)`/`(N.)` nos textos de Comum; a substituição é em runtime.

## 4. Evidência e proveniência

- Todo item tem `fonte` principal, `fontes[]` (URL, data, resultado e confiança), `evidencias` e
  `status`.
- `evidencias` = datas que provam o item; sem duplicar; em ordem.
- Na dúvida: registre em `divergencias`/`faltantes` e siga. Não invente e não apague conteúdo:
  **mova** com registro.

## 5. Qualidade e importação

- `null` é proibido; use `""`, `[]` ou `0`.
- Chave lógica única por item (`slug|ciclo|ferial|slot|variante|ordem|opcao` [+ `forma`/`contexto`]).
- A curadoria **não** altera o banco. A importação é uma etapa final, com backup e `--dry`
  (`IMPORTACAO.md`).
- Validação: `CONTROLE-QUALIDADE.md`.

## 6. Caminhos

Todos os caminhos citados são relativos à raiz de `curadoria-multifonte/`. As fontes brutas, as
regras e o código de consulta estão dentro desta pasta; não dependa de nada externo.
