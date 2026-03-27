<template>
  <div class="canto-page">
    <header class="canto-header">
      <button class="back-btn" @click="$router.back()">‹ Voltar</button>
      <NuxtLink v-if="canto" :to="`/imprimir?cantos=${canto.id}`" class="btn btn-secondary btn-sm">🖨️ Imprimir</NuxtLink>
    </header>

    <div v-if="pending" class="loading-state">Carregando...</div>

    <div v-else-if="canto" class="canto-content">
      <!-- Cabeçalho do canto -->
      <div class="canto-meta-header">
        <h1 class="canto-titulo">{{ canto.nome }}</h1>
        <div class="canto-tags">
          <span v-for="a in artistas" :key="a" class="tag tag-artista">{{ a }}</span>
          <span v-for="m in momentos" :key="m" class="tag tag-momento">{{ m }}</span>
          <span v-if="canto.ritmo" class="tag tag-ritmo">🎼 {{ canto.ritmo }}</span>
          <span v-for="ano in anos" :key="ano" class="tag tag-ano">Ano {{ ano }}</span>
          <span v-for="t in tempos" :key="t" :class="`tempo-badge tempo-${t}`">{{ tempoLabel(t) }}</span>
        </div>
        <div v-if="canto.fonteBiblica" class="fonte-biblica">📖 {{ canto.fonteBiblica }}</div>
      </div>

      <!-- Player YouTube -->
      <div v-if="videoEmbed" class="video-wrap">
        <iframe
          :src="videoEmbed"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          class="video-iframe"
        />
      </div>

      <!-- Cifra -->
      <div v-if="canto.cifra" class="cifra-section">
        <div class="transpose-bar">
          <span class="transpose-label">Transpor</span>
          <div class="transpose-controls">
            <button class="tp-btn" @click="dec" title="Descer 1 semitom">−</button>
            <span class="tp-value" :class="{ neutro: transpose === 0 }">{{ transpose > 0 ? `+${transpose}` : transpose }}</span>
            <button class="tp-btn" @click="inc" title="Subir 1 semitom">+</button>
            <button class="tp-reset" v-if="transpose !== 0" @click="resetT" title="Voltar ao tom original">↺</button>
            <div class="acc-toggle" role="group" aria-label="Preferência de acidente">
              <button
                class="acc-btn"
                :class="{ active: !preferFlats && transpose !== 0 }"
                :disabled="transpose === 0"
                aria-disabled="transpose === 0"
                @click="preferFlats = false"
                title="Exibir sustenidos (#)"
              >#</button>
              <button
                class="acc-btn"
                :class="{ active: preferFlats && transpose !== 0 }"
                :disabled="transpose === 0"
                aria-disabled="transpose === 0"
                @click="preferFlats = true"
                title="Exibir bemóis (b)"
              >b</button>
            </div>
          </div>
        </div>
        <pre class="cifra" v-html="cifraRenderizada" />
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
              <span class="link-icon">{{ tipoIcon(link.tipo) }}</span>
              <div class="link-info">
                <span class="link-tipo">{{ link.tipo }}</span>
                <span v-if="link.descricao" class="link-desc">{{ link.descricao }}</span>
              </div>
            </a>

            <!-- Ações à direita -->
            <div class="link-actions">
              <button
                v-if="['Audio', 'Video'].includes(link.tipo) && link.url"
                type="button"
                @click.stop.prevent="download(link)"
                :disabled="(downloading[link.id] ?? false) || Object.values(downloading)?.some((d)=>d)"
                class="btn btn-download btn-sm"
                title="Baixar áudio"
              >
                <span v-if="downloading[link.id] ?? false">⏳ Baixando...</span>
                <span v-else>⬇️ Baixar audio</span>
              </button>
              <a
                class="btn btn-secondary btn-icon-only btn-sm"
                :href="link.url"
                target="_blank"
                rel="noopener"
                title="Abrir link"
              >↗</a>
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

    <!-- Toast -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
import { renderCifraTransposta } from '~/composables/useCifra'

const route = useRoute()
const id = route.params.id as string

const toast = ref('')

const downloading = ref({})

const { data: canto, pending } = await useFetch<any>(`/api/cantos/${id}`)

const artistas = computed(() => { try { return JSON.parse(canto.value?.artistas || '[]') } catch { return [] } })
const momentos = computed(() => { try { return JSON.parse(canto.value?.momentos || '[]') } catch { return [] } })
const anos = computed(() => { try { return JSON.parse(canto.value?.anos || '[]') } catch { return [] } })
const tempos = computed(() => { try { return JSON.parse(canto.value?.tempos || '[]') } catch { return [] } })

// Transposição em semitons (-6 .. +6)
const transpose = ref(0)
// Preferência de acidentes: false = sustenidos (#), true = bemóis (b)
const preferFlats = ref(false)
function inc() { if (transpose.value < 6) transpose.value += 1 }
function dec() { if (transpose.value > -6) transpose.value -= 1 }
function resetT() { transpose.value = 0 }

const cifraRenderizada = computed(() => {
  if (!canto.value?.cifra) return ''
  const prefer = transpose.value !== 0 ? preferFlats.value : undefined
  return renderCifraTransposta(canto.value.cifra, transpose.value, prefer as any)
})

const videoEmbed = computed(() => {
  if (!canto.value?.links) return null
  const videoLink = canto.value.links.find((l: any) => l.tipo === 'Video' && l.exibirVisualizacao)
  if (!videoLink) return null
  const match = videoLink.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
  if (!match) return null
  return `https://www.youtube.com/embed/${match[1]}`
})

const outrosLinks = computed(() => {
  if (!canto.value?.links) return []
  return canto.value.links
})

function tempoLabel(t: string) {
  const labels: Record<string, string> = { advento: 'Advento', natal: 'Natal', quaresma: 'Quaresma', semana_santa: 'Semana Santa', pascal: 'Páscoa', tempo_comum: 'Tempo Comum' }
  return labels[t] || t
}

function tipoIcon(tipo: string) {
  const icons: Record<string, string> = { Cifra: '🎸', Partitura: '📄', Audio: '🔊', Video: '▶️' }
  return icons[tipo] || '🔗'
}

function mostrarToast(msg: string) {
  toast.value = msg
  setTimeout(() => { toast.value = '' }, 2500)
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
    mostrarToast('Erro ao baixar')
  } finally {
    downloading.value[link.id] = undefined
  }
}

useHead({ title: canto.value ? `${canto.value.nome} — Cantos Litúrgicos` : 'Canto' })
</script>

<style scoped>
.canto-page { max-width: 680px; margin: 0 auto; padding: 1.5rem 1rem; }
.canto-header { margin-bottom: 1.25rem; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
.back-btn { font-size: 0.875rem; color: var(--text-muted); padding: 0.4rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: none; cursor: pointer; }
.back-btn:hover { background: var(--bg-hover); }

.canto-meta-header { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.5rem; margin-bottom: 1rem; }
.canto-titulo { font-family: var(--font-display); font-size: 1.75rem; margin: 0 0 0.875rem; }
.canto-tags { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.75rem; }
.tag { padding: 0.2rem 0.6rem; border-radius: 999px; font-size: 0.72rem; font-weight: 600; }
.tag-artista { background: var(--bg-hover); color: var(--text-secondary); }
.tag-momento { background: var(--color-primary-soft); color: var(--color-primary); }
.tag-ritmo { background: #83bef8; color: var(--text-primary); }
.tag-ano { background: #e8f0fe; color: #1a56db; }
.fonte-biblica { font-size: 0.85rem; color: var(--text-muted); }

.btn-download { color: white; background: #dc2020;}
.btn-download:hover { background: #ff2f2f; }
.btn-download:disabled { opacity: 0.5; cursor: not-allowed; }

.video-wrap { margin-bottom: 1rem; border-radius: var(--radius-lg); overflow: hidden; aspect-ratio: 16/9; background: #000; }
.video-iframe { width: 100%; height: 100%; display: block; }

.cifra-section { margin-bottom: 1rem; }
.transpose-bar { display: flex; align-items: center; justify-content: flex-end; gap: 0.5rem; margin-bottom: 0.35rem; }
.transpose-label { font-size: 0.78rem; color: var(--text-muted); }
.transpose-controls { display: inline-flex; align-items: center; gap: 0.35rem; }
.tp-btn { width: 1.75rem; height: 1.75rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-primary); cursor: pointer; line-height: 1; font-size: 1rem; color: var(--text-secondary); }
.tp-btn:hover { background: var(--bg-hover); }
.tp-value { min-width: 2ch; text-align: center; font-weight: 600; font-size: 0.9rem; color: var(--text-secondary); }
.tp-value.neutro { color: var(--text-muted); font-weight: 500; }
.tp-reset { border: none; background: none; color: var(--text-muted); cursor: pointer; font-size: 0.95rem; }
.tp-reset:hover { color: var(--text-secondary); }
.acc-toggle { display: inline-flex; gap: 0.25rem; margin-left: 0.25rem; }
.acc-btn { width: 1.75rem; height: 1.75rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-primary); cursor: pointer; line-height: 1; font-size: 0.9rem; color: var(--text-secondary); }
.acc-btn:hover { background: var(--bg-hover); }
.acc-btn.active { border-color: var(--color-primary); color: var(--color-primary); background: var(--color-primary-soft); font-weight: 700; }
.acc-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.sem-cifra { text-align: center; padding: 2rem; color: var(--text-muted); font-style: italic; }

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
