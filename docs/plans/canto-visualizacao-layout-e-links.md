# Plano: Layout da tela de visualização do canto (`/canto/[id]`) + links

**Status:** 📝 parcial — itens 1 (coluna lateral + vídeo), 2 (links slim agrupados) e
5 (ordem dos blocos no mobile) ✅ concluídos; **controle de tamanho da fonte** (item 4) e
**fonte proporcional da cifra no desktop** (item 6) pendentes.
**Área:** `pages/canto/[id].vue`, `components/MediaEmbed.vue`, `constants/links.ts`,
possível novo componente de links.

> Backlog de ideias. Nada implementado. Itens com **❓** dependem de decisão.
> A **aba Partitura** é detalhada em
> [`partitura-embed-e-cifra-canto.md`](partitura-embed-e-cifra-canto.md).

---

## Situação atual
- `pages/canto/[id].vue` é uma **coluna única** (`max-width: 680px`): cabeçalho
  (voltar/editar/imprimir), metadados, player (`MediaEmbed`), abas Letra/Cifra + transposição,
  lista de **links** e "Outras informações".
- Os itens de link (`.link-item`) são **"grossos"** (padding ~`0.75rem`), com botão de
  download e botão só-ícone para abrir.

---

## 1. Coluna à direita (vídeo) + conteúdo principal à esquerda

### Comportamento desejado
- Criar uma **coluna à direita** exibindo o **vídeo** (embed) em tamanho **um pouco menor**.
- A **letra/cifra/partitura** (conteúdo principal) fica à **esquerda** e deve aparecer
  **integralmente** (sem ser cortada/espremida pelo vídeo).
- **Responsivo**: 2 colunas no desktop, **empilhando** no mobile (mobile-first).
- **❓** "Outras informações": manter **abaixo** do conteúdo principal (onde está hoje) ou
  mover para a **coluna lateral**?
- **❓** Quando **não houver vídeo**, a coluna direita some (conteúdo ocupa a largura toda)
  ou fica reservada?

### Notas de implementação
- Grid tipo `minmax(0, 1fr) <largura-video>` no desktop; `display: block` no mobile.
- Garantir que a cifra (`white-space: pre`) não seja cortada — ver também o item de
  largura da cifra em [`partitura-embed-e-cifra-canto.md`](partitura-embed-e-cifra-canto.md).

---

## 2. Links mais slim, agrupados por tipo

### Comportamento desejado
- Links **mais enxutos** que hoje (menos padding/altura).
- Cada item exibe:
  - **Tipo** do link e **nome/descrição**;
  - o **próprio link (URL)** com **elipsis** (`...`) quando for grande;
  - **ícone para acessar** ao lado.
- **Agrupar por tipo** quando possível, ex.:
  - **"Partitura"** → lista dos links de partitura;
  - **"Áudio"** → lista dos links de áudio; e assim por diante.
- **Cores de texto diferentes** entre o **nome** e o **link** (ex.: nome em
  `--text-primary`, URL em `--text-muted`/`--color-primary`).
- Resultado **visualmente bonito e organizado**.

### Decisões ❓
- **Ordem dos grupos** por tipo e rótulos em pt-BR.
- Tipos: `Audio`, `Video`, `Partitura`, `Cifra`, outros — ver `constants/links.ts`.
- Ações por link (abrir, baixar áudio, copiar) — manter as atuais adaptadas ao formato slim.
- Se o agrupamento substitui a lista atual ou é um modo.

### Notas de implementação
- Reusar `linkTipoIcon` (`constants/links.ts`).
- Provável **novo componente** (ex.: `CantoLinks.vue`) para a lista agrupada/slim.
- CSS com `text-overflow: ellipsis` + `overflow: hidden; white-space: nowrap` na URL.

---

## 3. Aba "Partitura" (embed)

- Reaproveitar o plano [`partitura-embed-e-cifra-canto.md`](partitura-embed-e-cifra-canto.md):
  - Link do tipo **Partitura** marcado para exibir (análogo a `exibirVisualizacao` de
    áudio/vídeo) é carregado em **embed** ao clicar na **aba "Partitura"**.
- A aba convive com o **novo layout de colunas** desta tela.

---

## 4. Controle de tamanho da fonte (canto/cifra)

- Ter opção de **aumentar e diminuir o tamanho da fonte** para ler o canto/cifra.
- Se possível, **refletir o tamanho escolhido na impressão** e no arquivo **`.docx`**
  exportado.
- **❓** Onde fica o controle (tela do canto e/ou `/lista`); se é global ou por canto.
- **❓** Persistência (preferência do usuário, query string, `localStorage`).
- **❓** Como propagar para a impressão (CSS `@media print` com variável) e para o
  `exportar-docx` (parâmetro de tamanho no payload — mexe no backend, avaliar).

---

## 5. Ordem dos blocos no mobile

**Status:** ✅ concluído — removido o `order: -1` do `.canto-side`; no mobile a ordem
passou a ser a natural do DOM (letra/cifra → vídeo → links → outras informações).

### Comportamento desejado
- Hoje, no mobile (≤ 900px), o `.canto-side` recebe `order: -1`, então **vídeo + links**
  aparecem **acima** da letra/cifra.
- Inverter para a ordem: **cabeçalho → letra/cifra → vídeo → links → outras informações**.
- Manter a coluna lateral (vídeo + links) à direita no desktop (item 1) — a mudança é só
  na disposição empilhada do mobile.

### Notas de implementação
- Em vez de `order: -1` no `.canto-side`, empilhar `.canto-main` antes de `.canto-side`
  (ordem natural do DOM) e, se necessário, mover "Outras informações" para depois.
- Reavaliar se "Outras informações" deve continuar como bloco full width no fim.

---

## 6. Fonte proporcional da cifra no desktop (evitar scroll horizontal)

### Comportamento desejado
- No desktop (layout de 2 colunas, antes do breakpoint de 1 coluna), em vez de
  **scroll horizontal** no bloco da letra/cifra, **reduzir a fonte proporcionalmente**
  até a cifra caber na largura disponível.
- Ao atingir o breakpoint (tela pequena/1 coluna), voltar ao comportamento atual:
  **scroll horizontal** interno no bloco.

### Decisões ❓
- Estratégia: calcular a redução em JS (medindo `scrollWidth` vs `clientWidth`) ou
  usar `clamp()`/tamanho fluido com CSS.
- Limite mínimo de redução antes de passar a permitir o scroll.
- Interação com o **controle de tamanho da fonte** (item 4): o usuário ainda pode
  aumentar/diminuir manualmente.

### Notas de implementação
- Medir a maior linha da cifra (`scrollWidth`) e o espaço disponível; aplicar escala
  no `font-size` do `.cifra` (ex.: variável CSS `--cifra-font-size`).
- Recalcular em `resize` e ao trocar de aba (letra/cifra) e de transposição.

---

## Observações
- Atualizar `docs/frontend.md` (seção `/canto/[id]`) ao implementar.
- Validar em desktop e mobile (mobile-first).
