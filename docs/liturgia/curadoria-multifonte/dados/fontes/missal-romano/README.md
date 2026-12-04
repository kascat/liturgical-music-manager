# Fonte local — Missal Romano (Brasil, 2023)

> **id:** `missal-romano` · **tipo:** livro litúrgico oficial (PDF) · **idioma:** pt-BR (CNBB)
> **Status:** ✅ **fonte local de verdade** para tudo o que o Missal contém (orações,
> antífonas, rubricas, Comuns, precedência). O **PDF** e o **texto extraído** ficam apenas
> no ambiente local e **não sobem no git** (licença CNBB).
> **Não** contém as leituras bíblicas (essas vêm do Lecionário).

## 1. Arquivos

| Papel | Caminho local | Git |
|---|---|---|
| PDF base (1270 pp.) | `dados/fontes/missal-romano/bruto/Missal Romano (Brasil) 2023.pdf` | ignorado |
| Texto extraído | `dados/fontes/missal-romano/texto/Missal Romano (Brasil) 2023.layout.txt` | ignorado |

- O `.gitignore` (raiz e `curadoria-multifonte/`) ignora `.../missal-romano/bruto/` e
  `.../missal-romano/texto/`.
- **Versionado:** este README, o mapeamento
  [`fontes/missal-romano.md`](../../../fontes/missal-romano.md) e os trechos citados nele.
- **Licença:** texto litúrgico © CNBB / Libreria Editrice Vaticana. Uso interno de curadoria;
  **não redistribuir** nem commitar.

## 2. Como extrair/consultar

```bash
cd docs/liturgia/curadoria-multifonte/dados/fontes/missal-romano
pdftotext -layout "bruto/Missal Romano (Brasil) 2023.pdf" \
  "texto/Missal Romano (Brasil) 2023.layout.txt"
```

- A extração é **rápida** (~4 s) e o texto é selecionável (não é scan).
- O texto traz cabeçalhos/rodapés (ex.: `868 Próprio dos Santos`, `Comum dos Pastores 927`),
  números de página e quebras de linha: **ignorar/estruturar** ao transcrever.
- Para localizar uma celebração: `grep -niE "João Damasceno|Comum dos Pastores" "texto/..."`.
  Depois abrir a faixa de linhas correspondente.

## 3. Regra de uso (importante)

1. **Tudo o que o Missal traz é regra de verdade** para o sistema: antífonas de entrada e
   comunhão, coletas, sobre as oferendas, depois da comunhão, rubricas, Comuns e
   precedência/transferências indicadas nas introduções dos dias.
2. **O Missal não traz as leituras** (1ª/2ª leitura, salmo, aclamação, evangelho). Essas
   continuam vindo do **Pocket Terço (pt-BR)** e, quando faltarem, do **Lecionário pt-PT**
   (provisório, marcado).
3. **Antífona do ofertório** não está no Missal Romano (vem do **Gradual Romano**). Manter a
   variante `gradual` já existente; não inventar ofertório a partir do Missal.
4. Quando houver **mais de uma Missa** no mesmo Comum, escolher a que corresponde à
   categoria do santo e registrar a escolha em `observacao`/referência.
5. O Missal usa **“São N.” / “Santa N.”** e o sistema usa **`(Nome)`/`(N.)`** (substituição
   em runtime). Ao transcrever para os JSONs, **normalizar** o marcador para `(Nome)` e
   anotar no item.

## 4. Estrutura do PDF (visão geral)

- **Ordinário da Missa** (rubricas + partes fixas) — início.
- **Próprio do Tempo** (Advento, Natal, Quaresma, Tríduo, Páscoa, Tempo Comum).
- **Próprio dos Santos** (por mês; novembro/dezembro perto das linhas 36300–39150 do `.txt`).
- **Missas dos Comuns** (~linhas 39150–42300 do `.txt`): Dedicação, BVM (p. 892), Mártires
  (p. 904), Pastores (p. 921), Doutores (p. 936), Virgens (p. 939), Santos e Santas (p. 943).
- **Missas rituais, votivas, pelos defuntos e diversas** — final.

## 5. Trechos que valem como regra (documentados)

Ver o mapeamento completo em [`fontes/missal-romano.md`](../../../fontes/missal-romano.md).
Resumo:

- **Imaculada Conceição (8/12):** “*Esta Solenidade é sempre celebrada no dia 8 de dezembro,
  mesmo que este dia seja Domingo do Tempo do Advento.*” (Próprio dos Santos, p. 872).
- **Comuns — regras gerais (p. 887):**
  - em cada Comum há várias Missas completas (antífonas + orações), e o sacerdote pode
    **trocar antífonas/orações dentro do mesmo Comum**;
  - nas memórias, **Sobre as oferendas** e **Depois da comunhão** podem vir do respectivo
    Comum **ou** dos dias de semana do Tempo Litúrgico correspondente;
  - orações no singular podem ser usadas no plural (vários santos) e vice-versa;
  - no Comum dos Mártires e dos Santos e Santas, orações para homens podem ser usadas para
    mulheres, mudando o gênero.
- **João Damasceno (4/12):** próprio = **Coleta**; o restante vem do **Comum dos Pastores
  (para um pastor)** ou **Comum dos Doutores** (p. 868).
- **Nicolau (6/12):** próprio = **Coleta**; o restante vem do **Comum dos Pastores (para um
  bispo)** (p. 869).
- **João Diego (9/12):** próprio = **Coleta**; o restante vem do **Comum dos Santos (para um
  santo)** (p. 874).
