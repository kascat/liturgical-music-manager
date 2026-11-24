# Auditoria de cantos similares — Cristo Rei (pós-importação)

**Data:** 2026-11-24
**Comando:** `docker exec liturgical-music-dev npm run cantos:auditar -- --only-new=290`
**Escopo:** 395 cantos no BD (289 antes + 107 do lote, menos 1 mesclado).

## Lote novo (`--only-new=290`)

| Categoria | Qtde |
|---|---|
| Duplicatas prováveis | **0** |
| Vídeos compartilhados | **0** |
| Possíveis duplicatas editadas | **1 par** (versões intencionais) |
| Versões com mesmo título | 138 pares |

- O par de “possível duplicata editada” é `#375` “O Senhor em seu trono (Sl 28)” × `#376`
  “O Senhor em seu trono (Sl. 71)” — mesmo autor/adaptação, **referências bíblicas
  diferentes**; são versões distintas.
- A duplicata real do lote (`#389` × `#319`, “Jesus Cristo ontem, hoje e sempre”) foi
  **mesclada** antes desta auditoria (`#389` removido).

## Contexto do BD inteiro

- **1 duplicata antiga** (`#33/#34`, mesmo vídeo+título, fora deste lote).
- **77 vídeos compartilhados** pré-existentes (cantos genéricos que usam o mesmo vídeo de
  apoio).
- Muitas “versões” de mesmo título são esperadas (salmo, “O Senhor em seu trono”, etc.).

## Observação sobre a semana

A auditoria é de **deduplicação**, não de vínculo litúrgico. O vínculo especial do lote
(`#32` “O Senhor vai falar-nos de paz” → `tc-s34-dom` + `tempo-comum-34`, não `cristo-rei`)
está documentado no [relatório de importação](relatorio-importacao.md).
