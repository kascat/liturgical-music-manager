# Fonte — Gradual Romano / Simples

> **id:** `gradual-romano` · **tipo:** site colaborativo (beta) · **idioma:** pt-BR + latim
> **Status:** ✅ mapeada (2026-10-30) · **Decisão:** **usar para antífonas do Gradual, referências e
> melodias/partituras**; **não** para leituras/orações; texto público pode estar mascarado.

## 1. Acesso

- Base: `https://gradualromano.com.br/`
- Busca: `https://gradualromano.com.br/busca?q=<celebração>`.
- Página de antífona (padrão usado pelo PT):
  `/a/<slug-da-celebracao>-{entrada|ofertorio|comunhao}-<abc>`
  (ex.: `/a/30o-domingo-do-tempo-comum-ofertorio-abc`).
- Histórico (`/historico`) e login (`/entrar`) para salvar/publicar melodias.
- O PT já guarda links de melodia do Gradual em `melodia` (`.../a/<slug>-{entrada|ofertorio|comunhao}-*`).

## 2. Cobertura observada

- Antífonas do **Gradual Romano** e do **Gradual Simples** para celebrações (domingos, solenidades,
  santos, tempo comum/pascal etc.).
- Cada página traz: celebração, parte (entrada/ofertório/comunhão), ciclo (ABC quando aplicável),
  **latim**, **português**, referência, **melodias** (YouTube), **partituras** (MuseScore) e créditos.
- Beta/colaborativo: cobertura e qualidade variam; nem toda celebração tem página.
- **Texto público mascarado**: a resposta contém `publicTextDisplayMode: "masked"` e textos como
  `"Domine, vivif [...] stimonia tua."` — o texto completo pode exigir login/contribuição. As
  **referências e melodias** são públicas.

## 3. O que fornece bem

- **Antífonas do Gradual** (entrada, ofertório, comunhão) com **latim** e **português** (quando
  integralmente visíveis).
- **Referências** e **melodias/partituras** (YouTube/MuseScore) — útil para `melodia`/`partitura`.
- **Ciclo** (ABC) e organização por celebração — bom para conferir variantes de ciclo.
- Serve para **conferir a proveniência** das antífonas do PT (o link de melodia é indício forte).

## 4. O que **não** fornece / limitações

- **Sem leituras, salmo, aclamação, evangelho ou orações presidenciais**.
- **Texto público mascarado** em pelo menos algumas páginas; não confiar no texto exibido sem
  verificar/expandir/login.
- Cobertura colaborativa/irregular; pode não ter o dia.
- Melodias/compositores são **contribuições de usuários**; partituras externas (MuseScore) podem
  sair do ar.
- Não é fonte oficial do Missal/Gradual (embora se proponha a transcrevê-lo).

## 5. Como usar na curadoria

1. Para uma antífona do Gradual, localizar a página pela busca/celebração.
2. Usar **referência + latim/português + melodia/partitura**; se o texto estiver mascarado, não
   completar por conta própria — use o PT (que já traz o texto) ou outra fonte e registre.
3. Para conferir a **variante de ciclo** (ABC), comparar com o PT/ocorrências.
4. Registrar `fonte: "gradual-romano"`, URL e data; se usar melodia, preencher `melodia`/`partitura`.
5. Para Comuns, usar CDML; o Gradual não é o lugar das orações.

## 6. Amostras verificadas

- `/a/30o-domingo-do-tempo-comum-ofertorio-abc` — ofertório do 30º Domingo do TC (ABC), latim/português,
  referência, melodia e partitura; texto público mascarado.
- Home/busca — navegação por celebração.

## 7. Decisão

**Usar** para **antífonas do Gradual, referências e melodias/partituras**. **Não descartar.** Não usar
como fonte de texto integral quando mascarado; não usar para leituras/orações.

## 7. Importador de melodias → cantos (2026-11-28)

- **Script:** `scripts/importar-gradualromano.ts` (`npm run cantos:gradual -- --dias=... [--apply]`).
- **Entrada:** os JSONs de trabalho `data/liturgia/conteudo/dias/<slug>.json`:
  - `antifona_entrada` (variante `gradual`) → `melodia`;
  - `antifona_ofertorio` → `melodia`;
  - `antifona_comunhao` (variante `gradual`) → `melodia`;
  - `salmo_1` → `video` (YouTube do PT).
- **Como lê a página:** a página é Next.js; o objeto público fica no `self.__next_f` (JSON SSR) em
  `selectedItem`, com `celebration`, `itemType`, `variants` (texto/referência mascarados) e
  **`melodies`** (`youtubeVideoId`, `scoreUrl`, `chordSheetUrl`, `composers`, `languageVersion`).
- **Regras de vínculo:**
  - antífonas da **página do domingo** (`1o-domingo-do-advento-*-abc`): `CantoDia` no domingo +
    `Canto.semanas=["advento-1"]` (o **Gradual** do domingo vale nas férias);
  - páginas com **sufixo de dia** (`-quarta-feira`, `-sexta-feira`, …): `CantoDia` **só no dia**;
  - antífonas de **santo** (ex.: `sao-francisco-xavier-*`): `CantoDia` no santo;
  - **salmo do PT**: canto com `momentos=["Salmo"]`, `CantoDia` no dia e `CantoConteudo` no
    `salmo_1` (domingo: `anos` A/B/C pelo ciclo; férias: sem restrição).
  - vínculo ao item litúrgico via `CantoConteudo` (slot `antifona_*` gradual / `salmo_1`).
- **Dados aproveitados:** vídeo YouTube, compositores, partitura (`scoreUrl`), cifra
  (`chordSheetUrl`) e links de partitura/cifra da descrição do YouTube.
- **Flags:** novos cantos entram com `naoListar=true`, `rascunho=true`, `sugestao=true` (revisão).
- **Cobertura:** colaborativa; se a página não tiver melodias (ex.: Santo André em 2026-11-28),
  o script não cria canto e não falha.
