# Estrutura e extração — Liturgia.pt

> **Coleção completa recebida (64 PDFs), mas apenas 3 amostras foram extraídas/validadas.**
> O restante **não foi lido** para não estourar contexto. Inventário completo em
> [`inventario.md`](inventario.md). Este documento descreve as **3 amostras**.
>
> **pt-PT, não CNBB/Brasil.** Conferência/estrutura, não texto canônico.

> Gerado em 2026-11-09 a partir de `bruto/*.pdf` com `pdftotext -layout`.
> Texto extraído em `texto/*.layout.txt`; manifesto em `manifesto.csv`.

## 1. Arquivos

| Arquivo | Páginas | Bytes | Linhas de texto | Cobertura observada |
|---|---|---|---|---|
| `1_06_A_Tcomum.pdf` | 116 | 1.027.835 | 4.304 | Domingos do Tempo Comum, **ano A**: Domingo II–XXXIII + **Cristo Rei**; 1ª/2ª leitura, salmo, **ALELUIA** (aclamação), evangelho; formas longa/breve em alguns. |
| `6_01_sem1-9.pdf` | 183 | 715.935 | 6.302 | Férias do Tempo Comum, **ano par (ferial II)**, semanas I–IX, segunda a sábado; 1ª leitura, salmo, **ALELUIA**, evangelho; sem 2ª leitura. |
| `7_01_Jan.pdf` | 21 | 253.050 | 776 | Santoral de **janeiro**: dias com textos próprios; vários remetem a Comum/Próprio (outros volumes). |

## 2. Contagens de blocos (aproximadas, por rótulo)

| Rótulo | Dominical A | Semanal par I–IX | Santoral jan. |
|---|---|---|---|
| `LEITURA I` | 67 | 53 | 18 |
| `LEITURA II` | 35 | 0 | 0 |
| `SALMO RESPONSORIAL` | 33 | 54 | 16 |
| `ALELUIA` | ~33+ | ~54 | ~16 |
| `EVANGELHO` | 40 | 54 | 16 |

> O número de `EVANGELHO` pode ser maior que o de domingos/dias por causa de **forma longa + breve**.
> O rótulo de aclamação é **`ALELUIA`** (não `ACLAMAÇÃO`); o refrão e o versículo vêm em seguida.

## 3. Qualidade da extração

- PDFs são **texto selecionável** (Adobe InDesign), **não escaneados**; `pdftotext -layout` funciona bem.
- O texto mantém **quebras de linha** por frase/linha e **cabeçalhos/rodapés** (ex.: `TEMPO COMUM`,
  `SEMANA I`, números de página). A IA deve remover esse ruído.
- Acentuação pt-PT preservada; pode haver hifenização/quebras.
- Referência bíblica no cabeçalho do bloco; o texto integral vem abaixo.
- Salmo: refrão (`Refrão: …`) + estrofes; aclamação: `ALELUIA` + refrão + versículo.
- **Não** há antífonas/orações do Missal (é Lecionário).

## 4. Limitações de cobertura

- Dominical: apenas **ano A** e **Tempo Comum** (não Batismo, Advento/Natal, Quaresma/Páscoa).
- Semanal: apenas **ano par** e **semanas I–IX** (faltam semanas X–XXXIV e ano ímpar).
- Santoral: apenas **janeiro** e só dias com texto próprio; muitos remetem a Comum/Próprio.
- **pt-PT** e calendário de **Portugal**: usar para conferência; para o Brasil, comparar com
  PT/CNBB e com o dataset.

## 5. Uso recomendado

- **Conferência/estrutura** de leituras, salmo, aclamação, evangelho e formas longa/breve.
- **Referências** e localização de textos que o PT não cobre.
- **Não** substituir automaticamente o texto CNBB/Brasil; se usar pt-PT, registrar `fonte` e
  `observacao` e pedir aprovação do dono.
- Para completar a cobertura, baixar os demais volumes do site (Domingos B/C, férias ano ímpar,
  outros meses do santoral, rituais) e atualizar `manifesto.csv`/`estrutura.md`.
