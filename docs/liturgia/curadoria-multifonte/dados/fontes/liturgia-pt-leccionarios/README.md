# Lecionários — Liturgia.pt (pt-PT)

> **Status:** coleção completa **local**: **64 PDFs** em `bruto/` e 3 amostras de texto em
> `texto/`. Os brutos são **ignorados pelo git** (ver
> [`../../../.gitignore`](../../../.gitignore) e [`../README.md`](../README.md)); os manifestos,
> inventários e docs são versionados.
>
> **Idioma:** pt-PT (Portugal), não CNBB/Brasil. Usar para **conferência/estrutura** e como
> **provisório marcado** quando não houver fonte pt-BR; nunca como texto final sem revisão.

## O que tem aqui

| Caminho | Conteúdo |
|---|---|
| `bruto/` | 64 PDFs: Dominical A/B/C, Ferial (Advento/Natal/Quaresma/Páscoa), Ferial anos ímpares/pares, Santoral (meses + Comuns), Missas rituais/votivas/defuntos/diversas e Virgem Santa Maria. |
| `texto/` | 3 amostras extraídas com `pdftotext -layout` (A Tcomum, sem1-9, Jan) + README. |
| `amostras/` | README com URLs de exemplo. |
| `inventario.md` | Inventário completo por categoria/arquivo. |
| `estrutura.md` | O que as 3 amostras validaram e como extrair. |
| `manifesto.csv` | Manifesto das amostras. |
| `recortes-34-semana.md` | Recorte desta sessão: santos/memórias da 34ª semana e páginas de referência. |

## Como usar

```bash
# Um volume por vez; não carregar a coleção inteira no contexto
pdftotext -layout bruto/7_11_Nov.pdf - | less
pdftotext -layout bruto/6_04_sem30-34.pdf - | less
```

- Remover cabeçalhos/rodapés/números de página ao estruturar.
- Para o Brasil, comparar referência/estrutura e **procurar fonte PT-BR**; se não houver,
  gravar com `fonte: "liturgia.pt"` e `observacao` de texto provisório.
- **Não** mover os PDFs para fora do projeto; eles ficam em `bruto/` (ignorado).
