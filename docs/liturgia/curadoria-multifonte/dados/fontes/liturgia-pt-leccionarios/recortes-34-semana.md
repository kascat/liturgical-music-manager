# Recorte — 34ª semana do Tempo Comum (2026-11-22 a 28)

> **Fonte:** Lecionário Liturgia.pt (pt-PT), volumes em `bruto/`; **PDFs ignorados pelo git**
> (ver [`README.md`](README.md)). Usar para estrutura/referências; para o texto final,
> preferir PT/CNBB; quando não houver, o texto pt-PT fica **provisório e marcado**.
>
> **Ano litúrgico:** A. **Ferial:** ano par (II) em 2026.

## 1. Dias litúrgicos por data civil

| Data | Dias litúrgicos que caem | Principal | Conteúdo no banco |
|---|---|---|---|
| 22/11 | Cristo Rei (Solenidade); 34º Domingo; **Santa Cecília** (Memória) | Cristo Rei | CR 23; Santa Cecília 13 (própria + leituras) |
| 23/11 | 34ª segunda; **São Clemente I** (facult.); **São Columbano** (facult.) | féria `tc-s34-seg` | féria 15; Clemente 4; Columbano 4 |
| 24/11 | 34ª terça; **Santos André Dũng Lạc e companheiros** (Memória) | **Santo André** | André 12; féria 15 |
| 25/11 | 34ª quarta; **Santa Catarina de Alexandria** (facult.) | féria `tc-s34-qua` | féria 15; Catarina 4 |
| 26/11 | 34ª quinta | féria | 15 |
| 27/11 | 34ª sexta | féria | 15 |
| 28/11 | 34ª sábado | féria | 15 |

> **Regra:** os dias litúrgicos paralelos **não se misturam**. Cada um tem seu próprio
> `DiaConteudo`; o seletor escolhe qual liturgia exibir. Santo/memória usa **próprio + Comum**;
> a féria usa o próprio. Não há fallback do dia principal para santos/memórias (só o domingo
> estrutural secundário pode completar o que faltar).

## 2. Leituras próprias dos santos/memórias

As referências abaixo são do **Lecionário pt-PT** (`7_11_Nov.pdf`, pp. 362–364). O texto integral
está nos volumes de Comuns indicados.

| Dia | Santo | 1ª leitura | Salmo | Evangelho | Comum/volumes |
|---|---|---|---|---|---|
| 22 | Santa Cecília | Os 2, 16b.17b.21-22 | Sl 44 (45), 11-12.14-15.16-17 | Mt 25, 1-13 | Virgens `7_18` pp. 552/560; ou Mártires `7_15` |
| 23 | São Clemente I | 1Pd 5, 1-4 | Sl 88 (89), 2-3.4-5.21-22.25.27 | Mt 16, 13-19 | Mártires `7_15` p. 455; ou Pastores `7_16` p. 486 |
| 23 | São Columbano | Is 52, 7-10 | Sl 95 (96), 1-2a.2b-3.7-8a.10 | Lc 9, 57-62 | Pastores `7_16` p. 486; ou Santos `7_19` p. 562 |
| 24 | Santo André Dũng Lạc | Sb 3, 1-9 | Sl 125 (126), 1-2ab.2cd-3.4-5.6 | Mt 10, 17-22 | Mártires `7_15` p. 455 |
| 25 | Santa Catarina | Ap 21, 5-7 | Sl 123 (124), 2-3.4-5.7b-8 | Mt 10, 28-33 | Mártires `7_15` p. 455; ou Virgens `7_18` p. 551 |

- **Aclamações** usadas (extraídas dos Comuns):
  - Cecília: “Esta é a virgem prudente…” (Mt 25, 6) — `7_18`, conjunto do evangelho.
  - Clemente: “Vinde comigo…” (Mc 1, 17) — `7_16`, conjunto “Para um papa”.
  - Columbano: “Eu sou a luz do mundo…” (Jo 8, 12) — `7_19`, conjunto “Para os religiosos”.
  - André: “Bem-aventurados os que sofrem perseguição…” (Mt 5, 10) — `7_15`.
  - Catarina: “Feliz de quem suporta…” (Tg 1, 12) — `7_15`.
- **Antífonas/orações:**
  - Cecília e André têm **próprias** (Pocket Terço).
  - Clemente, Columbano e Catarina usam o **Comum** (regra do Missal: `categorias` + hierarquia;
    não copiar o Comum para o arquivo do santo). Ver
    [`../../../regras/15-comuns-regras-missal.md`](../../../regras/15-comuns-regras-missal.md) §3/§6.
- **Categorias:**
  - Cecília: `comum-martires`, `comum-virgens`;
  - Clemente: `comum-martires`, `comum-pastores`;
  - Columbano: `comum-pastores`, `comum-santos-santas`;
  - André: `comum-martires`;
  - Catarina: `comum-martires`, `comum-virgens`.

## 3. Como extrair (quando precisar revisar)

```bash
# Listar o índice do santoral de novembro
pdftotext -layout bruto/7_11_Nov.pdf - | sed -n '1080,1180p'

# Blocos de uma leitura/salmo/aclamacão/evangelho
pdftotext -layout bruto/7_15_Martires.pdf - | less
pdftotext -layout bruto/7_16_Pastores.pdf - | less
pdftotext -layout bruto/7_18_Virgens.pdf - | less
pdftotext -layout bruto/7_19_Santos.pdf - | less
```

- Remover cabeçalhos/rodapés (`COMUM DOS…`, números de página).
- Usar os **números de página impressos** como referência; o PDF pode ter índice diferente.
- O texto dos PDFs é **pt-PT**; comparar com CNBB/PT-BR e marcar a divergência.

## 4. Pendências de texto

- As leituras/salmos/aclamações/evangelhos dos cinco santos foram importados do **Lecionário
  pt-PT** como **provisórios**, com `fonte: "liturgia.pt"` e observação para conferir CNBB/PT-BR.
- O texto ideal é o **PT-BR/CNBB**; o lecionário PT serve de conferência e de fallback.
- Lista de ajuste em [`../../../../conteudo/PENDENCIAS.md`](../../../../conteudo/PENDENCIAS.md) (entrada
  da 34ª semana) e no relatório da importação.

## 5. Arquivos canônicos

- `docs/liturgia/conteudo/dias/santa-cecilia-virgem-e-martir.json`
- `docs/liturgia/conteudo/dias/sao-clemente-i-papa-e-martir.json`
- `docs/liturgia/conteudo/dias/sao-columbano-abade.json`
- `docs/liturgia/conteudo/dias/santos-andre-dung-lac-presbitero-e-companheiros-martires.json`
- `docs/liturgia/conteudo/dias/santa-catarina-de-alexandria-virgem-e-martir.json`
- Férias: `.../tc-s34-dom`, `.../tc-s34-seg` … `tc-s34-sab`; CR: `.../cristo-rei.json`.
