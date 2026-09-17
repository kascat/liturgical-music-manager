# Plano de implementação — Frontend (visual e estrutural)

**Status:** ✅ implementado (Fases 0–7).
**Escopo:** apenas mudanças de **frontend** — visuais e estruturais — que **não alteram a
lógica** das funcionalidades (sem mudanças de schema, de regras de negócio ou do
comportamento das APIs).

> Este plano consolida itens anotados neste e em outros documentos. As decisões de lógica,
> dados e novas funcionalidades ficam **fora do escopo** (ver seção "Fora de escopo") e
> seguem nos respectivos planos.

---

## Escopo (o que entra)

| # | Item | Arquivos principais | Fonte |
|---|---|---|---|
| 0 | Ajustes de consistência e correções visuais rápidas | vários | — |
| 1 | `/lista`: header full width + menu de edição à direita + aviso sutil | `pages/lista.vue`, `ListaHeader`, `ListaSidebar` | `lista-layout-transpose-e-aviso.md` |
| 2 | `/canto/[id]`: layout 2 colunas + links slim agrupados + largura da cifra | `pages/canto/[id].vue`, `MediaEmbed`, `constants/links.ts` | `canto-visualizacao-layout-e-links.md`, `partitura-embed-e-cifra-canto.md` |
| 3 | Calendário reutilizável (componente com `size`/`mode`) | `pages/index.vue` → `components/CalendarioMensal.vue` | `dia-coluna-lateral-calendario-liturgia.md` |
| 4 | `/dia/[data]`: coluna lateral (selecionados + calendário compacto + bloco provisório) | `pages/dia/[data].vue` | `dia-coluna-lateral-calendario-liturgia.md` |
| 5 | Home: conteúdo, CTA do calendário, "Próximos dias" em colunas + imagens maiores, coluna lateral | `pages/index.vue` | `site-publico-e-acervo.md` |
| 6 | Navegação do topo público (fina, logo à esquerda, "Entrar", itens expansivos) | `layouts/default.vue` | `site-publico-e-acervo.md` |
| 7 | Tela dedicada do calendário (rota nova) | `pages/calendario.vue` | `site-publico-e-acervo.md` |
| 8 | (Opcional) Busca pública de cantos reusando a API existente | `pages/...` nova | `site-publico-e-acervo.md` |

---

## Fora de escopo (não entra neste plano)

Itens que **alteram lógica, dados, schema ou APIs** — continuam nos planos próprios:

- Transpose por canto na **query string** (parse/URL) → `lista-layout-transpose-e-aviso.md`
- **Cores por prioridade + tooltip** no calendário (payload da API) → `calendario-cores-e-performance.md`
- **Cor litúrgica no cadastro do dia** (`DiasLiturgicos.cor`) → `calendario-cores-e-performance.md`
- **Auditoria de performance das APIs** → `calendario-cores-e-performance.md`
- **Liturgia do dia** (leituras/salmo/etc.) → `dia-coluna-lateral-calendario-liturgia.md`
- **Ano litúrgico A/B/C** — ano por dia implementado (`CantoDia.anos`); a associação de momento × ano foi **descartada**.
- **Acervo de partituras** (feature + armazenamento) → `site-publico-e-acervo.md`
- **Contato/Sobre editável + tabela `SiteInfo`** → `site-publico-e-acervo.md`
- **Aba "Partitura" (embed)** — depende do campo `exibirPartitura` → `partitura-embed-e-cifra-canto.md`

> Observação: itens de fora do escopo que dependem de UI devem ser **previstos** na
> estrutura criada aqui (ex.: o layout de 2 colunas do canto precisa acomodar a futura aba
> Partitura; o componente de calendário deve acomodar as futuras cores por prioridade).

---

## Convenções (aplicar em todas as fases)

- **Mobile-first**; usar as variáveis do design system (`assets/css/main.css`) e as classes
  globais (`.btn*`, `.btn-ghost-*`, `.icon-btn`, `.page-header`, `.card`, `.tempo-*` etc.).
- Ícones sempre via `<Icon name="mdi:...">`; navegação interna via `NuxtLink`/`navigateTo`.
- **Nenhuma** alteração de regra/rota/Prisma. Se algo exigir, parar e tratar no plano próprio.
- Feedback com `ConfirmDialog` + `useAppToast`/`<Toast>`.
- Atualizar `docs/frontend.md` ao concluir cada fase.
- **Validação**: `npm run build` não roda neste ambiente (Node 20.11 < 20.12). Validar com
  checagem de SFC (`@vue/compiler-sfc`) e/ou build via Docker (`node:20-slim`), além de
  teste manual no dev server.

---

## Fase 0 — Consistência e correções visuais rápidas ✅

**Objetivo:** pequenos ajustes visuais e de consistência, sem dependências.

- [x] Revisar botões de cabeçalho que ficaram fora do padrão ghost (ex.: botão "Voltar" do
      `pages/admin/login.vue`) e aplicar o mesmo visual quando fizer sentido.
- [x] Corrigir a **largura da cifra** na tela do canto: não cortar o texto largo; seguir o
      padrão de largura da `/lista` (sem quebra de linha). (`pages/canto/[id].vue`)
- [x] Aviso sutil na `/lista` de que **edições na letra/cifra não são persistidas** ao
      salvar/compartilhar (nota no topo da coluna de edição). Texto sugerido em
      `lista-layout-transpose-e-aviso.md`.
- [x] Substituir `alert()`/toasts manuais remanescentes por `Toast`/`ConfirmDialog`.

**Aceite:** visual consistente; nenhuma mudança de comportamento funcional.

---

## Fase 1 — Tela de lista (`/lista`) ✅

**Objetivo:** header full width e menu de edição à direita.

**Arquivos:** `pages/lista.vue`, `components/ListaHeader.vue`, `components/ListaSidebar.vue`.

- [ ] Header (título + ações) **full width** em qualquer modo (edição ou não).
- [ ] Mover a `ListaSidebar` para a **coluna da direita**; grid
      `minmax(0, 1fr) 380px` no modo edição.
- [ ] Apenas as **duas colunas abaixo** se ajustam conforme o modo de edição.
- [ ] Manter o **scroll individual/sticky** da sidebar (`--app-topbar-h`).
- [ ] Definir o comportamento no **mobile** (empilhar acima/abaixo) — decisão pendente.

**Aceite:** header ocupa a largura total nos dois modos; sidebar à direita no desktop;
mobile utilizável.

**Depende de:** Fase 0 (aviso) para o texto.

---

## Fase 2 — Tela do canto (`/canto/[id]`) ✅

**Objetivo:** conteúdo principal à esquerda, vídeo e links à direita.

**Arquivos:** `pages/canto/[id].vue`, `components/MediaEmbed.vue`, `constants/links.ts`,
possível novo `components/CantoLinks.vue`.

- [ ] Grid 2 colunas no desktop (`minmax(0, 1fr) <largura-video>`); empilha no mobile.
- [ ] **Vídeo** na coluna direita, um pouco menor; **letra/cifra** integral à esquerda.
- [ ] **Links slim**, agrupados por tipo ("Partitura", "Áudio", ...), exibindo tipo + nome,
      a **URL com elipsis** e **ícone de acesso**; cores de texto distintas para nome e link.
- [ ] Decidir onde fica "Outras informações" (abaixo do principal ou na lateral).
- [ ] Prever espaço/estrutura para a futura **aba Partitura** (fora de escopo).

**Aceite:** cifra não cortada; links organizados e legíveis; responsivo.

**Depende de:** Fase 0 (largura da cifra).

---

## Fase 3 — Calendário reutilizável ✅

**Objetivo:** extrair o calendário da home para um componente reutilizável.

**Arquivos:** `pages/index.vue` → novo `components/CalendarioMensal.vue`.

- [ ] Extrair markup/lógica de exibição do calendário de `pages/index.vue`.
- [ ] Prop de variante (ex.: `size="full" | "compact"` ou `mode`) que só troca
      classes/estilo — **sem** parecer gambiarra.
- [ ] Manter o comportamento atual (mês anterior/próximo, seleção de dia).
- [ ] Emitir evento de clique no dia (quem usa decide navegar).
- [ ] Deixar o componente pronto para receber as futuras **cores por prioridade + tooltip**
      (fora de escopo, mas prever a estrutura).

**Aceite:** home idêntica à atual usando o componente; componente aceita variante.

**Depende de:** —

---

## Fase 4 — Tela do dia (`/dia/[data]`) ✅

**Objetivo:** coluna lateral com seleção de cantos e calendário compacto.

**Arquivos:** `pages/dia/[data].vue` (+ `CalendarioMensal.vue` da Fase 3).

- [ ] Coluna à direita com a **lista dos cantos selecionados** (remover e ordenar), com
      **scroll individual** (sticky + overflow, padrão `/lista`).
- [ ] Mover a **instrução** de como gerar a lista e o botão **"Gerar lista"** para esse
      bloco; **remover** do topo e do rodapé da lista de cantos.
- [ ] Inserir o **calendário compacto** na lateral; ao clicar no dia, redirecionar (ou
      trocar os cantos — decisão pendente).
- [ ] **Bloco provisório** (enquanto não há cadastro de liturgia): exibir o **nome do dia**
      novamente + **link do Pocket Terço**. O nome continua como título na parte principal.

**Aceite:** seleção/ordenação funciona; instrução só na lateral; calendário compacto
navegável; mobile utilizável.

**Depende de:** Fase 3 (componente de calendário).

---

## Fase 5 — Home + navegação pública ✅

**Objetivo:** home com mais conteúdo e menu superior preparado para crescer.

**Arquivos:** `pages/index.vue`, `layouts/default.vue`.

- [ ] **Home**: texto explicativo breve (o que é o site, o que tem, como gerar listas) +
      **CTA** para a tela do calendário.
- [ ] "**Próximos dias**": colunas dinâmicas (2 no desktop, 1 no mobile) e **imagem ~2×
      maior**.
- [ ] **Coluna lateral direita** (estilo blog) com itens/informações variadas.
- [ ] **Menu superior público**: mais fino e fonte menor (paridade com o admin), **logo à
      esquerda**, botão **"Entrar"** com ícone de usuário à direita, e itens **expansivos**
      (dropdown) alinhados à direita; responsivo (menu colapsável no mobile).

**Aceite:** home organizada com o novo conteúdo; menu comporta novas páginas sem quebrar no
mobile.

**Depende de:** Fase 3/7 (link do CTA do calendário).

---

## Fase 6 — Tela dedicada do calendário ✅

**Objetivo:** tirar o calendário da home e dar-lhe tela própria.

**Arquivos:** novo `pages/calendario.vue` (usando `CalendarioMensal.vue`), `pages/index.vue`.

- [ ] Criar rota dedicada exibindo o calendário em tamanho **full**.
- [ ] A home mantém um **resumo/CTA** apontando para a nova tela.
- [ ] Ajustar links/navegação (menu superior).

**Aceite:** calendário acessível pela nova rota; home com CTA.

**Depende de:** Fase 3.

---

## Fase 7 (opcional) — Busca pública de cantos ✅

**Objetivo:** página pública de busca reusando a API existente.

**Arquivos:** nova página (ex.: `pages/cantos/index.vue` ou `pages/buscar.vue`).

- [ ] Página pública com busca e filtros (dia, tempo, momento), **sem** ações de admin.
- [ ] Reusar `GET /api/cantos` (busca já acento-insensível) + paginação.
- [ ] Definir a rota e incluí-la no menu superior.

**Aceite:** busca funciona para visitantes; layout consistente com o restante.

**Depende de:** Fase 5 (menu) para o link.

---

## Ordem sugerida

1. **Fase 0** (rápida, sem dependências)
2. **Fase 3** (calendário reutilizável — base para 4 e 6)
3. **Fase 1** (lista)
4. **Fase 2** (canto)
5. **Fase 4** (dia)
6. **Fase 5** (home + menu)
7. **Fase 6** (calendário dedicado)
8. **Fase 7** (opcional)

> As fases 1, 2 e 3 são independentes entre si e podem ser paralelizadas. A Fase 4 depende
> da 3; as fases 5 e 6 se complementam.

---

## Observações finais
- Ao concluir cada fase, atualizar `docs/frontend.md` e marcar o item no `roadmap.md`.
- Não implementar aqui os itens de "Fora de escopo"; eles têm planos próprios.
