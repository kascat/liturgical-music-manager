# Plano: Negrito simples na cifra (HTML mínimo no cadastro)

**Status:** 📝 anotado / planejado (não implementado) — anotado para **outra entrega**.
**Área:** `Canto.cifra`, `composables/useCifra.ts`, `pages/admin/cantos/[id].vue`,
`components/ListaCantoCard.vue`, `server/api/cantos/exportar-docx.post.ts`.
**Relacionado:** `canto-visualizacao-layout-e-links.md` (editor da `/lista`),
`docs/api/admin.md`, `docs/frontend.md`.

---

## 1. Objetivo

Permitir **negrito** em partes da cifra/letra **já no cadastro do canto** (ex.: o
**refrão**), salvando `Canto.cifra` com **HTML simples** — **somente negrito**
(`<strong>`/`<b>`), sem outras formatações.

- Hoje `Canto.cifra` é **texto puro**; os acordes ficam em negrito automaticamente pela
  detecção de linhas de acorde (`useCifra.ts`).
- Na **edição da `/lista`** já existe um editor `contenteditable` com botão de negrito
  (mas isso não é salvo no canto — vale só para aquela visualização/impressão/`.docx`).
- A ideia é ter o mesmo recurso **no cadastro**, com botão de negrito **e atalho `Ctrl+B`**.

## 2. Comportamento desejado

- No `/admin/cantos/[id]`, o campo da cifra passa a ser um editor que:
  - permite selecionar texto e aplicar **negrito** (botão + `Ctrl+B`);
  - salva o HTML resultante (apenas `<strong>`/`<b>`) em `Canto.cifra`.
- A exibição (`/canto/[id]`, `/lista`, `/dia`) preserva o negrito aplicado, mantendo os
  **acordes em negrito automático**.
- Sem outras formatações (itálico, cores, listas, etc.) — só negrito.

## 3. Desafios técnicos

1. **Detecção de acordes com HTML**: `isChordLine`/`renderCifra` operam sobre texto puro.
   Se a linha de acorde contiver tags de negrito, a detecção pode falhar. É preciso
   **remover as tags** antes de testar/detectar a linha de acorde.
2. **`escapeHtml` atual**: `renderCifra`/`renderLetra`/`renderCifraTransposta` fazem
   `escapeHtml` em todo o texto — isso **quebraria** HTML já salvo (mostraria as tags).
   Solução: **sanitizar** permitindo apenas `<strong>`/`<b>` e **não escapar** essas tags.
3. **Transposição preservando negrito**: `applyTransposeToEditor` (na `/lista`) hoje
   re-renderiza a partir do `textContent`, **perdendo** a formatação. Precisa preservar os
   trechos em negrito ao transpor.
4. **Segurança**: sanitizar no **servidor** (ou no cliente, antes de salvar) para permitir
   **apenas** negrito, evitando XSS.
5. **Exportação `.docx`**: `htmlParaTextRuns` (`exportar-docx.post.ts`) **já** interpreta
   `<strong>`/`<b>` como negrito — provavelmente não precisa mudar, mas validar.
6. **`renderLetra`** (modo letra): hoje remove linhas de acorde; precisa continuar
   funcionando com HTML e preservar o negrito do restante.

## 4. Decisões ❓

- Representação salva: normalizar para `<strong>` (evitar `<b>`)? Remover atributos?
- Onde sanitizar: no `POST/PUT /api/admin/cantos` (servidor) e/ou no editor.
- Como tratar negrito **em linha de acorde** (faz sentido? ou negrito só na letra?).
- Persistir negrito no `Canto.cifra` afeta a **transposição** e a **impressão** — validar.
- Reaproveitar o mesmo editor/atalho da `/lista` (extrair componente comum?).

## 5. Pontos de código a alterar

- `composables/useCifra.ts`: detectar acordes ignorando tags; preservar/sanitizar HTML.
- `pages/admin/cantos/[id].vue`: editor com negrito + `Ctrl+B` no campo da cifra.
- `components/ListaCantoCard.vue`: atalho `Ctrl+B` (hoje só botão) e preservar negrito na
  transposição.
- `server/api/admin/cantos/index.ts` e `[id].ts`: sanitizar `cifra` (permitir só negrito).
- `server/api/cantos/exportar-docx.post.ts`: validar (já lê `<strong>`).
- `docs/frontend.md`, `docs/api/admin.md`, `docs/banco-de-dados.md`.

## 6. Observações

- Manter `white-space: pre` e a fonte monoespaçada (paridade com o `.docx`).
- Testar com: cifra com refrão em negrito, transposição, modo letra, impressão e `.docx`.
