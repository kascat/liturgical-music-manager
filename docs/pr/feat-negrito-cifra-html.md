## Descrição

Permite **negrito** em trechos da cifra/letra **no cadastro do canto** (ex.: o refrão) e
preserva esse negrito na visualização, na `/lista` (inclusive transpondo) e no `.docx`.

Para isso, `Canto.cifra` passa a ser um **"texto puro + `<strong>`"**: só o negrito é
envolvido por `<strong>` (sem atributos) e todo o resto permanece literal. Cantos legados
(texto puro, sem HTML) **não precisam de migração** e continuam com exibição/comportamento
idênticos (fast-path no normalizador e render inalterado sem tags).

O cadastro aceita negrito em **várias formas** (HTML de `contenteditable`/colagem do Word):
`<b>`/`<strong>` com atributos/maiúsculas, `<br>`/blocos, `&nbsp;`/entidades e
`span` com `font-weight:bold`. Tudo é normalizado e sanitizado para apenas `<strong>`.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [ ] `refactor` — refatoração sem mudança de comportamento
- [ ] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- **Composables:** `composables/useCifra.ts` (`isChordLine` exportado; `temNegritoHtml`,
  `stripNegritoHtml`, `preservarNegrito`; `renderCifra`/`renderLetra`/
  `renderCifraTransposta` preservam negrito e detectam acordes ignorando tags).
- **Utils:** `utils/cifra-html.ts` (novo — `normalizarCifraHtml`, `extrairCanonicoDoEditor`),
  `server/utils/cifra-html.ts` (novo — `sanitizarCifra`).
- **API:** `server/api/admin/cantos/index.ts`, `server/api/admin/cantos/[id].ts`
  (sanitização da cifra), `server/api/cantos/exportar-docx.post.ts` (fallback interpreta HTML).
- **Páginas/Componentes:** `pages/admin/cantos/[id].vue` (editor com botão **N** e `Ctrl+B`),
  `pages/lista.vue` (transposição sobre texto canônico preservando negrito),
  `components/ListaCantoCard.vue` (`Ctrl+B`).
- **Docs:** `docs/frontend.md`, `docs/api/admin.md`, `docs/banco-de-dados.md`,
  `docs/estado-atual.md`, `docs/plans/roadmap.md`; plano movido para
  `docs/plans/concluidos/cifra-negrito-html.md`.

> Inclui também ajustes de documentação anteriores: remoção do plano de "momento por
> vínculo" (descartado) e novo plano `docs/plans/cantos-associacao-normalizada.md`.

## Como testar

1. Em `/admin/cantos/[id]`, selecionar um trecho da cifra e aplicar negrito (botão **N** ou
   `Ctrl+B`); salvar e conferir o negrito em `/canto/[id]`, `/lista` (modos cifra e letra) e
   no `.docx`.
2. Transpor a cifra na `/lista` (−6..+6, `#`/`b`) e confirmar que o negrito da letra é
   preservado e os acordes continuam alinhados.
3. Colar texto com `<b>`, `<div>`/`<br>` e `&nbsp;` no editor e confirmar que salva apenas
   `<strong>` (sem outras tags).
4. Abrir um canto **legado** (sem HTML) e confirmar que exibição, modo letra, transposição,
   impressão e `.docx` seguem idênticos.

## Checklist

- [x] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

<!-- Ex.: Closes #123 -->
