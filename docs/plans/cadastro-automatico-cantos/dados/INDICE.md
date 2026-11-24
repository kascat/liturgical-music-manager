# Índice de semanas/dias processados

Cada pasta guarda os artefatos da extração/decisão daquela semana. O **banco** é a
verdade operacional; estas pastas são o **histórico/rastreabilidade** para a IA consultar
em importações futuras.

> **Próxima etapa:** revisão completa dos 205 cantos dos dois lotes. Ver
> [`../revisao-completa-33-cristo-rei.md`](../revisao-completa-33-cristo-rei.md) e o
> inventário [`inventario-33-cristo-rei.csv`](inventario-33-cristo-rei.csv).

| Pasta | Data | Dia(s) | Semana | Itens | Resultado | Relatório |
|---|---|---|---|---|---|---|
| [`2026-tempo-comum-33/`](2026-tempo-comum-33/) | 2026-11-15 | `tc-s33-dom` | `tempo-comum-33` | 99 | 95 criados + 4 enriquecidos; **58 próprios no dia (54 completos + 4 sem vídeo), 41 genéricos do TC, 29 na semana, 58 conteúdo** | [1ª importação](2026-tempo-comum-33/relatorio-primeira-importacao.md) · [revisão](2026-tempo-comum-33/revisao-vinculos.md) · [genéricos](revisao-genericos-2026-11-24.md) · [auditoria](2026-tempo-comum-33/auditoria-similares.md) |
| [`2026-cristo-rei/`](2026-cristo-rei/) | 2026-11-22 | `cristo-rei` (117) + `tc-s34-dom` (1) | `tempo-comum-34` (só o canto da semana) | 118 | 107 criados + 11 enriquecidos; **80 próprios (73 completos + 7 sem vídeo), 26 genéricos do TC, 66 conteúdo, 10 incertos não listados**; 1 mesclado | [importação](2026-cristo-rei/relatorio-importacao.md) · [genéricos](revisao-genericos-2026-11-24.md) · [auditoria](2026-cristo-rei/auditoria-similares.md) |

## Artefatos por pasta

- `post.json` — legenda, autor, data e slides (URLs do CDN expiram).
- `youtube.json`/`youtube.jsonl` — playlist e vídeos.
- `youtube-details.json` — autores, referências e links classificados por vídeo.
- `extracao.md` — transcrição legível das imagens (texto exato).
- `matches.md` — casamento post ↔ playlist (com overrides).
- `overrides.json` — ajustes manuais de vídeo (`ordem → videoId` ou `null`).
- `vinculos.json` — **ajustes de vínculo por item** (dias/semanas/nota), quando o post não
  é todo do mesmo dia (ex.: canto da 34ª semana em post de Cristo Rei).
- `decisao.draft.json` / `decisao.final.json` — decisão final (autores, refs, links,
  vínculos, flags, observações).
- `relatorio*.md` / `auditoria-similares.md` — execução e QA.
