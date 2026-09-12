# Plano: Layout da `/lista`, transposição na query string e aviso de edição

**Status:** 📝 parcial — itens 1 (layout: header full width + menu à direita) e 3 (aviso de
edição) ✅ concluídos; **transpose na query string** pendente.
**Área:** `pages/lista.vue`, `components/ListaHeader.vue`, `components/ListaSidebar.vue`,
`components/ListaCantoCard.vue`, `server/api/listas/*` e model `ListaCantos`.

> Backlog de ideias. Nada implementado. Itens com **❓** dependem de decisão.

---

## 1. Menu de edição à direita + cabeçalho full width

### Situação atual
- `pages/lista.vue`: o wrapper `.lista-page` tem `max-width: 860px` (ou `1280px` no modo
  edição) e contém o `ListaHeader` **e** o `.lista-layout`.
- `.lista-layout` (modo edição) é um grid `380px minmax(0, 1fr)`, com a `ListaSidebar`
  como **primeira** coluna (esquerda) e o conteúdo dos cantos à direita.
- Como o header está dentro do wrapper que muda de largura, ele **encolhe/cresce** junto
  com o modo de edição.

### Comportamento desejado
- **Cabeçalho** (título + botões de ação) **full width**, independente de estar em modo
  edição ou não.
- **Menu de edição movido para a direita**.
- Apenas as **duas colunas abaixo** (lista de cantos + menu de edição) se ajustam conforme
  o modo de edição.

### Notas de implementação
- Tirar o `ListaHeader` do wrapper que muda de largura (ou tornar o wrapper full width e
  limitar apenas o conteúdo de baixo).
- Grid do modo edição: `minmax(0, 1fr) 380px` (conteúdo primeiro, sidebar à direita).
- **❓ Mobile**: empilhar a sidebar **abaixo** ou **acima** do conteúdo? (hoje o CSS
  empilha em `max-width: 1120px`).
- Revisar `--app-topbar-h`/sticky da sidebar ao trocar de lado.
- Ajustar a lógica de `max-width` do `.lista-page` / `.com-sidebar`.

---

## 2. Transposição por canto na query string

### Situação atual
- A URL usa `?cantos=69,112` (ids separados por vírgula). A ordem reflete a ordem da lista.
- A transposição é feita **no cliente** (`renderCifraTransposta`) e guardada em
  `transposeById` — **não** vai para a URL nem é compartilhável.

### Comportamento desejado
- Codificar o **transpose de cada canto** na query string, ex.:
  `?cantos=69-1,112+2` → canto **69** com transpose **−1**, canto **112** com **+2**.
- Ao **carregar a tela**, aplicar o transpose automaticamente.
- Ao **mudar o tom**, atualizar a URL (mesma ideia do que já ocorre ao reordenar/adicionar/
  remover cantos via `syncQueryString`).

### Detalhes / decisões ❓
- **Formato do token**: `<id>[+/-]<n>`; sem sufixo ⇒ transpose `0`. Limite −6..+6 (clamp
  já existente em `setTranspose`).
- **Retrocompatibilidade**: aceitar o formato antigo `?cantos=69,112` (sem sufixo).
- **Grafia `#`/`b`** (`preferFlats`): incluir na URL também? Ex.: um sufixo adicional ou
  parâmetro separado. **❓** (hoje `preferFlatsById` também é só em memória).
- **Persistência em listas salvas**: `ListaCantos.cantos` é `String` (TEXT) e hoje guarda
  os ids separados por vírgula. Se o transpose deve ser salvo/compartilhado junto, o
  formato salvo precisa mudar junto (e migrar listas antigas). **❓**
- **Pontos de código a alterar**:
  - `pages/lista.vue`: parse dos `ids` no `onMounted`; `cantosQuery` (usado em
    `SalvarLista`); `syncQueryString`; `setTranspose`/`setPreferFlats` (disparar update da
    URL); `resetId`.
  - `components/SalvarLista.vue` recebe `cantos-query` — verificar formato.
  - Rotas `server/api/listas/*` e `ListaCantos` (se persistir transpose).

---

## 3. Aviso de que edições na letra não são persistidas

- Na tela `/lista`, exibir um **aviso sutil** de que alterações feitas na **letra/cifra**
  **não são salvas** ao salvar ou compartilhar a lista.
- **Local sugerido**: início da **coluna de edição** (`ListaSidebar`), como uma nota
  discreta (ícone `mdi:information-outline` + texto pequeno em `--text-muted`).
- **Texto sugerido (pt-BR)**:
  > As edições feitas aqui na letra/cifra valem apenas para esta visualização, impressão e
  > exportação. Elas **não são salvas** no canto nem no compartilhamento da lista.

---

## Observações
- Manter `docs/frontend.md` (seção `/lista`) atualizado ao implementar.
- Ao mudar o formato de `cantos`, garantir que links/listas antigas continuem funcionando.
