<template>
  <div class="lista-page" :class="{ 'com-sidebar': modoEdicao }">
    <ListaHeader
      :nome="nomeLista"
      :modo-edicao="modoEdicao"
      :exportando="exportando"
      :is-logged-in="isLoggedIn"
      :cantos-query="cantosQuery"
      :total-cantos="cantosOrdenados.length"
      @voltar="$router.back()"
      @update:nome="onNome"
      @toggle-edicao="modoEdicao = !modoEdicao"
      @compartilhar="compartilharLista"
      @imprimir="imprimir"
      @exportar="exportarDocx"
    />

    <div class="lista-layout">
      <!-- Seções de edição — só aparecem no modo edição -->
      <ListaSidebar
        v-if="modoEdicao"
        :opcoes="opcoes"
        :cantos="cantosOrdenados"
        @update:cantos="cantosOrdenados = $event"
        @alterado="syncQueryString"
        @remover="removerCanto"
      />

      <!-- Conteúdo (visualização/impressão) -->
      <div class="conteudo-impressao">
        <ListaCantoCard
          v-for="canto in cantosOrdenados"
          :key="canto.id"
          :ref="(el) => setCardRef(canto.id, el)"
          :canto="canto"
          :opcoes="opcoes"
          :modo-edicao="modoEdicao"
          :transpose="getTranspose(canto.id)"
          :prefer-flats="getPreferFlats(canto.id)"
          @update:transpose="setTranspose(canto.id, $event)"
          @update:prefer-flats="setPreferFlats(canto.id, $event)"
          @reset="resetId(canto.id)"
          @negrito="aplicarNegrito"
          @selecao="atualizarSelecao"
          @editor-input="onEditorInput(canto.id, $event)"
        />
      </div>
    </div>

    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import { renderCifraTransposta } from '~/composables/useCifra'
import ListaHeader from '~/components/ListaHeader.vue'
import ListaSidebar from '~/components/ListaSidebar.vue'
import ListaCantoCard from '~/components/ListaCantoCard.vue'
import Toast from '~/components/Toast.vue'
import type { CantoImpressao, OpcoesImpressao } from '~/types/lista'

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
const opcoes = reactive<OpcoesImpressao>({ cifra: true, ritmo: true, momento: true, artista: true, fonteBiblica: true, links: false })
const cantosOrdenados = ref<CantoImpressao[]>([])
const cifrasEditadas = ref<Record<number, string>>({})
const exportando = ref(false)

const cantosQuery = computed(() =>
  cantosOrdenados.value.map((c) => c.id).filter(Boolean).join(',')
)

// Transposição individual por canto (id)
const transposeById = ref<Record<number, number>>({}) // -6..+6 por id
const preferFlatsById = ref<Record<number, boolean>>({}) // false = # (padrão); true = b
// HTML base (acordes no tom 0) — referência imutável para transposição correta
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

onMounted(async () => {
  const resultados = await Promise.all(ids.map((id) => $fetch<CantoImpressao>(`/api/cantos/${id}`)))
  cantosOrdenados.value = resultados.filter(Boolean)
  syncQueryString()
  await nextTick()
  cantosOrdenados.value.forEach((c) => initEditor(c.id))
})

// Quando canto é adicionado, inicializa seu editor
watch(() => cantosOrdenados.value.length, async () => {
  await nextTick()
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
    // Guardar html base para usar como referência em transposições
    htmlBaseById.value = { ...htmlBaseById.value, [id]: html }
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

  // Usar html base como fonte dos acordes originais
  const baseHtml = htmlBaseById.value[id] || renderCifraTransposta(canto.cifra, 0, undefined)
  const baseEl = document.createElement('div')
  baseEl.innerHTML = baseHtml
  const baseAcordes = Array.from(baseEl.querySelectorAll('.cifra-acordes'))

  // Substituir textContent de cada acorde/linha no editor usando o valor BASE para depois reaplicar a transposição
  const editorAcordes = Array.from(el.querySelectorAll('.cifra-acordes'))
  editorAcordes.forEach((node, idx) => {
    node.textContent = baseAcordes[idx]?.textContent || node.textContent || ''
  })

  el.innerHTML = renderCifraTransposta(el.textContent, semitones, prefer as any)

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
    // Fallback final: prompt manual
    window.prompt('Copie o link abaixo:', url)
  }
}

function syncQueryString() {
  const idsAtuais = cantosOrdenados.value.map((c) => c.id).filter(Boolean)
  const newQuery: Record<string, any> = { ...route.query }
  if (idsAtuais.length) newQuery.cantos = idsAtuais.join(',')
  else delete newQuery.cantos
  router.replace({ query: newQuery })
}
</script>

<style scoped>
.lista-page { margin: 0 auto; padding: 0 1rem 1.5rem; max-width: 860px; }

/* ── Layout (sidebar + conteúdo) ── */
.lista-layout { display: block; margin-top: 0.5rem; }
.lista-page.com-sidebar { max-width: 1280px; }
.lista-page.com-sidebar .lista-layout {
  display: grid;
  grid-template-columns: 380px minmax(0, 1fr);
  gap: 1.5rem;
  align-items: start;
}
.lista-page.com-sidebar .editor-sidebar {
  position: sticky;
  top: calc(var(--app-topbar-h, 65px) + 0.5rem);
  max-height: calc(100vh - var(--app-topbar-h, 65px) - 1rem);
  overflow-y: auto;
  align-self: start;
}

.conteudo-impressao { max-width: 800px; width: 100%; }

/* PRINT */
@media print {
  body { background: white; }
  .lista-page { max-width: 100%; padding: 0; }
}

/* Empilha a sidebar acima do conteúdo em telas menores */
@media (max-width: 1120px) {
  .lista-page.com-sidebar .lista-layout { display: block; }
  .lista-page.com-sidebar .editor-sidebar { position: static; max-height: none; overflow: visible; }
  .conteudo-impressao { max-width: 100%; }
}
</style>
