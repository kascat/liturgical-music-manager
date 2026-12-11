# Índice de semanas/dias processados

Cada pasta guarda os artefatos da extração/decisão daquela semana. O **banco** é a
verdade operacional; estas pastas são o **histórico/rastreabilidade** para a IA consultar
em importações futuras.

> **Revisão:** 33º (99 cantos, com 36 dúvidas de vínculo e 5 sem vídeo), Cristo Rei/34ª
> (117 cantos, 0 incertos, 7 sem vídeo) e 1ª do Advento (119 cantos, 7 sem vídeo; Velas/Final
> liberados). Ver [`../revisao-completa-33-cristo-rei.md`](../revisao-completa-33-cristo-rei.md),
> [`revisao-cristo-rei-34-2026-11-24.md`](revisao-cristo-rei-34-2026-11-24.md) e o
> inventário [`inventario-33-cristo-rei.csv`](inventario-33-cristo-rei.csv).

| Pasta | Data | Dia(s) | Semana | Itens | Resultado | Relatório |
|---|---|---|---|---|---|---|
| [`2026-tempo-comum-33/`](2026-tempo-comum-33/) | 2026-11-15 | `tc-s33-dom` | `tempo-comum-33` | 99 | 95 criados + 4 enriquecidos; **58 próprios no dia (54 completos + 4 sem vídeo), 41 genéricos do TC, 29 na semana, 58 conteúdo** | [1ª importação](2026-tempo-comum-33/relatorio-primeira-importacao.md) · [revisão](2026-tempo-comum-33/revisao-vinculos.md) · [genéricos](revisao-genericos-2026-11-24.md) · [auditoria](2026-tempo-comum-33/auditoria-similares.md) |
| [`2026-cristo-rei/`](2026-cristo-rei/) | 2026-11-22 | `cristo-rei` + `tc-s34-*` | `tempo-comum-34` | 118 itens / **117 únicos** | 107 criados + 11 enriquecidos; **87 próprios, 29 genéricos do TC, 1 da 34ª semana (#318), 0 incertos**; 37 cifras; 7 sem vídeo; 1 mesclado (#319). | [importação](2026-cristo-rei/relatorio-importacao.md) · [revisão CR/34ª](revisao-cristo-rei-34-2026-11-24.md) · [genéricos](revisao-genericos-2026-11-24.md) · [auditoria](2026-cristo-rei/auditoria-similares.md) |
| [`2026-advento-1/`](2026-advento-1/) | 2026-11-29 | `adv-s1-dom` | `advento-1` | 119 | 119 criados; 112 com vídeo, 7 sem vídeo, 5 com cifra; **Velas/Final liberados**; 0 ocultos. | [importação](2026-advento-1/relatorio.md) · [revisão](2026-advento-1/revisao-vinculos.md) |
| [`2026-advento-2/`](2026-advento-2/) | 2026-12-06 | `adv-s2-dom` + semana | `advento-2` | 115 | 73 criados + 42 enriquecidos; 109 com vídeo, 6 sem vídeo; 7 cifras; 4 duplicatas mescladas; **gradualromano + Hinário + CNBB Drive/YouTube**; salmos B e aclamações A/B/C corrigidos. | [revisão](2026-advento-2/revisao-vinculos.md) · [extração](2026-advento-2/extracao.md) · [matches](2026-advento-2/matches.md) |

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
