# Fontes web para cadastro de cantos

> Documento de apoio ao `PROCESSO.md`. Toda importação de cantos deve **consultar as fontes
> abaixo quando fizer sentido**, registrar os links usados na pasta da semana e **enriquecer**
> o canto existente em vez de duplicar.

## 1. Fonte primária da semana — post do Instagram + playlist

- **Instagram:** link do post enviado pelo dono (ex.:
  `https://www.instagram.com/p/DgVDc4QFagS/?img_index=1`). O carrossel pode ser lido pelo
  endpoint de embed:
  `https://www.instagram.com/p/<shortcode>/embed/captioned/` — o JSON contém
  `edge_sidecar_to_children` com todas as imagens. Transcrever em `extracao.md`.
- **YouTube:** a playlist indicada na legenda (ex.: `PLVOCtzagiCr8`). Listar com
  `yt-dlp --flat-playlist --dump-single-json <url>`. O canal costuma ser
  **Leonardo Filgueira** (`https://www.youtube.com/@leo-filgueira/playlists`), que também
  mantém playlists de outras semanas.
- **Uso:** o post é o **guia de momentos/vínculos**; a playlist fornece os vídeos. Quando o
  mesmo canto aparece em outra fonte, **enriquecer** o mesmo registro (mais links/áudio).

## 2. gradualromano.com.br (antífonas do Gradual + salmos)

- O próprio Pocket Terço aponta as melodias das antífonas: cada JSON canônico tem
  `melodia` (`https://gradualromano.com.br/a/<slug>-<entrada|ofertorio|comunhao>-<ciclo>`)
  e o salmo tem `video` (YouTube).
- **Como importar:** `npm run cantos:gradual -- --dias=<slug1,slug2> [--apply]`
  (`scripts/importar-gradualromano.ts`). Ele busca as páginas, extrai compositores, vídeo,
  partitura e cifra e cria/enriquece as antífonas e salmos do dia.
- **Uso:** fonte principal para **antífonas de entrada/ofertorio/comunhão** e **salmos** dos
  dias férias/santos que não vêm no post do Instagram. Conferir a correspondência da
  antífona (a nota gerada diz “Conferir correspondência”).

## 3. Hinário Católico — partituras e repertório dominical

- **Repertório por domingo:** `https://hinariocatolico.com.br/domingos/<slug>.html`
  (ex.: `2o-domingo-do-advento-ano-b.html`). Traz a lista do Folheto Povo de Deus
  (Arquidiocese de São Paulo), com compositores e links.
- **Página do canto:** cada título leva a `https://hinariocatolico.com.br/canto/<slug>.html`,
  com **PDF da partitura** (Google Drive) e dados de autoria/coleção.
- **Oficina do Antifonário:** `https://hinariocatolico.com.br/oficina.html?data=AAAA-MM-DD`
  (ou `?id=<n>&tune=<...>`) — antífonas com partitura interativa.
- **Caderno do domingo:** a página do domingo oferece “Caderno de partituras (PDF)” no Drive.
- **Uso:** a princípio o repertório é **liturgicamente correto**; usar para conferir/enriquecer
  os cantos do post com **partitura** e autoria. Se o mesmo canto já existe (título/autor),
  adicionar o link de partitura ao registro existente.

## 4. Edições CNBB — Drive (cadernos + áudios) e YouTube

### 4.1 Drive (navegável)

- **Raiz:** `https://drive.google.com/drive/folders/1BrCJskeBmrjRb_XgHsShBwnvFYGap8Gs`
  (pastas por ano: 2024, 2025, 2026, 2027).
- **Navegação sem API:** `https://drive.google.com/embeddedfolderview?id=<FOLDER_ID>` retorna
  a listagem simples (pastas/arquivos) e os links `file/d/<id>/view`. Ex.:
  - 2026: `15Rs_KG7jkJc5c3H_OlS0RX5qlTcY5BCc`
  - Dezembro: `1_nvsHDFhcPwvsFhPd6mO7lJVYvu-4_rC`
  - Áudios do 2º Domingo do Advento (Ano B): `1pxNzx7sHSt-bm97HVl9p1y_BTAIht_IW`
  - Áudios da Imaculada Conceição (Ano B): `1QOsdSHF54QOdcu0GQms9YV30naL3xz0E`
- **Conteúdo:** PDFs “Caderno_<celebração>_Ano X_2026.pdf” (partituras) e pastas
  “Áudios_<celebração>” com MP3s por momento (Refrão Orante, Abertura, Salmo, Aclamação,
  Oferendas, Comunhão, Invocação ao Espírito, Saudação à Virgem).
- **Uso:** anexar os **áudios** como `Link` tipo `Audio` e o **caderno** como `Partitura` ao
  canto correspondente (quando o título/momento confirmar). Também serve para descobrir
  cantos que não estão no post (ex.: Refrão Orante, Invocação ao Espírito).

### 4.2 YouTube

- **Canal:** `https://www.youtube.com/@CNBBEDICOES/playlists`.
- **Exemplo (2º Domingo do Advento, Ano B):**
  `https://www.youtube.com/playlist?list=PLA3udg3vLd08` — 8 vídeos, um por momento.
- **Uso:** casar por título/momento com os cantos do post/Drive e adicionar como `Video`.
  Muitos vídeos da CNBB são **em inglês** (ex.: “Behold, the Lord Comes from Afar!”); registrar
  na descrição que é a versão em inglês da mesma antífona.

## 5. Outras fontes úteis

- **Antifonário oficial da CNBB — entrada (Tempo Comum):**
  `https://www.youtube.com/playlist?list=PL-YY1dHwh9-8J4Kf5d0hhvaUUkZLwrYVb`
  (referência para antífonas de entrada; não é Advento, mas serve de padrão).
- **Delphimporto (YouTube):** `https://www.youtube.com/@delphimporto/playlists` — autor do
  Hinário Católico; playlists por tempo/celebração.
- **Álbum/playlist de Advento (exemplo):**
  `https://www.youtube.com/playlist?list=OLAK5uy_nc1D2tCoZUz5r2C9slP4nv_QOYW1vE3jA`
- **Leo Filgueira (canal das playlists do post):**
  `https://www.youtube.com/@leo-filgueira/playlists`.

## 6. Regras de uso e enriquecimento

1. **Post primeiro:** extrair o repertório/momentos do post; a playlist dá os vídeos.
2. **Cruzar fontes:** se o canto aparece no Hinário/CNBB/gradual, **enriquecer** o mesmo
   `Canto` (links de partitura/áudio/vídeo, autores, referência) — não criar duplicata.
3. **Deduplicar:** mesmo título + mesmo autor/versão = mesmo canto; versões com vídeo/autor
   distinto podem ser registros distintos (ex.: salmos com 18 compositores).
4. **Sem vídeo/partitura?** manter o canto listado com `rascunho` e registrar a pendência.
5. **Registrar as fontes usadas** em `<ano>-<slug>/post.json`, `relatorio.md` e, se necessário,
   `matches.md`/`vinculos.json`.
6. **Nada de commit/push** sem pedido explícito do dono.
