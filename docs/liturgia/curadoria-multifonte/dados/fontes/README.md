# Fontes brutas (dados)

> Snapshot/coleta das fontes usadas na curadoria. O **mapeamento** de cada fonte fica em
> [`fontes/`](fontes/README.md); aqui ficam os **arquivos brutos** e manifestos.

## Convenção

```
dados/fontes/<id>/
├── README.md            # como coletar, cobertura, observações
├── manifesto.csv        # ../data, URL, arquivo, bytes, hash (quando houver)
├── amostras/            # páginas de amostra (se a licença permitir)
└── html/ | json/        # brutos (cópia física; ver .gitignore da pasta)
```

## Regras

- **Não editar** o bruto: ele é prova. Conserte no canônico, não na fonte.
- **Sempre** registrar a data da coleta e a URL.
- Brutos grandes (> alguns MB) ficam **fisicamente** aqui (para a pasta ser copiável a outra
  máquina), mas são ignorados pelo git local via `.gitignore` (ex.: `dados/fontes/*/html/`).
- Se a licença não permitir versionar, mantenha só o manifesto e a amostra mínima.
- Nomeie arquivos por data (`AAAA-MM-DD.ext`) ou pelo identificador estável da fonte.

## Fontes já presentes

| id | Pasta | Observação |
|---|---|---|
| `pocketterco` | [`pocketterco/`](pocketterco/README.md) | HTML do PT em cópia física + manifesto. |
| `cdml-musicaliturgica` | [`cdml-musicaliturgica/amostras/`](cdml-musicaliturgica/amostras/README.md) | Missal/Comuns (antífonas/orações, PT+LA). |
| `gradual-romano` | [`gradual-romano/amostras/`](gradual-romano/amostras/README.md) | Antífonas do Gradual, melodias/partituras. |
| `paulus` | [`paulus/amostras/`](paulus/amostras/README.md) | Leituras/evangelho e formulários de Natal. |
| `hoje-e-dia-de-liturgia` | [`hoje-e-dia-de-liturgia/amostras/`](hoje-e-dia-de-liturgia/amostras/README.md) | Texto completo da Missa/leituras (secundária). |
| `gcatholic` | [`gcatholic/amostras/`](gcatholic/amostras/README.md) | Calendário/precedência (já em `dados/referencia/`). |
| `hinario-catolico` | [`hinario-catolico/amostras/`](hinario-catolico/amostras/README.md) | Cantos/partituras/vozes (módulo `cantos/`). |
| `liturgia-pt-leccionarios` | [`liturgia-pt-leccionarios/`](liturgia-pt-leccionarios/README.md) | **64 PDFs** do Lecionário (pt-PT) em `bruto/` + 3 amostras extraídas em `texto/`; brutos **locais e ignorados** pelo git. |
| `igmr-sinopse` | [`igmr-sinopse/`](igmr-sinopse/README.md) | IGMR — sinopse das 3 edições (PDF de 112 páginas, pt-PT) em `bruto/`; **local e ignorado**. |
| `missal-romano` | [`missal-romano/`](missal-romano/README.md) | **Missal Romano (Brasil, 2023, pt-BR)** em `bruto/` + texto extraído em `texto/`; **fonte de verdade** do que o Missal contém; arquivos **locais e ignorados**. |

## Fontes brutas locais (ignoradas no git)

> **Regra para a IA:** as fontes brutas estão **dentro do projeto**, em
> `docs/liturgia/curadoria-multifonte/dados/fontes/`. **Não** use/mova a pasta externa
> `../curadoria-multifonte-...`; ela não é necessária.

O `docs/liturgia/curadoria-multifonte/.gitignore` ignora:

```
dados/fontes/*/html/
dados/fontes/*/bruto/
dados/fontes/*/raw/
dados/fontes/*/texto/
```

| Fonte local | Caminho | Qtde | Uso |
|---|---|---:|---|
| Pocket Terço HTML | `pocketterco/html/` | 2.148 HTMLs (~106 MB) | texto do PT por data (2021-01-01 → 2026-11-18) |
| Lecionários pt-PT | `liturgia-pt-leccionarios/bruto/` | 64 PDFs (~31 MB) | leituras/salmo/aclamação/evangelho, conferência |
| Texto extraído pt-PT | `liturgia-pt-leccionarios/texto/` | 3 amostras | amostras de `pdftotext -layout` |
| IGMR sinopse | `igmr-sinopse/bruto/IGMR_Sinopse.pdf` | 1 PDF (112 pp.) | rubricas/estrutura |
| **Missal Romano (BR)** | `missal-romano/bruto/Missal Romano (Brasil) 2023.pdf` + `texto/*.layout.txt` | 1 PDF (1270 pp.) + texto | **antífonas/orações/rubricas/Comuns (pt-BR) — fonte de verdade** |

- Os manifestos/inventários/READMEs são versionados; os brutos acima **não**.
- Não rode `git clean -fd` sem conferir: ele não remove ignorados por padrão, mas evite
  operações destrutivas.
- Se a pasta for copiada para outra máquina, os brutos acompanham (cópia física), mas não vão
  para o git.
