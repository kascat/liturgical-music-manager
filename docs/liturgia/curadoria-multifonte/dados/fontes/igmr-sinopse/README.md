# IGMR — Sinopse das três edições (PDF local)

> **Status:** PDF local em `bruto/IGMR_Sinopse.pdf` (112 páginas, pt-PT), **ignorado pelo git**
> (regra `dados/fontes/*/bruto/`). Mapeamento completo:
> [`../../../fontes/igmr-sinopse.md`](../../../fontes/igmr-sinopse.md).

## Uso

- Referência de **estrutura/rubricas** da Missa (IGMR 1ª/2ª/3ª edições), não de textos diários.
- Extrair com `pdftotext -layout` (preserva as três colunas):

```bash
pdftotext -layout bruto/IGMR_Sinopse.pdf /tmp/igmr-sinopse.txt
```

- Fonte normativa para rubricas; para textos, usar Missal/Lecionário/PT.
- **Não** usar como tradução brasileira (é pt-PT).
- **Não** mover o PDF para fora do projeto.
