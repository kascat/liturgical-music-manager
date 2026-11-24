# Primeira importação — 33º Domingo do Tempo Comum (2026-11-15)

**Post:** https://www.instagram.com/p/DfezJKTFbpX/
**Playlist:** https://www.youtube.com/playlist?list=PLPryohuZkxLs
**Dia/semana:** `tc-s33-dom` / `tempo-comum-33` (Ano A)
**Outro dia na data:** Santo Alberto Magno (ordem 8) — o vínculo foi no domingo (ordem 60).

## Resultado

| Métrica | Valor |
|---|---|
| Itens do post | 99 |
| Cantos criados | **95** (todos `rascunho`+`sugestao`+`naoListar`) |
| Cantos enriquecidos | **4** (`#192`, `#191`, `#106`, `#130` — flags preservadas) |
| Sem vídeo (pendente) | **6** |
| Com alguma pendência | 34 |
| Vínculos explícitos à semana | 3 (playlist “e durante a semana”) |
| Duplicatas de link removidas | 5 |

## Sem vídeo (conferir e associar manualmente)

- `#226` — Salmo 127 (128) — Ir. Maria Fortunata / Pe. José Weber, SVD
- `#230` — Salmo 127 (128) — Paulo Neto (versão simples)
- `#243` — Aleluia — J. J. Roux
- `#249` — Aleluia — Frei Fabreti
- `#250` — Bendito sejas, Senhor Deus! — Maria de Fátima / Giovanni Rodrigues
- `#287` — Com Maria! — Frei Domingos dos Santos, OP

## Ajustes manuais de casamento (`overrides.json`)

- `38 → nKF9FGaSmLU` — A12 / Paulo Neto (a versão simples ficou sem vídeo)
- `42 → 24jgoAh7YXM` — Leandro Evaristo
- `55 → XhiFHpwjEx8` — adaptação de Marcelo Koychi para Waldeci Farias (**conferir**)
- `66 → nZPgUQRPGVw` — “Quem se propõe” (confirmado pela letra na descrição)
- `37/56/96 → null` — Paulo Neto simples, Frei Fabreti e “Com Maria!” sem vídeo seguro
- `33/50/57` já estavam sem vídeo no casamento automático

## Ajustes de processo aplicados

1. **Autores das descrições** usados para desempatar títulos repetidos (salmo com 17
   versões, “Meus pensamentos” com 11, “Para mim” com 9).
2. **Normalização de links** por `videoId` (YouTube) e `fileId` (Drive); 5 duplicatas
   removidas com `scripts/limpar-links-duplicados.ts`.
3. **Filtro de artistas**: removidos Missal/Liturgia das Horas/Gradual/Lecionário,
   referências bíblicas e localidades; mantidos compositores/letristas/adaptadores/grupos.
4. **Ano A** aplicado só em Salmo, Aclamação e comunhão baseada no Evangelho; nos demais,
   sem restrição, com observação.
5. **Vínculo padrão = domingo**; os demais ficaram com observação para avaliar a semana.
6. **Idempotência**: reexecutar o importador não cria cantos, não duplica links/vínculos e
   não repete o bloco de observação (testado: 0 criar / 99 enriquecer).
7. **Divergência de créditos (pós-importação)**: “Anunciaremos teu Reino, Senhor!” — o post
   creditava “Letra e Música: Cristobal Halffter”; o título do vídeo credita “Letra: Pe.
   José Weber | Música: C. Haffter”. `artistas` complementado com **Pe. José Weber** e a
   divergência anotada em `observacoes` (§9.5.1 do runbook).

## Revisão recomendada

1. Filtrar por `rascunho`/`sugestao` e `naoListar` no admin.
2. Conferir os 6 sem vídeo e os matches manuais/baixos.
3. Conferir os 3 vínculos de semana; decidir os demais.
4. Validar as versões repetidas (salmo, “Meus pensamentos”, “Para mim”).
5. Desmarcar `naoListar` somente após confirmar dia/vínculo/vídeo.
