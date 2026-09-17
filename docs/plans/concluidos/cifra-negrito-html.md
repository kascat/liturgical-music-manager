# Plano: Negrito simples na cifra (HTML mínimo no cadastro)

**Status:** ✅ implementado.
**Área:** `Canto.cifra`, `composables/useCifra.ts`, `utils/cifra-html.ts` (novo),
`server/utils/cifra-html.ts` (novo), `pages/admin/cantos/[id].vue`, `pages/lista.vue`,
`components/ListaCantoCard.vue`, `server/api/admin/cantos/{index,[id]}.ts`,
`server/api/cantos/exportar-docx.post.ts`.
**Relacionado:** `canto-visualizacao-layout-e-links.md` (editor da `/lista`),
`docs/api/admin.md`, `docs/frontend.md`, `docs/banco-de-dados.md`.

---

## 1. Objetivo

Permitir **negrito** em partes da cifra/letra **já no cadastro do canto** (ex.: o
**refrão**), salvando `Canto.cifra` com HTML mínimo — **somente negrito**.

Requisitos duros:

1. **Não afetar a detecção de acordes** nem a transposição/impressão/`.docx`.
2. Aceitar negrito em **várias formas** na entrada (`<b>`, `<strong>`, com atributos,
   maiúsculas, aninhado, vindo de `contenteditable`/colagem do Word).
3. **Compatibilidade total** com os cantos atuais (texto puro, sem HTML): nenhum precisa
   de migração e o comportamento exibido não pode mudar.

## 2. Decisão de formato: "texto puro + `<strong>`" (canônico)

`Canto.cifra` passa a ser um texto em que **apenas** trechos em negrito são envolvidos por
`<strong>`; **todo o resto continua literal** (não escapado). Não há atributos nem outras
tags.

```
C      G7
<strong>Tanto Deus amou o mundo</strong>
Que deu seu Filho unigênito
```

Por que assim:

- Um canto **sem negrito permanece byte a byte igual** ao que já existe (fast-path: se não
  há `<`/`&`, devolve a string como está) → **zero migração**.
- A renderização continua **escapando** o texto literal e só **reemite** o `<strong>`;
  portanto `&`, `<`, `>` digitados pelo usuário seguem seguros e corretos.
- O `.docx` (`htmlParaTextRuns`) **já** entende `<strong>`/`<b>` — reaproveita.
- `v-html` exibe direto; o CSS `white-space: pre` + monoespaçada é preservado.

> Alternativas descartadas: markup próprio (`**negrito**`) — conflita com cifra e exige
> conversão em todo lugar; armazenar HTML escapado — quebraria os cantos legados.

## 3. Compatibilidade (contrato)

- `Canto.cifra` é interpretado como **"texto puro + `<strong>`"**.
- Se a linha **não** tem `<strong>`/`<b>`, o resultado de `renderCifra`/`renderLetra`/
  `renderCifraTransposta` é **idêntico ao atual** (`escapeHtml` puro).
- Linhas que **já** tiverem `<b>`/`<strong>` (dados legados eventuais) passam a ser
  exibidas com negrito em vez de mostrar as tags — melhora, sem regressão.
- Nada de migração de banco. (Opcional: script `db:normalizar-cifras` para reescrever
  `<b>`→`<strong>` em massa; só se aparecer volume.)

## 4. Normalização / sanitização ("várias formas")

Função pura `normalizarCifraHtml(input): string` (isomórfica, sem DOM), aplicada **no
cliente antes de enviar** e **de novo no servidor** (defesa em profundidade):

1. **Fast-path**: sem `<` e sem `&` → devolve igual (garante compatibilidade).
2. Remove blocos perigosos: `<script>…</script>`, `<style>…</style>` (com conteúdo).
3. `<br>`, `<br/>`, `<br />` → `\n`.
4. Limites de bloco → `\n`: `</div>`, `</p>`, `</li>`, `<div>`, `<p>` (colagem/`contenteditable`).
5. **Normaliza negrito**: `<(b|strong)\b[^>]*>` → `<strong>` e `</(b|strong)>` →
   `</strong>` (case-insensitive; descarta atributos, inclusive `class="cifra-acordes"`).
   *(Opcional, colagem do Word: `<span style="font-weight: bold|700">…</span>` →
   `<strong>…</strong>`.)*
6. **Remove todas as outras tags** (`<[^>]+>`), mantendo o texto interno.
7. Decodifica entidades: `&amp; &lt; &gt; &nbsp; &quot; &#39;` e numéricas → literais.
8. **Remove negrito redundante/inválido**: `<strong></strong>`, `<strong>   </strong>`,
   `<strong><strong>` → `<strong>`, `</strong></strong>` → `</strong>`,
   `</strong><strong>` → `` (merge).
9. **Rebalanceia por linha** (negrito não cruza `\n`): se a linha começa dentro de um
   `<strong>`, reabre no início; se termina aberto, fecha no fim.
10. **Limpa negrito de linha de acorde**: se a linha (sem tags) é linha de acorde,
    guarda o **texto puro** (acorde já é negrito automático na renderização).
11. Remove `<strong>` órfão de fechamento/abertura no fim.

Exemplos (entrada → canônico):

| Entrada (editor/colagem) | Canônico salvo |
|---|---|
| `<b>refrão</b>` | `<strong>refrão</strong>` |
| `<STRONG class="x">a</STRONG>` | `<strong>a</strong>` |
| `a<br>b` | `a`⏎`b` |
| `<div>a</div><div>b</div>` | `a`⏎`b` |
| `a&nbsp;&nbsp;b` | `a  b` |
| `<strong>a`⏎`b</strong>` | `<strong>a</strong>`⏎`<strong>b</strong>` |
| `<strong>C</strong>  G7` (linha de acorde) | `C  G7` |
| `<script>x</script>letra` | `letra` |

## 5. Detecção de acordes e renderização (`composables/useCifra.ts`)

Novos helpers:

- `temNegritoHtml(s): boolean` → `/<(?:\/?)(?:strong|b)(?:\s[^>]*)?>/i`.
- `stripNegritoHtml(s): string` → remove **somente** tags de negrito (mantém `<`/`&`
  literais intactos para o escape posterior).
- `preservarNegrito(line): string` → tokeniza a linha por `<strong>`/`</strong>`
  (tolerante a `<b>`/atributos), faz `escapeHtml` do texto entre tags e reemite
  `<strong>`; fecha negrito aberto no fim da linha.

Alterações:

- `renderCifra(cifra)`:
  ```ts
  const plain = stripNegritoHtml(line)
  if (isChordLine(plain)) return `<strong class="cifra-acordes">${escapeHtml(plain)}</strong>`
  return preservarNegrito(line)   // === escapeHtml(line) quando não há negrito
  ```
- `renderLetra(cifra)`: filtra por `isChordLine(stripNegritoHtml(line))` e devolve
  `preservarNegrito(line)` (negrito preservado no modo letra).
- `renderCifraTransposta(...)`: idem para decidir acorde vs. letra; transposição opera
  sobre o `plain` (acorde), e linhas de letra saem por `preservarNegrito` (negrito
  preservado, sem transpor). O atalho `semitones === 0` continua caindo em `renderCifra`.

**Garantia "sem afetar as cifras":** como a decisão de acorde usa sempre o texto **sem
tags**, a detecção e o alinhamento de espaços permanecem exatamente os de hoje.

## 6. Conversão editor ↔ canônico

- `utils/cifra-html.ts` (novo, universal): exporta `normalizarCifraHtml` e
  `temNegritoHtml` (puras).
- `extrairCanonicoDoEditor(el: HTMLElement): string` (client-only, via DOM): percorre os
  nós; texto → texto (`textContent` já decodifica entidades); `<br>`/blocos → `\n`;
  `<strong>`/`<b>` → emite `<strong>`/`</strong>`; por fim passa por `normalizarCifraHtml`.
- `server/utils/cifra-html.ts` (novo): `sanitizarCifra(input)` reusa
  `normalizarCifraHtml`; retorna `null` quando vazio.

## 7. Alterações por arquivo

### 7.1 `composables/useCifra.ts`
- Adicionar `temNegritoHtml`, `stripNegritoHtml`, `preservarNegrito`.
- Atualizar `renderCifra`, `renderLetra`, `renderCifraTransposta` (seção 5).
- Manter `escapeHtml` e a assinatura pública (sem quebrar chamadas atuais).

### 7.2 `utils/cifra-html.ts` (novo)
- `normalizarCifraHtml`, `temNegritoHtml` e `extrairCanonicoDoEditor`.

### 7.3 `server/utils/cifra-html.ts` (novo)
- `sanitizarCifra` (usa o módulo compartilhado). Aplicar em:
  - `server/api/admin/cantos/index.ts` (POST): `cifra: sanitizarCifra(body.cifra)`.
  - `server/api/admin/cantos/[id].ts` (PUT): idem.

### 7.4 `pages/admin/cantos/[id].vue`
- Trocar o `<textarea v-model="form.cifra">` por um `contenteditable` (monoespaçado,
  `white-space: pre`, mesmas classes visuais) + barra com botão **N** e dica.
- Atalhos: `@keydown.ctrl.b.prevent` e `@keydown.meta.b.prevent` → `document.execCommand('bold')`.
- **Carregar**: após preencher `form.cifra`, `nextTick(() => { editor.innerHTML = renderCifra(form.value.cifra) })`.
- **Salvar**: antes de montar o payload,
  `form.value.cifra = normalizarCifraHtml(extrairCanonicoDoEditor(editorEl))`.
- `form.cifra` continua sendo o canônico; o editor é a fonte no momento do save.

### 7.5 `pages/lista.vue`
- `htmlBaseById[id]` passa a guardar o **canônico** (`canto.cifra`), não o HTML renderizado.
- `initEditor`: `el.innerHTML = renderCifraTransposta(canto.cifra, 0)`.
- `applyTransposeToEditor` (preserva negrito + edições):
  1. `atual = extrairCanonicoDoEditor(el)`;
  2. `baseAcordes = canônicoBase.split('\n').filter(linhaDeAcorde)`;
  3. nas linhas de acorde do `atual`, substituir pela acorde-base **na ordem** (mesma
     estratégia de índice de hoje, agora por linha);
  4. `el.innerHTML = renderCifraTransposta(linhas.join('\n'), semitones, prefer)`.
- `onEditorInput`: mantém `cifrasEditadas[id] = el.innerHTML` (usado no `.docx`).
- `remontarEditores`: usar `c.cifra` como base.

### 7.6 `components/ListaCantoCard.vue`
- `cifraRenderizada` já usa `renderCifra` (passa a preservar negrito).
- Opcional: `@keydown.ctrl.b.prevent` / `.meta` no editor disparando `emit('negrito')`
  para paridade com o cadastro.

### 7.7 `server/api/cantos/exportar-docx.post.ts`
- O caminho principal (`cifrasEditadas`) já interpreta `<strong>` — sem mudança.
- **Corrigir o fallback** `else if (canto.cifra)` para usar `htmlParaTextRuns(canto.cifra)`
  (hoje imprime as tags literais se houver negrito salvo). Validar quebras/linhas vazias.

## 8. Segurança

- Whitelist rígida: **só** `<strong>` (sem atributos). Sem `<a>`, `<img>`, eventos ou
  `style` → sem XSS.
- Sanitização **no servidor** em toda escrita de `cifra` (não confiar só no cliente).
- `stripNegritoHtml` só remove tags de negrito; `<`/`&` literais são escapados na saída.

## 9. Testes / checklist de validação

- [ ] Canto **legado** (texto puro): exibição, modo letra, transposição, impressão e
      `.docx` **idênticos** a antes.
- [ ] Canto novo com refrão em negrito: negrito aparece em `/canto/[id]`, `/lista` (cifra
      e letra), impressão e `.docx`.
- [ ] Negrito em **várias formas** no editor (`<b>`, `<strong>`, atributos, colagem com
      `<div>`/`<br>`/`&nbsp;`) → salva canônico correto.
- [ ] Linha de acorde com negrito → acorde detectado e destacado normalmente.
- [ ] Transpor (−6..+6, #/b) preserva o negrito da letra e não desalinha acordes.
- [ ] Editar letra na `/lista` + transpor preserva as edições.
- [ ] `Ctrl+B` no cadastro e na `/lista`.
- [ ] Servidor rejeita/normaliza payloads maliciosos (`<script>`, `onerror`, `<img>`).
- [ ] Sem negrito → `cifra` salva sem HTML.

> Sem framework de testes no projeto. Opcional: `scripts/test-cifra-html.ts` + script
> `npm run test:cifra` no estilo do `test:liturgical`, cobrindo a tabela da seção 4 e a
> matriz de compatibilidade.

## 10. Passos de implementação

1. `composables/useCifra.ts`: helpers + render (seção 5). Validar regressão com canto
   legado antes de seguir.
2. `utils/cifra-html.ts` + `server/utils/cifra-html.ts`: normalizador e `sanitizarCifra`.
3. `server/api/admin/cantos/{index,[id]}.ts`: sanitizar na escrita.
4. `pages/admin/cantos/[id].vue`: editor com negrito + `Ctrl+B` + load/save canônico.
5. `pages/lista.vue` (+ `ListaCantoCard.vue` opcional): transposição preservando negrito.
6. `server/api/cantos/exportar-docx.post.ts`: corrigir fallback.
7. Docs: `docs/frontend.md`, `docs/api/admin.md`, `docs/banco-de-dados.md`,
   `docs/estado-atual.md` e marcar o item no `docs/plans/roadmap.md`.
8. `npm run build` e rodar o checklist da seção 9.

## 11. Riscos e mitigação

- **`contenteditable` divergente entre navegadores** (gera `<b>` vs `<strong>`, `<div>`):
  mitigado pela normalização tolerante e pelo `extrairCanonicoDoEditor`.
- **Negrito cruzando linhas**: mitigado pelo rebalanceamento por linha (seção 4.9).
- **Perda de negrito na transposição da `/lista`**: reescrita de
  `applyTransposeToEditor` em cima do texto canônico.
- **Regressão em cantos legados**: fast-path e testes da seção 9.
