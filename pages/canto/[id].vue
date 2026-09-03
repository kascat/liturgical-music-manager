<template>
  <div class="canto-page">
    <header class="canto-header">
      <button class="back-btn" @click="$router.back()"><Icon name="mdi:chevron-left" /> Voltar</button>
      <div class="top-btns">
        <NuxtLink v-if="estaLogado" :to="`/admin/cantos/${id}`" class="btn btn-secondary btn-sm">
          <Icon name="mdi:pencil-outline" /> Editar
        </NuxtLink>
        <NuxtLink v-if="canto" :to="`/imprimir?cantos=${canto.id}`" class="btn btn-secondary btn-sm"><Icon name="mdi:printer-outline" /> Imprimir</NuxtLink>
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
          <span v-for="ano in anos" :key="ano" class="tag tag-ano">Ano {{ ano }}</span>
          <span v-for="t in tempos" :key="t" :class="`tempo-badge tempo-${t}`">{{ tempoLabel(t) }}</span>
        </div>
        <div v-if="canto.fonteBiblica" class="fonte-biblica"><Icon name="mdi:book-open-variant" /> {{ canto.fonteBiblica }}</div>
      </div>

      <!-- Player -->
      <div v-if="linkEmbed" class="video-wrap">
        <MediaEmbed :key="linkEmbed" :url="linkEmbed" />
      </div>

      <!-- Cifra/Letra -->
      <div v-if="canto.cifra" class="cifra-section">
        <!-- Abas -->
        <div class="tabs" role="tablist" aria-label="Exibição">
          <button
            class="tab-btn"
            role="tab"
            :aria-selected="abaAtiva === 'letra'"
            :class="{ active: abaAtiva === 'letra' }"
            @click="abaAtiva = 'letra'"
          >Letra</button>
          <button
            class="tab-btn"
            role="tab"
            :aria-selected="abaAtiva === 'cifra'"
            :class="{ active: abaAtiva === 'cifra' }"
            @click="abaAtiva = 'cifra'"
          >Cifra</button>
        </div>

        <!-- Barra de transposição só na aba Cifra -->
        <div v-if="abaAtiva === 'cifra'" class="transpose-bar">
          <span class="transpose-label">Transpor</span>
          <TransposeControls v-model="transpose" v-model:prefer-flats="preferFlats" />
        </div>

        <!-- Conteúdo -->
        <pre v-if="abaAtiva === 'cifra'" class="cifra" v-html="cifraRenderizada" />
        <pre v-else class="cifra letra-only" v-html="renderLetra(canto.cifra)" />
      </div>
      <div v-else class="sem-cifra">Cifra não cadastrada.</div>

      <!-- Links -->
      <div v-if="outrosLinks.length" class="links-section">
        <h3 class="card-titulo">Links</h3>
        <div class="links-lista">
          <div
            v-for="link in outrosLinks"
            :key="link.id"
            class="link-item"
          >
            <!-- Área principal (abre link) -->
            <a
              class="link-primaria"
              :href="link.url"
              target="_blank"
              rel="noopener"
            >
              <span class="link-icon"><Icon :name="linkTipoIcon(link.tipo)" /></span>
              <div class="link-info">
                <span class="link-tipo">{{ link.tipo }}</span>
                <span v-if="link.descricao" class="link-desc">{{ link.descricao }}</span>
              </div>
            </a>

            <!-- Ações à direita -->
            <div class="link-actions">
              <button
                v-if="['Audio', 'Video'].includes(link.tipo) && link.url && !isYouTube(link.url)"
                type="button"
                @click.stop.prevent="download(link)"
                :disabled="(downloading[link.id] ?? false) || Object.values(downloading)?.some((d)=>d)"
                class="btn btn-download btn-sm"
                title="Baixar áudio"
              >
                <span v-if="downloading[link.id] ?? false"><Icon name="mdi:progress-clock" /> Baixando...</span>
                <span v-else><Icon name="mdi:download" /> Baixar audio</span>
              </button>
              <a
                class="btn btn-secondary btn-icon-only btn-sm"
                :href="link.url"
                target="_blank"
                rel="noopener"
                title="Abrir link"
              ><Icon name="mdi:open-in-new" /></a>
            </div>
          </div>
        </div>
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
import { tempoLabel } from '~/constants/liturgia'
import { linkTipoIcon } from '~/constants/links'
import { renderCifraTransposta, renderLetra } from '~/composables/useCifra'
import { parseJsonArray } from '~/utils/json'
import MediaEmbed from "~/components/MediaEmbed.vue";
import Toast from '~/components/Toast.vue'

const route = useRoute()
const id = route.params.id as string

const { isLoggedIn: estaLogado } = useAuth()

const { toast, mostrarToast } = useAppToast()

const downloading = ref({})

const { data: canto, pending } = await useFetch<any>(`/api/cantos/${id}`)

const artistas = computed(() => parseJsonArray<string>(canto.value?.artistas))
const momentos = computed(() => parseJsonArray<string>(canto.value?.momentos))
const anos = computed(() => parseJsonArray<string>(canto.value?.anos))
const tempos = computed(() => parseJsonArray<string>(canto.value?.tempos))

// Transposição em semitons (-6 .. +6)
const transpose = ref(0)
// Preferência de acidentes: false = sustenidos (#), true = bemóis (b)
const preferFlats = ref(false)
// Abas da exibição (letra/cifra)
const abaAtiva = ref<'letra' | 'cifra'>('letra')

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

function isYouTube(url: string) {
  return url.includes('youtube.com') || url.includes('youtu.be')
}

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

    // criar download automático
    const linkEl = document.createElement('a')
    linkEl.href = URL.createObjectURL(blob)
    linkEl.download = filename

    document.body.appendChild(linkEl)
    linkEl.click()
    linkEl.remove()

    URL.revokeObjectURL(linkEl.href)

  } catch (err: any) {
    console.error(err.message || 'Falha no download')
    mostrarToast('Erro ao baixar', 'erro')
  } finally {
    downloading.value[link.id] = undefined
  }
}

useHead({ title: canto.value ? canto.value.nome : 'Detalhes do Canto' })
</script>

<style scoped>
.canto-page { max-width: 680px; margin: 0 auto; padding: 1.5rem 1rem; }
.canto-header { margin-bottom: 1.25rem; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
.back-btn { font-size: 0.875rem; color: var(--text-muted); padding: 0.4rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: none; cursor: pointer; }
.back-btn:hover { background: var(--bg-hover); }

.canto-meta-header { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.5rem; margin-bottom: 1rem; }
.canto-titulo { font-family: var(--font-display); font-size: 1.75rem; margin: 0 0 0.875rem; }
.canto-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.75rem; }
.canto-tags .tag { padding: 0.2rem 0.6rem; font-size: 0.72rem; }
.tag-ritmo { background: #83bef8; color: var(--text-primary); }
.fonte-biblica { font-size: 0.85rem; color: var(--text-muted); }

.top-btns { display: flex; flex-wrap: wrap; gap: 0.4rem; }

.btn-download { color: white; background: #204cdc;}
.btn-download:hover { background: #305ef1; }
.btn-download:disabled { opacity: 0.5; cursor: not-allowed; }

.video-wrap { margin-bottom: 1rem; }

.cifra-section { margin-bottom: 1rem; }
.tabs { display: inline-flex; gap: 0.35rem; margin-bottom: 0.5rem; border-bottom: 1px solid var(--border-color); }
.tab-btn { background: none; border: none; padding: 0.5rem 0.75rem; cursor: pointer; color: var(--text-secondary); position: relative; }
.tab-btn.active { color: var(--text-primary); font-weight: 600; }
.tab-btn.active::after { content: ''; position: absolute; left: 0.5rem; right: 0.5rem; bottom: -1px; height: 2px; background: var(--color-primary); border-radius: 2px; }
.transpose-label { font-size: 0.78rem; color: var(--text-muted); }
.sem-cifra { text-align: center; padding: 2rem; color: var(--text-muted); font-style: italic; }
.letra-only { color: var(--text-secondary); }

.card-titulo { font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.875rem; color: var(--text-secondary); }

.links-section { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1rem; }
.links-lista { display: flex; flex-direction: column; gap: 0.4rem; }
.link-item { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); color: var(--text-primary); background: var(--bg-primary); }
.link-item:hover { background: var(--bg-hover); }
.link-primaria { display: flex; align-items: center; gap: 0.75rem; flex: 1; min-width: 0; text-decoration: none; color: inherit; }
.link-icon { font-size: 1.1rem; flex-shrink: 0; }
.link-info { flex: 1; display: flex; flex-direction: column; gap: 0.1rem; }
.link-tipo { font-size: 0.8rem; font-weight: 600; }
.link-desc { font-size: 0.75rem; color: var(--text-muted); }
.link-actions { display: flex; align-items: center; gap: 0.4rem; margin-left: 0.5rem; }
.btn-icon-only { width: 1.9rem; height: 1.9rem; padding: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px; }
.btn-sm { height: 1.9rem; padding: 0 0.5rem; font-size: 0.8rem; }
.loading-state { text-align: center; padding: 3rem; color: var(--text-muted); }
</style>
