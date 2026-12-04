# Revisão de vínculos — 1ª Semana do Advento (2026-11-29)

> **Status:** ✅ revisão concluída (2026-12-03). Cantos do post do 1º Domingo do Advento
> revisados e finalizados; liturgia da semana revisada/reimportada junto com a revisão de
> textos das 3 últimas importações (ver `docs/liturgia/conteudo/PENDENCIAS.md` #35).

## 1. Fonte e escopo

- **Post (Instagram):** https://www.instagram.com/p/DgC3zUkFTeB/
- **Playlist (YouTube):** https://youtube.com/playlist?list=PLe4xSo2E7DCM
- **Dia:** `adv-s1-dom` (Domingo da 1ª Semana do Advento) · **Semana:** `advento-1`
- **Ano litúrgico:** B (2026) — o post sugere o Ano A; os cantos são estáveis A/B/C,
  não recebem restrição de ano.
- **Artefatos:** `post.json`, `youtube.jsonl`, `youtube-details.json`, `extracao.md`,
  `matches.md`, `decisao.final.json`, `relatorio.md`.

## 2. Liturgia usada como base

- `adv-s1-dom` com ciclo **A/B/C** (leituras/salmo/evangelho próprios de cada ciclo).
- Férias `adv-s1-seg` … `adv-s1-sab` e memórias (Santo André, São Francisco Xavier,
  São João Damasceno) conferidas com a fonte local + PT (HTML coletado até 2026-12-05).
- A revisão de textos (contaminação por seção vizinha) está em
  [`../../../../liturgia/conteudo/REVISAO-TEXTOS-3-IMPORTACOES.md`](../../../../liturgia/conteudo/REVISAO-TEXTOS-3-IMPORTACOES.md).

## 3. Classificação dos cantos

**119 itens** do post (todos vinculados a `adv-s1-dom`):

| Classe | Qtde | Situação |
|---|---:|---|
| Próprios da celebração (Abertura/Salmo/Aclamação/Ofertar/Comunhão) | 101 | listados; vídeo conferido |
| **Velas** (acendimento da coroa) | 9 | listados (antes ocultos por pendência) |
| **Final** (Marianos/finais do Advento) | 9 | listados (antes ocultos por pendência) |
| Sem vídeo | 7 | listados; seguem `rascunho` até achar vídeo/partitura |
| Com cifra | 5 | `sugestao=false` (não exibem “Sem cifra”) |

- **Flags finais:** `naoListar=false` para **todos**; `rascunho=false` para os 112 com
  vídeo e `rascunho=true` para os 7 sem vídeo; `sugestao` (= “Sem cifra”) conforme exista
  cifra. As 18 músicas de **Velas/Final** foram revisadas e liberadas.
- **Correção de título:** `#517` (“Vigia esperando a autora”) → **“Vigia esperando a aurora”**.

## 4. Incertezas assumidas (não bloqueiam)

- **7 sem vídeo:** `#22` A Ti Senhor, eu elevo a minha alma; `#43` Salmo 79(80) (Frei Joel
  Postma); `#61` Aleluia — Vem mostrar-nos; `#63` Aleluia — Mostrai-nos (Paulo Neto);
  `#68` Aleluia — Mostrai-nos (D.R.); `#94` O Senhor dará a sua bênção; `#108` As colinas
  vão ser abaixadas.
- **24 matches com score < 0,55** (título do vídeo não repete o título do post): conferidos
  por crédito/descrição; os casos de título em inglês (#10, #39) são a mesma antífona em
  inglês. O `#31` é **correto**: o post declara “Música Base: Quando virá, Senhor, o dia”,
  por isso o título do vídeo diverge do nome do canto.
- Versões com vídeo/autor distintos foram mantidas como cantos distintos (não duplicar
  títulos iguais sem comparar crédito/vídeo).

## 5. Validação

- `/api/dia/cantos?data=2026-11-29` responde com os grupos/momentos da celebração.
- `naoListar=0` em todos os 128 vínculos diretos de `adv-s1-dom` (119 do post + antífonas
  do Gradual já existentes).
- `rascunho=1` apenas nos 7 sem vídeo; `sugestao` reflete “Sem cifra”.
- `npm run liturgia:validar`, `test:liturgia-conteudo`, `test:liturgical` e
  `test:regras-cantos` sem erros após a reimportação.
