# Plano: Modo Partitura (embed) + abas na lista + mídia embutida

**Status:** ✅ concluído (todas as fases implementadas; validação via `npm run build` e smoke test).
**Área:** `pages/lista.vue`, `pages/canto/[id].vue`, `components/*`, `constants/links.ts`,
`utils/media.ts` (novo), `prisma/schema.prisma`, `server/api/cantos/*`, `scripts/*`.
**Relacionado:** `partitura-embed-e-cifra-canto.md`, `canto-visualizacao-layout-e-links.md`,
`lista-layout-transpose-e-aviso.md`, `roadmap.md`.

> Consolida as ideias anotadas + os novos requisitos (normalização de URL do Drive,
> abas na `/lista`, opções contextuais por modo, mídia embutida por canto, troca de
> partitura com query string e script de marcação em massa).

---

## 1. Visão geral

Quatro entregas encadeadas, todas em torno de **exibir partituras (PDF)** e **mídia
embutida** sem sair da página:

1. **Normalizar URLs de partitura** para embed (Google Drive `/preview`, PDFs diretos e
   outros domínios), com fallback para link externo.
2. **Aba "Partitura"** na tela do canto (`/canto/[id]`) e **3 abas (Letra / Cifra /
   Partitura)** na `/lista`, com opções de exibição e ações de impressão/exportação
   adaptadas ao modo.
3. **Modal de áudios e vídeos** por canto na `/lista`, com player embutido à direita.
4. **Marcação por link** (`exibirPartitura`), agrupamento de links por tipo no cadastro,
   troca de partitura refletida na query string e **script** para marcar em massa as
   partituras do Drive.

Regras que **não** mudam:
- Vídeo/áudio continuam com **no máximo 1** link `exibirVisualizacao` (regra atual).
- Partitura pode ter **vários** links marcados para exibição.
- `.docx`/impressão continuam baseados em letra/cifra (partitura **não** entra no `.docx`).

---

## 2. Decisões de design

| # | Decisão | Escolha | Motivo |
|---|---|---|---|
| D1 | Campo de marcação da partitura | **Novo campo `exibirPartitura`** no `Link` (Boolean, default `false`), separado de `exibirVisualizacao` | Mantém limpa a regra "máx. 1" de vídeo/áudio e permite N partituras marcadas. Alinha com o que já estava anotado. |
| D2 | Múltiplas partituras marcadas | Exibir a **primeira** por padrão, com botão/modal para trocar | Requisito do usuário. |
| D3 | `/lista` no modo Partitura e canto **sem** partitura | **Modo misto**: cai para a **letra** (sem acordes) com aviso discreto "Partitura não cadastrada" | Evita buracos na lista; mantém a leitura. |
| D4 | Impressão no modo Partitura | Esconde os botões de topo (Imprimir/Word) e coloca **ações por PDF** (Imprimir / Abrir em nova aba). A impressão tenta `iframe.contentWindow.print()`; se bloquear (cross-origin), **abre em nova aba** | iframes cross-origin (Drive) não imprimem junto com a página; abrir em aba é o fallback confiável. |
| D5 | Persistir partitura selecionada | Query string com **id do link**: `/canto/51?partitura=123` e `/lista?cantos=51,112&partituras=51:123` | Usar o **id** (não o índice) é estável ao adicionar/remover outros links. Índice só como fallback. |
| D6 | Local do botão de mídia | **`/lista`** (botão no cabeçalho de cada canto, ao lado de "Abrir canto") | É onde o usuário pediu ("em cima de cada canto"). Extensão para `/cantos` fica como opcional futuro. |
| D7 | `opcoes.cifra` na `/lista` | Deixa de ser checkbox e passa a ser **derivado da aba** (`cifra` ⇒ `true`, `letra` ⇒ `false`) | Evita estado duplicado; o `.docx` continua recebendo o booleano. |
| D8 | Onde ficam as abas da `/lista` | Barra própria `ListaModoTabs.vue`, logo abaixo do `ListaHeader` | Mantém o header focado em título/ações e isola a lógica de modo. |

---

## 3. Modelo de dados

### 3.1 Schema (`prisma/schema.prisma`)

```prisma
model Link {
  id                 Int     @id @default(autoincrement())
  cantoId            Int
  canto              Canto   @relation(fields: [cantoId], references: [id], onDelete: Cascade)
  url                String
  tipo               String
  descricao          String?
  exibirVisualizacao Boolean @default(false)
  exibirPartitura    Boolean @default(false)   // NOVO
}
```

- Migration: `npx prisma migrate dev --name add_exibir_partitura` (dev). Em prod,
  `npm run db:migrate`.
- Compatível: registros existentes ficam `false` (por isso o script da Fase 4).

### 3.2 Rotas/selects

- `server/api/admin/cantos/index.ts` (POST) e `[id].ts` (PUT): persistir
  `exibirPartitura: l.exibirPartitura ?? false`.
- `server/api/cantos/[id].ts` (GET): incluir `id` e `exibirPartitura` no `select.links`
  (o `id` é necessário para a query string e para `:key`).
- `server/api/cantos/exportar-docx.post.ts`: **não** alterar (partitura não entra).
- `types/lista.ts`: adicionar `id?`/`exibirPartitura?` em `LinkImpressao`.

---

## 4. Normalização de URL para embed (`utils/media.ts` — novo)

Funções puras, sem dependências de Nuxt (reutilizáveis no script da Fase 4):

```ts
extrairDriveId(url: string): string | null
// aceita: /file/d/{id}/view|edit|preview, /d/{id}, open?id=, uc?id=, .../file/d/{id}?usp=...

urlEmbed(url: string): string | null
// Google Drive  -> https://drive.google.com/file/d/{id}/preview
// PDF direto    -> a própria URL (iframe renderiza PDF)   (pathname termina em .pdf)
// docs.google.com (document/d/{id}, presentation, spreadsheets) -> .../preview ou /embed
// sem embed     -> null

podeEmbutir(url: string): boolean  // urlEmbed(url) !== null
```

- Detecção de PDF por `new URL(url).pathname.toLowerCase().endsWith('.pdf')` **e**
  fallback por query/`content-disposition` não confiável (documentar limitação).
- **Sem HEAD request** (custoso/bloqueável); a validação é heurística por URL.
- `MediaEmbed.vue` passa a usar `urlEmbed()` para o caso Drive (remove o regex local
  duplicado), preservando o restante.

### 4.1 `components/PartituraEmbed.vue` (novo)

Renderiza o PDF embutido + seleção entre múltiplas partituras.

- Props:
  - `partituras: { id?: number; url: string; descricao?: string | null }[]`
  - `modelValue?: number` (id do link selecionado) — `v-model` opcional.
  - `altura?: string` (default `min(80vh, 900px)`; ratio A4 no mobile).
- Comportamento:
  - Seleciona `modelValue` ou a primeira. Emite `update:modelValue`.
  - Se `partituras.length > 1`: botão/dropdown "Trocar partitura" (`mdi:file-swap-outline`)
    listando descrição/URL; selecionar troca o embed.
  - Barra de ações acima do embed: **Abrir em nova aba** (`mdi:open-in-new`) e
    **Imprimir** (`mdi:printer-outline`).
    - Imprimir: `try { iframe.contentWindow?.print() } catch { window.open(url, '_blank') }`.
  - Se `urlEmbed()` retornar `null`: card de fallback com "Abrir partitura" (link externo)
    — mesmo espírito do `MediaEmbed` atual.
  - `loading="lazy"`, `allowfullscreen`.

---

## 5. `/canto/[id]` — aba Partitura

Arquivo: `pages/canto/[id].vue`.

- `abaAtiva: 'letra' | 'cifra' | 'partitura'`.
- A aba **Partitura** só aparece se existir ao menos 1 link `tipo === 'Partitura'`.
- Opções do seletor (ordem):
  1. links `Partitura` com `exibirPartitura === true`;
  2. se **nenhum** marcado, usar **todos** os links `Partitura` (tolerância para acervo
     legado — o script da Fase 4 normaliza isso).
- Render: `<PartituraEmbed v-model="partituraSelecionadaId" :partituras="..." />`.
- Query string: `?partitura=<linkId>`
  - Lê no `onMounted` (valida contra as partituras disponíveis);
  - Atualiza com `router.replace` ao trocar;
  - Ignora silenciosamente ids inválidos (fallback para a primeira).
- Transposição continua restrita à aba Cifra; vídeo (`exibirVisualizacao`) continua na
  coluna lateral, independente da aba.

---

## 6. `/lista` — 3 abas + opções contextuais + impressão

### 6.1 Estado e abas

- `modoVisualizacao = ref<'letra' | 'cifra' | 'partitura'>('cifra')` (default atual).
- Persistir em `?modo=letra|cifra|partitura` (retrocompatível: ausente ⇒ `cifra`).
- Novo `components/ListaModoTabs.vue`: 3 botões no mesmo estilo das abas de `/canto/[id]`
  (`.tab-btn`/`.active`), com ícones (`mdi:format-letter-case`, `mdi:guitar-electric`,
  `mdi:file-music-outline`). Emite `update:modelValue`.
- `opcoes.cifra` passa a ser **derivado**: `modoVisualizacao === 'cifra'` (D7). Ajustar
  `pages/lista.vue` (um `watch`/`computed` que sincroniza `opcoes.cifra`), sem remover o
  campo do tipo (usado no `.docx`).

### 6.2 Sidebar (`ListaSidebar.vue`)

- Renomear o painel **"Incluir na impressão" → "Exibir"**.
- Checkboxes **contextuais** por modo:
  - `letra` / `cifra`: Ritmo/compasso, Momento da missa, Artista, Fonte bíblica, Links.
    (O checkbox "Cifras" **sai** — agora é a aba.)
  - `partitura`: ocultar os metadados (PDF imutável). Mostrar nota discreta
    (ícone `mdi:information-outline`): _"No modo Partitura são exibidos apenas os PDFs
    marcados; as demais opções não se aplicam."_
- O painel de busca/ordenação de cantos continua igual em todos os modos.

### 6.3 Cabeçalho (`ListaHeader.vue`)

- Receber `modoVisualizacao` e:
  - `letra`/`cifra`: manter **Imprimir** e **Word**.
  - `partitura`: **ocultar** Imprimir e Word (D4) e, no lugar, exibir um botão
    informativo/ajuda ("Como imprimir as partituras") com tooltip explicando que a
    impressão é feita PDF a PDF.
- Demais ações (voltar, editar, compartilhar, salvar) permanecem.

### 6.4 Card do canto (`ListaCantoCard.vue`)

- Nova prop `modoVisualizacao`.
- `letra`: editor com `.hide-chords` (comportamento atual de `opcoes.cifra=false`).
- `cifra`: editor com acordes (atual).
- `partitura`:
  - Se o canto tem partitura(s): `<PartituraEmbed>` no lugar do editor; **ações de
    impressão/abertura por PDF** ficam na barra do próprio `PartituraEmbed` (D4).
  - Se **não** tem: fallback para **letra** (sem acordes) + aviso "Partitura não
    cadastrada" (D3).
- Metadados: em `partitura`, não renderizar ritmo/momento/artista/fonte/links (já
  controlados pela sidebar; reforçar com `v-if="modoVisualizacao !== 'partitura'"`).
- Novo botão no cabeçalho do card: **Áudios e vídeos** (`mdi:play-box-multiple-outline`),
  visível só se houver links `Audio`/`Video`. Abre o modal da Fase 3.
- Ao **sair** do modo partitura, re-inicializar os editores dos cantos que estavam
  ocultos (watch em `modoVisualizacao` → `initEditor`), pois `obterEditor()` retorna
  `null` enquanto o embed está no lugar do editor.

### 6.5 `pages/lista.vue`

- Adicionar `modoVisualizacao`, `ListaModoTabs`, sincronizar `?modo=`, passar
  `modo-visualizacao` para header/sidebar/cards.
- `imprimir()`/`exportarDocx()` só fazem sentido em `letra`/`cifra` (botões ocultos no
  modo partitura), mas manter guarda defensiva.
- Query string das partituras selecionadas: `?partituras=51:123,112:456`
  (pares `cantoId:linkId`), atualizada ao trocar; parse tolerante e retrocompatível (D5).

---

## 7. Modal de áudios e vídeos por canto (Fase 3)

`components/CantoMidiaModal.vue` (novo), sobre `BaseModal` (`large`).

- Props: `canto` (com `links`).
- Links considerados: `tipo` `Audio` ou `Video`.
- Layout 2 colunas:
  - **Esquerda**: lista (ícone do tipo + `descricao || tipo` + URL em elipsis). Item
    ativo destacado. Clique **não** abre nova aba — troca o embed.
  - **Direita**: `<MediaEmbed :url="selecionado.url" />`.
- Default: link com `exibirVisualizacao === true`; senão o primeiro `Video`; senão o
  primeiro `Audio`.
- Mobile (≤ 720px): empilhar (lista em cima, embed abaixo), lista com `max-height` e
  scroll próprio.
- Fechar por overlay (comportamento do `BaseModal`); adicionar handler de `Esc` no modal
  ou no `BaseModal` (avaliar se já existe).
- Botão de download de áudio continua disponível (reusar a lógica de `CantoLinks`/
  `/api/cantos/download-audio`) — opcional nesta fase.

---

## 8. Cadastro de links agrupado por tipo (`LinksInput.vue`)

- Renderizar a lista de links **agrupada por tipo** (título com ícone + badge), na mesma
  ordem de `LINK_TIPOS` — espelhando `CantoLinks.vue`.
- Checkbox "Exibir":
  - `Video`/`Audio` → `exibirVisualizacao` (máx. 1 no total, regra atual);
  - `Partitura` → `exibirPartitura` (**sem** limite).
- Manter o formulário de adicionar link; `LinkForm` ganha `exibirPartitura: boolean`.
- Atualizar `pages/admin/cantos/[id].vue` (estado `form.links`) para carregar/salvar o
  novo campo.

---

## 9. Script de marcação em massa (Fase 4)

`scripts/marcar-partituras-drive.ts`:

- `prisma.link.findMany({ where: { tipo: 'Partitura' } })`.
- Para cada link com `extrairDriveId(url)` (ou `urlEmbed` começando com o domínio do
  Drive) e `exibirPartitura === false`: `update({ exibirPartitura: true })`.
- **Idempotente**, apenas logs (criados/atualizados/ignorados), sem deletar nada.
- Importa `utils/media.ts` por caminho relativo (script roda via `tsx`).
- `package.json`: `"db:marcar-partituras": "tsx scripts/marcar-partituras-drive.ts"`.
- Rodar no container: `npm run db:marcar-partituras`.

---

## 10. Fases de implementação

### Fase 0 — Base (dados + util + embed)
- [ ] `utils/media.ts` (`extrairDriveId`, `urlEmbed`, `podeEmbutir`).
- [ ] Schema `Link.exibirPartitura` + migration.
- [ ] `MediaEmbed.vue` usando `urlEmbed()`.
- [ ] `PartituraEmbed.vue` (embed + troca + ações Imprimir/Abrir).
- [ ] Rotas admin (POST/PUT) e `GET /api/cantos/[id]` (id + `exibirPartitura`).
- [ ] `types/lista.ts`.

### Fase 1 — `/canto/[id]` aba Partitura
- [ ] Terceira aba + `PartituraEmbed` + seleção + `?partitura=<linkId>`.
- [ ] Documentar em `docs/frontend.md`.

### Fase 2 — `/lista` abas + opções contextuais + impressão
- [ ] `ListaModoTabs.vue` + `?modo=`.
- [ ] `ListaSidebar` ("Exibir" + opções por modo).
- [ ] `ListaHeader` (ocultar Imprimir/Word no modo partitura).
- [ ] `ListaCantoCard` (modos + fallback letra + re-init de editores).
- [ ] `pages/lista.vue` (estado, sincronização, `opcoes.cifra` derivado).
- [ ] `?partituras=cantoId:linkId`.

### Fase 3 — Modal de mídia por canto
- [ ] `CantoMidiaModal.vue` + botão no `ListaCantoCard`.
- [ ] Responsivo + default pelo `exibirVisualizacao`.

### Fase 4 — Cadastro agrupado + script + docs
- [ ] `LinksInput.vue` agrupado por tipo + `exibirPartitura`.
- [ ] `scripts/marcar-partituras-drive.ts` + script no `package.json`.
- [ ] Docs (`frontend.md`, `banco-de-dados.md`, `estado-atual.md`, roadmap/planos).

---

## 11. Critérios de aceite / testes manuais

1. Link do Drive salvo como `.../file/d/ID/view?usp=sharing`, `.../d/ID/edit` e
   `open?id=ID` renderiza em embed via `/preview`; link sem embed mostra fallback.
2. PDF direto (`.pdf`) de outro domínio renderiza no iframe.
3. `/canto/[id]`: aba Partitura aparece só quando há partitura; com >1 marcada, trocar
   atualiza o embed e a URL (`?partitura=<linkId>`); recarregar preserva a seleção.
4. Vídeo/áudio: continua **no máximo 1** `exibirVisualizacao`.
5. `/lista`: abas Letra/Cifra/Partitura funcionam; `?modo=` preserva ao recarregar.
6. `/lista` modo Letra esconde acordes; Cifra os mostra; a opção "Cifras" não existe mais
   na sidebar.
7. `/lista` modo Partitura: canto com partitura mostra o PDF; sem partitura cai para a
   letra com aviso; metadados somem; Imprimir/Word do topo somem; cada PDF tem
   Imprimir/Abrir.
8. Impressão em modo Letra/Cifra continua idêntica à atual (`.docx` inalterado).
9. Modal de mídia: abre no botão do canto, lista áudios/vídeos, primeiro vídeo marcado
   vem por padrão, clicar troca o embed sem sair da página; mobile empilha.
10. Cadastro: links agrupados por tipo; "Exibir" em Partitura não limita a 1.
11. `npm run db:marcar-partituras` marca só partituras do Drive, é idempotente e não
    remove nada.
12. `npm run build` sem erros; validar desktop e mobile.

---

## 12. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Sites bloqueiam iframe (`X-Frame-Options`/CSP, ex.: Scribd) | Fallback "Abrir partitura" em nova aba; detecção heurística. |
| Impressão cross-origin do PDF bloqueada | Tentar `contentWindow.print()`; fallback abrir nova aba (D4). |
| Query string de partitura quebrar ao adicionar links | Usar **id do link**, parse tolerante e fallback para a primeira (D5). |
| Editores da `/lista` desmontados no modo partitura | Watch em `modoVisualizacao` re-inicializa `initEditor` ao voltar. |
| Muitos embeds de PDF na mesma página (peso) | `loading="lazy"`; avaliar carregar só quando a aba estiver ativa. |
| Migration + dados legados sem marcação | Script `db:marcar-partituras` (idempotente). |

---

## 13. Documentação a atualizar

- `docs/frontend.md`: `/canto/[id]` (aba Partitura), `/lista` (abas/modos/impressão),
  componentes novos (`PartituraEmbed`, `ListaModoTabs`, `CantoMidiaModal`) e `LinksInput`.
- `docs/banco-de-dados.md`: `Link.exibirPartitura`.
- `docs/plans/partitura-embed-e-cifra-canto.md`: status → consolidado neste plano.
- `docs/plans/roadmap.md`: marcar/atualizar os itens correspondentes.
- `docs/estado-atual.md`: registrar o que foi entregue a cada fase concluída.

---

## 14. Ajustes pós-implementação

- Botões de **Áudios e vídeos** e **Trocar partitura** passaram a exibir rótulo (texto).
- `BaseModal` ganhou `closable` (botão X) e `xlarge` (900px); a modal de mídia usa ambos
  para melhor visualização no desktop.
- No modo Partitura, cantos **sem** partitura exibem a **cifra** (antes: letra).
- **Impressão no modo Partitura**: imprime apenas os cantos **sem partitura** (cantos com
  partitura/embeds ocultos via CSS de impressão). O botão Imprimir do topo permanece; o
  Word é ocultado.
- O painel **"Exibir"** continua visível em todos os modos (no modo Partitura vale só para
  os cantos sem partitura).
- O **aviso de edição não persistida** aparece apenas nos modos Letra/Cifra.
- Links de partitura não-Drive: Drive, Google Docs e PDFs diretos são embutidos; demais
  hosts (inclusive OneDrive) caem no fallback "Abrir partitura". Em mídias, o `MediaEmbed`
  embute YouTube/Drive/Instagram/Facebook/SoundCloud/Spotify e usa fallback externo para o
  resto.

### Segunda rodada de ajustes

- As informações de "Exibir" passam a ser exibidas **acima do embed** também no modo
  Partitura (apenas na tela; não vão para a impressão dos cantos com partitura).
- Opção **Links** removida de vez (exibição, impressão e `.docx`).
- Aviso "Partitura não cadastrada — exibindo a cifra." ganhou `no-print`.
- Resultados da busca de cantos (`ListaSidebar`) abrem para cima quando não há espaço
  abaixo e têm `max-height` limitado ao viewport (não corta mais os últimos itens).
- **OneDrive** chegou a ser adicionado ao `MediaEmbed`, mas foi **removido**: os links
  (interface web/`1drv.ms`) não fornecem `resid`/`authkey` de forma confiável para montar a
  URL de embed, então o fallback de link externo é o comportamento adotado.
- Ícone de **"Abrir canto"** na `/lista` trocado de `mdi:open-in-new` para `mdi:eye-outline`
  (não confundir com "Abrir em nova aba").
