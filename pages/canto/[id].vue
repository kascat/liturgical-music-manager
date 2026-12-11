<template>
  <div class="canto-page">
    <header class="canto-header">
      <button class="btn btn-ghost icon-btn" aria-label="Voltar" title="Voltar" @click="$router.back()"><Icon name="mdi:chevron-left" /></button>
      <div class="top-btns">
        <NuxtLink v-if="estaLogado" :to="`/admin/cantos/${id}`" class="btn btn-ghost btn-ghost-warning icon-btn" aria-label="Editar" title="Editar">
          <Icon name="mdi:pencil-outline" />
        </NuxtLink>
        <NuxtLink v-if="canto" :to="`/lista?cantos=${canto.id}`" class="btn btn-ghost btn-ghost-primary icon-btn" aria-label="Imprimir" title="Imprimir"><Icon name="mdi:printer-outline" /></NuxtLink>
      </div>
    </header>

    <div v-if="pending" class="loading-state">Carregando...</div>

    <div v-else-if="canto" class="canto-content">
      <!-- Cabeçalho do canto -->
      <div class="canto-meta-header">
        <h1 class="canto-titulo">{{ canto.nome }}</h1>
        <div class="canto-tags">
          <span v-for="a in artistas" :key="a" class="tag tag-artista">{{ a }}</span>
          <span v-for="m in momentos" :key="m" class="tag tag-momento">{{ m }}</span>
          <span v-if="canto.ritmo" class="tag tag-ritmo"><Icon name="mdi:music-clef-treble" /> {{ canto.ritmo }}</span>
          <span v-for="t in tempos" :key="t" :class="`tempo-badge tempo-${t}`">{{ tempoLabel(t) }}</span>
        </div>
        <div v-if="canto.fonteBiblica" class="fonte-biblica"><Icon name="mdi:book-open-variant" /> {{ canto.fonteBiblica }}</div>
      </div>

      <div class="canto-grid">
        <!-- Conteúdo principal: letra/cifra/partitura -->
        <div class="canto-main">
          <div v-if="temConteudo" class="cifra-section">
            <!-- Abas -->
            <div class="tabs" role="tablist" aria-label="Exibição">
              <button
                v-if="temCifra"
                class="tab-btn"
                role="tab"
                :aria-selected="abaAtiva === 'letra'"
                :class="{ active: abaAtiva === 'letra' }"
                @click="abaAtiva = 'letra'"
              >Letra</button>
              <button
                v-if="temCifra"
                class="tab-btn"
                role="tab"
                :aria-selected="abaAtiva === 'cifra'"
                :class="{ active: abaAtiva === 'cifra' }"
                @click="abaAtiva = 'cifra'"
              >Cifra</button>
              <button
                v-if="temPartitura"
                class="tab-btn"
                role="tab"
                :aria-selected="abaAtiva === 'partitura'"
                :class="{ active: abaAtiva === 'partitura' }"
                @click="abaAtiva = 'partitura'"
              >Partitura</button>
            </div>

            <!-- Barra de transposição só na aba Cifra -->
            <div v-if="abaAtiva === 'cifra'" class="transpose-bar">
              <span class="transpose-label">Transpor</span>
              <TransposeControls v-model="transpose" v-model:prefer-flats="preferFlats" />
            </div>

            <!-- Conteúdo -->
            <PartituraEmbed
              v-if="abaAtiva === 'partitura' && temPartitura"
              v-model="partituraSelecionadaId"
              :partituras="partiturasDisponiveis"
            />
            <pre v-else-if="abaAtiva === 'cifra'" class="cifra" v-html="cifraRenderizada" />
            <pre v-else class="cifra letra-only" v-html="renderLetra(canto.cifra)" />
          </div>
          <div v-else class="sem-cifra">Cifra não cadastrada.</div>
        </div>

        <!-- Coluna lateral: vídeo + links -->
        <aside class="canto-side">
          <div v-if="linkEmbed" class="video-wrap">
            <MediaEmbed :key="linkEmbed" :url="linkEmbed" />
          </div>

          <CantoLinks
            v-if="outrosLinks.length"
            :links="outrosLinks"
            :downloading="downloading"
            @download="download"
          />
        </aside>
      </div>

      <!-- Vínculos litúrgicos -->
      <div v-if="temVinculos" class="vinculos-card card">
        <h3 class="card-titulo">Vínculos litúrgicos</h3>

        <div v-if="conteudos.length" class="vinculo-grupo">
          <h4 class="vinculo-subtitulo">Conteúdo da liturgia</h4>
          <ul class="vinculo-lista">
            <li v-for="c in conteudos" :key="`cont-${c.diaConteudoId}`">
              <span class="vinculo-forte">{{ c.diaNome }}</span> — {{ c.titulo }}
              <span v-if="c.meta" class="vinculo-meta">{{ c.meta }}</span>
            </li>
          </ul>
        </div>

        <div v-if="dias.length" class="vinculo-grupo">
          <h4 class="vinculo-subtitulo">Dias litúrgicos</h4>
          <ul class="vinculo-lista">
            <li v-for="d in dias" :key="`dia-${d.id}`">
              {{ d.nome }}<span v-if="d.restricao" class="vinculo-meta"> — {{ d.restricao }}</span>
            </li>
          </ul>
        </div>

        <div v-if="semanas.length" class="vinculo-grupo">
          <h4 class="vinculo-subtitulo">Semanas litúrgicas</h4>
          <ul class="vinculo-lista">
            <li v-for="s in semanas" :key="`sem-${s.slug}`">{{ s.nome }}</li>
          </ul>
        </div>

        <p v-if="dataCadastro" class="vinculo-data"><Icon name="mdi:clock-outline" /> Cadastrado em {{ dataCadastro }}</p>
      </div>

      <!-- Outras informações -->
      <div v-if="canto.observacoes" class="observacoes">
        <h3 class="card-titulo">Outras informações</h3>
        <div style="white-space: pre-wrap;">
          {{ canto.observacoes }}
        </div>
      </div>
    </div>

    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import { tempoLabel, semanaLabel } from '~/constants/liturgia'
import { renderCifraTransposta, renderLetra } from '~/composables/useCifra'
import { parseJsonArray } from '~/utils/json'
import MediaEmbed from "~/components/MediaEmbed.vue";
import CantoLinks from '~/components/CantoLinks.vue'
import PartituraEmbed from '~/components/PartituraEmbed.vue'
import Toast from '~/components/Toast.vue'
import type { LinkImpressao } from '~/types/lista'

const route = useRoute()
const router = useRouter()
const id = route.params.id as string

const { isLoggedIn: estaLogado } = useAuth()

const { toast, mostrarToast } = useAppToast()

const downloading = ref({})

const { data: canto, pending } = await useFetch<any>(`/api/cantos/${id}`)

const artistas = computed(() => parseJsonArray<string>(canto.value?.artistas))
const momentos = computed(() => parseJsonArray<string>(canto.value?.momentos))
const tempos = computed(() => [
  ...new Set([
    ...parseJsonArray<string>(canto.value?.genericoTempos),
    ...parseJsonArray<string>(canto.value?.tempos),
  ]),
])

const dias = computed(() =>
  (canto.value?.dias || []).map((cd: any) => {
    const anos = parseJsonArray<string>(cd.anos)
    const paridades = parseJsonArray<string>(cd.paridades)
    const restricao = [
      anos.length ? `Ano ${anos.join('/')}` : '',
      paridades.length ? paridades.join('/') : '',
    ].filter(Boolean).join(' · ')
    return {
      id: cd.dia?.id || cd.diaId,
      nome: cd.dia?.nome || `Dia #${cd.diaId}`,
      restricao,
    }
  })
)

const semanas = computed(() =>
  parseJsonArray<string>(canto.value?.semanas).map((slug) => ({ slug, nome: semanaLabel(slug) }))
)

const conteudos = computed(() =>
  (canto.value?.conteudos || []).map((cc: any) => {
    const dc = cc.diaConteudo || {}
    const extras: string[] = []
    const variante = String(dc.variante || '').toLowerCase()
    if (variante && !String(dc.titulo || '').toLowerCase().includes(variante)) extras.push(dc.variante)
    if (dc.ciclo && dc.ciclo !== '*') extras.push(`Ano ${dc.ciclo}`)
    if (dc.ferial && dc.ferial !== '*') extras.push(`Ferial ${dc.ferial}`)
    if (dc.opcao) extras.push(`opção ${dc.opcao + 1}`)
    if (dc.referencia) extras.push(dc.referencia)
    return {
      diaConteudoId: dc.id || cc.diaConteudoId,
      diaNome: dc.dia?.nome || dc.diaSlug || 'Dia',
      titulo: dc.titulo || dc.slot || 'Conteúdo',
      meta: extras.length ? `(${extras.join(' · ')})` : '',
    }
  })
)

const dataCadastro = computed(() => {
  if (!canto.value?.createdAt) return ''
  const d = new Date(canto.value.createdAt)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('pt-BR')
})

const temVinculos = computed(
  () => Boolean(dias.value.length || semanas.value.length || conteudos.value.length || dataCadastro.value)
)

// Transposição em semitons (-6 .. +6)
const transpose = ref(0)
// Preferência de acidentes: false = sustenidos (#), true = bemóis (b)
const preferFlats = ref(false)
// Abas da exibição (letra/cifra/partitura)
const abaAtiva = ref<'letra' | 'cifra' | 'partitura'>('letra')

const temCifra = computed(() => !!canto.value?.cifra)

// Partituras disponíveis: prioriza as marcadas com "Exibir"; se nenhuma marcada, usa todas
const partiturasDisponiveis = computed<LinkImpressao[]>(() => {
  const links = (canto.value?.links || []).filter((l: any) => l.tipo === 'Partitura')
  const marcadas = links.filter((l: any) => l.exibirPartitura)
  return marcadas.length ? marcadas : links
})
const temPartitura = computed(() => partiturasDisponiveis.value.length > 0)
const temConteudo = computed(() => temCifra.value || temPartitura.value)

// Partitura selecionada (id do link), refletida na query string
const partituraSelecionadaId = ref<number | null>(null)

watch(partiturasDisponiveis, (lista) => {
  const q = Number(route.query.partitura)
  const daQuery = lista.find((p) => p.id === q)
  if (daQuery) {
    partituraSelecionadaId.value = daQuery.id
    return
  }
  if (!lista.some((p) => p.id === partituraSelecionadaId.value)) {
    partituraSelecionadaId.value = lista[0]?.id ?? null
  }
}, { immediate: true })

watch(partituraSelecionadaId, (novo) => {
  if (!novo || String(route.query.partitura) === String(novo)) return
  router.replace({ query: { ...route.query, partitura: String(novo) } })
})

// Aba inicial: ?partitura= válido abre em Partitura; senão Letra (ou Partitura se não houver cifra)
onMounted(() => {
  if (temPartitura.value && route.query.partitura) {
    const q = Number(route.query.partitura)
    if (partiturasDisponiveis.value.some((p) => p.id === q)) {
      abaAtiva.value = 'partitura'
      return
    }
  }
  if (!temCifra.value && temPartitura.value) abaAtiva.value = 'partitura'
})

const cifraRenderizada = computed(() => {
  if (!canto.value?.cifra) return ''
  const prefer = transpose.value !== 0 ? preferFlats.value : undefined
  return renderCifraTransposta(canto.value.cifra, transpose.value, prefer as any)
})

const linkEmbed = computed(() => {
  const link = canto.value?.links?.find((l: any) => l.exibirVisualizacao)
  return link?.url || null
})

const outrosLinks = computed(() => {
  if (!canto.value?.links) return []
  return canto.value.links
})

async function download(link: object) {
  downloading.value[link.id] = true

  try {
    const res = await fetch('/api/cantos/download-audio', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url: link.url })
    })

    if (!res.ok) {
      const err = await res.json().catch(() => null)
      throw new Error(err?.statusMessage || 'Erro no download')
    }

    const blob = await res.blob()

    // pegar nome do header
    const disposition = res.headers.get('Content-Disposition')
    let filename = 'audio.mp3'

    if (disposition) {
      const match = disposition.match(/filename="(.+)"/)
      if (match) filename = match[1]
    }

    baixarBlob(blob, filename)

  } catch {
    mostrarToast('Erro ao baixar', 'erro')
  } finally {
    downloading.value[link.id] = undefined
  }
}

useHead({ title: canto.value ? canto.value.nome : 'Detalhes do Canto' })
</script>

<style scoped>
.canto-page { max-width: 1200px; margin: 0 auto; padding: 1.5rem 1rem; overflow-x: hidden; }
.canto-header { margin-bottom: 1.25rem; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
.canto-content { min-width: 0; }
.canto-meta-header { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.5rem; margin-bottom: 1rem; }
.canto-titulo { font-family: var(--font-display); font-size: 1.75rem; margin: 0 0 0.875rem; }
.canto-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.75rem; }
.canto-tags .tag { padding: 0.2rem 0.6rem; font-size: 0.72rem; }
.tag-ritmo { background: #83bef8; color: var(--text-primary); }
.fonte-biblica { font-size: 0.85rem; color: var(--text-muted); }

.top-btns { display: flex; flex-wrap: wrap; gap: 0.4rem; }

.canto-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 1.5rem;
  align-items: start;
}
.canto-main { min-width: 0; }
.canto-side { min-width: 0; display: flex; flex-direction: column; gap: 1rem; }

.video-wrap { width: 100%; max-width: 100%; overflow: hidden; margin-bottom: 0; }

.cifra-section { margin-bottom: 1rem; min-width: 0; }
.cifra { max-width: 100%; }
.tabs { display: inline-flex; gap: 0.35rem; margin-bottom: 0.5rem; border-bottom: 1px solid var(--border-color); }
.tab-btn { background: none; border: none; padding: 0.5rem 0.75rem; cursor: pointer; color: var(--text-secondary); position: relative; }
.tab-btn.active { color: var(--text-primary); font-weight: 600; }
.tab-btn.active::after { content: ''; position: absolute; left: 0.5rem; right: 0.5rem; bottom: -1px; height: 2px; background: var(--color-primary); border-radius: 2px; }
.transpose-label { font-size: 0.78rem; color: var(--text-muted); }
.sem-cifra { text-align: center; padding: 2rem; color: var(--text-muted); font-style: italic; }
.letra-only { color: var(--text-secondary); }

.card-titulo { font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.875rem; color: var(--text-secondary); }

.vinculos-card { margin-top: 1rem; }
.vinculo-grupo { margin-bottom: 0.75rem; }
.vinculo-grupo:last-of-type { margin-bottom: 0; }
.vinculo-subtitulo { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); margin: 0 0 0.3rem; }
.vinculo-lista { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.82rem; }
.vinculo-lista li { line-height: 1.4; }
.vinculo-forte { font-weight: 600; }
.vinculo-meta { color: var(--text-muted); font-size: 0.74rem; }
.vinculo-data { display: flex; align-items: center; gap: 0.25rem; font-size: 0.74rem; color: var(--text-muted); margin: 0.5rem 0 0; }

.observacoes { margin-top: 1rem; }

.loading-state { text-align: center; padding: 3rem; color: var(--text-muted); }

@media (max-width: 900px) {
  /* Ordem no mobile: letra/cifra → vídeo → links (DOM natural) → outras informações */
  .canto-grid { display: flex; flex-direction: column; align-items: stretch; }
}
</style>
