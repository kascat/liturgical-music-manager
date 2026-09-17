<template>
  <div class="lista-page" :class="`modo-${modoVisualizacao}`">
    <ListaHeader
      :nome="nomeLista"
      :modo-edicao="modoEdicao"
      :exportando="exportando"
      :is-logged-in="isLoggedIn"
      :cantos-query="cantosQuery"
      :total-cantos="cantosOrdenados.length"
      :modo-visualizacao="modoVisualizacao"
      @voltar="$router.back()"
      @update:nome="onNome"
      @toggle-edicao="modoEdicao = !modoEdicao"
      @compartilhar="compartilharLista"
      @imprimir="imprimir"
      @exportar="exportarDocx"
      @ajuda-partitura="ajudaPartitura"
    />

    <ListaModoTabs v-model="modoVisualizacao" :tem-partitura="temPartitura" />

    <div class="lista-layout" :class="{ 'com-sidebar': modoEdicao }">
      <!-- Conteúdo (visualização/impressão) -->
      <div class="conteudo-impressao">
        <ListaCantoCard
          v-for="canto in cantosOrdenados"
          :key="canto.id"
          :ref="(el) => setCardRef(canto.id, el)"
          :canto="canto"
          :opcoes="opcoes"
          :modo-edicao="modoEdicao"
          :modo-visualizacao="modoVisualizacao"
          :partitura-selecionada="getPartitura(canto.id)"
          :transpose="getTranspose(canto.id)"
          :prefer-flats="getPreferFlats(canto.id)"
          @update:transpose="setTranspose(canto.id, $event)"
          @update:prefer-flats="setPreferFlats(canto.id, $event)"
          @update:partitura="setPartitura(canto.id, $event)"
          @reset="resetId(canto.id)"
          @negrito="aplicarNegrito"
          @selecao="atualizarSelecao"
          @editor-input="onEditorInput(canto.id, $event)"
          @abrir-midia="abrirMidia(canto)"
        />
      </div>

      <!-- Seções de edição — só aparecem no modo edição -->
      <ListaSidebar
        v-if="modoEdicao"
        :opcoes="opcoes"
        :cantos="cantosOrdenados"
        :modo-visualizacao="modoVisualizacao"
        @update:cantos="cantosOrdenados = $event"
        @alterado="syncQueryString"
        @remover="removerCanto"
      />
    </div>

    <CantoMidiaModal v-if="midiaCanto" :canto="midiaCanto" @close="fecharMidia" />

    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import { renderCifraTransposta, isChordLine, stripNegritoHtml } from '~/composables/useCifra'
import { extrairCanonicoDoEditor } from '~/utils/cifra-html'
import ListaHeader from '~/components/ListaHeader.vue'
import ListaSidebar from '~/components/ListaSidebar.vue'
import ListaCantoCard from '~/components/ListaCantoCard.vue'
import ListaModoTabs from '~/components/ListaModoTabs.vue'
import CantoMidiaModal from '~/components/CantoMidiaModal.vue'
import Toast from '~/components/Toast.vue'
import type { CantoImpressao, LinkImpressao, OpcoesImpressao, ModoVisualizacao } from '~/types/lista'

const route = useRoute()
const router = useRouter()
const { isLoggedIn } = useAuth()
const { toast, mostrarToast } = useAppToast()

const nomeLista = ref((route.query.nome as string) || 'Lista de cantos')

useHead({ title: nomeLista })

function onNome(v: string) {
  nomeLista.value = v
  const q: Record<string, any> = { ...route.query }
  const nome = v.trim()
  if (nome) q.nome = nome
  else delete q.nome
  router.replace({ query: q })
}

const ids = (route.query.cantos as string || '').split(',').map(Number).filter(Boolean)

const modoEdicao = ref(false)
const opcoes = reactive<OpcoesImpressao>({ cifra: true, ritmo: true, momento: true, artista: true, fonteBiblica: true })
const cantosOrdenados = ref<CantoImpressao[]>([])
const cifrasEditadas = ref<Record<number, string>>({})
const exportando = ref(false)

function normalizarModo(v: unknown): ModoVisualizacao {
  return v === 'letra' || v === 'partitura' ? v : 'cifra'
}
const modoVisualizacao = ref<ModoVisualizacao>(normalizarModo(route.query.modo))
opcoes.cifra = modoVisualizacao.value === 'cifra'

const partituraSelecionadaById = ref<Record<number, number>>({})
const midiaCanto = ref<CantoImpressao | null>(null)

const temPartitura = computed(() =>
  cantosOrdenados.value.some((c) => (c.links || []).some((l) => l.tipo === 'Partitura'))
)

const cantosQuery = computed(() =>
  cantosOrdenados.value.map((c) => c.id).filter(Boolean).join(',')
)

// Transposição individual por canto (id)
const transposeById = ref<Record<number, number>>({}) // -6..+6 por id
const preferFlatsById = ref<Record<number, boolean>>({}) // false = # (padrão); true = b
// Texto canônico base (acordes no tom 0) — referência imutável para transposição correta
const htmlBaseById = ref<Record<number, string>>({})

// Referências aos componentes de canto (para acessar o editor de cada um)
const cardRefs = new Map<number, any>()
function setCardRef(id: number, el: any) {
  if (el) cardRefs.set(id, el)
  else cardRefs.delete(id)
}

function obterCanto(id: number): CantoImpressao | undefined {
  return cantosOrdenados.value.find((c) => c.id === id)
}
function obterEditor(id: number): HTMLElement | null {
  return cardRefs.get(id)?.getEditorEl?.() ?? null
}
function limparEstadoCanto(id: number) {
  const nextT = { ...transposeById.value }; delete nextT[id]; transposeById.value = nextT
  const nextP = { ...preferFlatsById.value }; delete nextP[id]; preferFlatsById.value = nextP
  const nextC = { ...cifrasEditadas.value }; delete nextC[id]; cifrasEditadas.value = nextC
  const nextB = { ...htmlBaseById.value }; delete nextB[id]; htmlBaseById.value = nextB
}

function getTranspose(id: number): number { return transposeById.value[id] ?? 0 }
function setTranspose(id: number, v: number) {
  const clamped = Math.max(-6, Math.min(6, v))
  transposeById.value = { ...transposeById.value, [id]: clamped }
  // Aplicar transposição diretamente sobre o conteúdo exibido (se houver)
  nextTick(() => applyTransposeToEditor(id))
}
function resetId(id: number) {
  limparEstadoCanto(id)
  initEditor(id)
}

function getPreferFlats(id: number): boolean { return preferFlatsById.value[id] ?? false }
function setPreferFlats(id: number, val: boolean) {
  if (getTranspose(id) === 0) return
  preferFlatsById.value = { ...preferFlatsById.value, [id]: val }
  // Reaplicar apenas grafia (#/b) sem mudar o tom
  nextTick(() => applyTransposeToEditor(id))
}

// ── Partituras (modo Partitura) ──
function partiturasDoCanto(canto: CantoImpressao): LinkImpressao[] {
  const links = (canto.links || []).filter((l) => l.tipo === 'Partitura')
  const marcadas = links.filter((l) => l.exibirPartitura)
  return marcadas.length ? marcadas : links
}

function getPartitura(cantoId: number): number | null {
  return partituraSelecionadaById.value[cantoId] ?? null
}

function setPartitura(cantoId: number, linkId: number) {
  partituraSelecionadaById.value = { ...partituraSelecionadaById.value, [cantoId]: linkId }
  syncQueryString()
}

function parsePartiturasQuery(raw: unknown): Record<number, number> {
  const mapa: Record<number, number> = {}
  if (typeof raw !== 'string' || !raw) return mapa
  for (const par of raw.split(',')) {
    const [c, l] = par.split(':').map(Number)
    if (Number.isInteger(c) && Number.isInteger(l)) mapa[c] = l
  }
  return mapa
}

// Define a partitura padrão de cada canto (respeitando a query string)
function initPartituras() {
  const daQuery = parsePartiturasQuery(route.query.partituras)
  const novo: Record<number, number> = {}
  for (const canto of cantosOrdenados.value) {
    const lista = partiturasDoCanto(canto)
    if (!lista.length) continue
    const q = daQuery[canto.id]
    novo[canto.id] = lista.some((p) => p.id === q) ? q : lista[0].id
  }
  partituraSelecionadaById.value = novo
}

// Remonta os editores após sair do modo Partitura (o DOM foi desmontado)
function remontarEditores() {
  nextTick(() => {
    cantosOrdenados.value.forEach((c) => {
      const el = obterEditor(c.id)
      if (!el) return
      if (!htmlBaseById.value[c.id]) {
        const base = c.cifra || ''
        const html = renderCifraTransposta(base, 0, undefined)
        htmlBaseById.value = { ...htmlBaseById.value, [c.id]: base }
        cifrasEditadas.value = { ...cifrasEditadas.value, [c.id]: html }
      }
      el.innerHTML = cifrasEditadas.value[c.id] || renderCifraTransposta(c.cifra || '', 0, undefined)
    })
  })
}

// Ao trocar de modo: sincroniza opções/URL e remonta editores se necessário
watch(modoVisualizacao, (modo) => {
  opcoes.cifra = modo === 'cifra'
  syncQueryString()
  if (modo !== 'partitura') remontarEditores()
})

function abrirMidia(canto: CantoImpressao) { midiaCanto.value = canto }
function fecharMidia() { midiaCanto.value = null }

function ajudaPartitura() {
  mostrarToast('No modo Partitura, o botão Imprimir imprime apenas os cantos sem partitura. Para as partituras, use Imprimir/Abrir em cada PDF.')
}

onMounted(async () => {
  const resultados = await Promise.all(ids.map((id) => $fetch<CantoImpressao>(`/api/cantos/${id}`)))
  cantosOrdenados.value = resultados.filter(Boolean)
  initPartituras()
  // Se a URL pediu partitura mas nenhum canto tem, volta para cifra
  if (modoVisualizacao.value === 'partitura' && !temPartitura.value) {
    modoVisualizacao.value = 'cifra'
  }
  syncQueryString()
  await nextTick()
  if (modoVisualizacao.value !== 'partitura') {
    cantosOrdenados.value.forEach((c) => initEditor(c.id))
  }
})

// Quando canto é adicionado, inicializa editor e partitura padrão
watch(() => cantosOrdenados.value.length, async () => {
  await nextTick()
  const novo = { ...partituraSelecionadaById.value }
  let alterouPartitura = false
  for (const c of cantosOrdenados.value) {
    if (novo[c.id] != null) continue
    const lista = partiturasDoCanto(c)
    if (lista.length) { novo[c.id] = lista[0].id; alterouPartitura = true }
  }
  if (alterouPartitura) {
    partituraSelecionadaById.value = novo
    syncQueryString()
  }
  cantosOrdenados.value.forEach((c) => {
    if (!cifrasEditadas.value[c.id]) initEditor(c.id)
  })
})

// Remover um canto da lista (por id)
function removerCanto(id: number) {
  const i = cantosOrdenados.value.findIndex((c) => c.id === id)
  if (i < 0) return
  const arr = [...cantosOrdenados.value]
  arr.splice(i, 1)
  cantosOrdenados.value = arr
  limparEstadoCanto(id)
  syncQueryString()
}

function atualizarSelecao() { /* mantém seleção ativa */ }

function onEditorInput(id: number, ev: Event) {
  const el = ev.target as HTMLElement
  cifrasEditadas.value = { ...cifrasEditadas.value, [id]: el.innerHTML }
}

// Inicializa o editor de um canto no DOM
function initEditor(id: number) {
  const canto = obterCanto(id)
  if (!canto?.cifra) return
  nextTick(() => {
    const el = obterEditor(id)
    if (!el) return
    const html = renderCifraTransposta(canto.cifra, 0, undefined)
    // Guardar o texto canônico base para usar como referência em transposições
    htmlBaseById.value = { ...htmlBaseById.value, [id]: canto.cifra }
    el.innerHTML = html
    cifrasEditadas.value = { ...cifrasEditadas.value, [id]: html }
  })
}

// Aplica transposição usando SEMPRE os acordes do htmlBase como referência,
// substituindo apenas o textContent dos .cifra-acordes no editor atual.
// Assim as edições de letra/estrutura do usuário são preservadas.
function applyTransposeToEditor(id: number) {
  const el = obterEditor(id)
  if (!el) return
  const semitones = getTranspose(id)
  const prefer = semitones !== 0 ? getPreferFlats(id) : undefined
  const canto = obterCanto(id)
  if (!canto?.cifra) return

  // Acordes originais (tom 0) a partir do texto canônico base
  const baseCanonica = htmlBaseById.value[id] ?? canto.cifra
  const baseAcordes = baseCanonica
    .split('\n')
    .filter((linha) => isChordLine(stripNegritoHtml(linha)))

  // Texto canônico atual do editor (preserva edições de letra e o negrito)
  const atual = extrairCanonicoDoEditor(el)
  let idx = 0
  const linhas = atual.split('\n').map((linha) => {
    if (isChordLine(stripNegritoHtml(linha))) {
      return baseAcordes[idx++] ?? stripNegritoHtml(linha)
    }
    return linha
  })

  el.innerHTML = renderCifraTransposta(linhas.join('\n'), semitones, prefer as any)

  cifrasEditadas.value = { ...cifrasEditadas.value, [id]: el.innerHTML }
}

function aplicarNegrito() {
  document.execCommand('bold', false)
}

function imprimir() { window.print() }

async function exportarDocx() {
  exportando.value = true
  try {
    // Coletar HTML atual do editor (preserva edições)
    const cifrasTexto: Record<number, string> = {}
    cantosOrdenados.value.forEach((canto) => {
      const el = obterEditor(canto.id)
      if (el) {
        let html = el.innerHTML

        if (!opcoes.cifra) {
          const wrapper = document.createElement('div')
          wrapper.innerHTML = html

          wrapper.querySelectorAll('.cifra-acordes').forEach((n) => {
            // remove a quebra de linha logo depois da cifra
            const next = n.nextSibling

            if (
              next &&
              next.nodeType === Node.TEXT_NODE &&
              /^\s*\n/.test(next.textContent || '')
            ) {
              next.textContent = next.textContent!.replace(/^\s*\n/, '')
            }

            n.remove()
          })

          html = wrapper.innerHTML
        }

        cifrasTexto[canto.id] = html
      }
    })

    const response = await fetch('/api/cantos/exportar-docx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cantos: cantosOrdenados.value,
        opcoes,
        cifrasEditadas: cifrasTexto,
        nome: nomeLista.value || undefined,
      }),
    })

    if (!response.ok) throw new Error('Erro ao gerar docx')

    const blob = await response.blob()
    // Nome do arquivo a partir do nome atual da lista (sanitizado)
    baixarBlob(blob, `${sanitizeFilename(nomeLista.value, 'cantos')}.docx`)
  } catch {
    mostrarToast('Erro ao gerar o arquivo .docx', 'erro')
  } finally {
    exportando.value = false
  }
}

// Compartilhar/copiar URL atual
async function compartilharLista() {
  const url = window.location.href
  // Tenta Web Share API em dispositivos que suportam
  // Evita falha em contextos inseguros (require https em mobile)
  try {
    // @ts-ignore
    if (navigator.share) {
      // @ts-ignore
      await navigator.share({ title: 'Lista de cantos', url })
      return
    }
  } catch (e) {
    // Se o usuário cancelar o share, não fazer nada
  }

  // Fallback: copiar para a área de transferência
  try {
    await navigator.clipboard.writeText(url)
    mostrarToast('Link copiado!')
    return
  } catch (_) {
    mostrarToast('Não foi possível copiar. Link: ' + url)
  }
}

function syncQueryString() {
  const idsAtuais = cantosOrdenados.value.map((c) => c.id).filter(Boolean)
  const newQuery: Record<string, any> = { ...route.query }
  if (idsAtuais.length) newQuery.cantos = idsAtuais.join(',')
  else delete newQuery.cantos

  // Partitura selecionada por canto: "cantoId:linkId,cantoId:linkId"
  const pares = cantosOrdenados.value
    .map((c) => {
      const pid = partituraSelecionadaById.value[c.id]
      return pid ? `${c.id}:${pid}` : null
    })
    .filter(Boolean) as string[]
  if (pares.length) newQuery.partituras = pares.join(',')
  else delete newQuery.partituras

  // Modo de visualização (omite o padrão "cifra")
  if (modoVisualizacao.value === 'cifra') delete newQuery.modo
  else newQuery.modo = modoVisualizacao.value

  router.replace({ query: newQuery })
}
</script>

<style scoped>
.lista-page { margin: 0 auto; padding: 0 1rem 1.5rem; max-width: 1280px; }

/* ── Layout (conteúdo + sidebar à direita) ── */
.lista-layout { display: block; margin-top: 0.5rem; }
.lista-layout.com-sidebar {
  display: grid;
  grid-template-columns: minmax(0, 800px) 380px;
  gap: 1.5rem;
  align-items: start;
  justify-content: center;
}
.lista-layout.com-sidebar .editor-sidebar {
  position: sticky;
  top: calc(var(--app-topbar-h, 65px) + 0.5rem);
  max-height: calc(100vh - var(--app-topbar-h, 65px) - 1rem);
  overflow-y: auto;
  align-self: start;
}

.conteudo-impressao { max-width: 800px; width: 100%; margin: 0 auto; }

/* PRINT */
@media print {
  body { background: white; }
  .lista-page { max-width: 100%; padding: 0; }
  /* No modo Partitura, imprime apenas os cantos sem partitura (embeds ficam ocultos) */
  .lista-page.modo-partitura :deep(.canto-impressao.tem-partitura) { display: none !important; }
}

/* Empilha a sidebar abaixo do conteúdo em telas menores */
@media (max-width: 1120px) {
  .lista-layout.com-sidebar { display: block; }
  .lista-layout.com-sidebar .editor-sidebar { position: static; max-height: none; overflow: visible; }
  .conteudo-impressao { max-width: 100%; }
}
</style>
