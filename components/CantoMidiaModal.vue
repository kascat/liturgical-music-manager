<template>
  <BaseModal :title="`Áudios e vídeos — ${canto.nome}`" large xlarge closable @close="$emit('close')">
    <div class="midia-grid">
      <ul class="midia-lista">
        <li v-for="m in midias" :key="m.id">
          <button
            type="button"
            class="midia-item"
            :class="{ active: m.id === selecionadoId }"
            @click="selecionadoId = m.id"
          >
            <Icon :name="linkTipoIcon(m.tipo)" class="midia-item-icone" />
            <span class="midia-item-info">
              <span class="midia-item-nome">{{ m.descricao || m.tipo }}</span>
              <span class="midia-item-url">{{ m.url }}</span>
            </span>
            <span class="midia-item-tipo">{{ m.tipo }}</span>
          </button>
        </li>
      </ul>

      <div class="midia-player">
        <MediaEmbed v-if="selecionado" :key="selecionado.url" :url="selecionado.url" />
        <div v-if="podeBaixar(selecionado)" class="midia-download">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            :disabled="baixando"
            @click="baixar(selecionado!)"
          >
            <Icon :name="baixando ? 'mdi:progress-clock' : 'mdi:download'" /> Baixar áudio
          </button>
        </div>
      </div>
    </div>

    <template #actions>
      <button type="button" class="btn btn-secondary" @click="$emit('close')">
        <Icon name="mdi:close" /> Fechar
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import BaseModal from '~/components/BaseModal.vue'
import MediaEmbed from '~/components/MediaEmbed.vue'
import { linkTipoIcon } from '~/constants/links'
import type { CantoImpressao, LinkImpressao } from '~/types/lista'

const props = defineProps<{ canto: CantoImpressao }>()
const emit = defineEmits<{ close: [] }>()

const { mostrarToast } = useAppToast()

const midias = computed<LinkImpressao[]>(() =>
  (props.canto.links || []).filter((l) => ['Audio', 'Video'].includes(l.tipo))
)

const selecionadoId = ref<number | null>(null)

watch(midias, (lista) => {
  if (selecionadoId.value && lista.some((m) => m.id === selecionadoId.value)) return
  const padrao =
    lista.find((m) => m.exibirVisualizacao) ||
    lista.find((m) => m.tipo === 'Video') ||
    lista[0]
  selecionadoId.value = padrao?.id ?? null
}, { immediate: true })

const selecionado = computed<LinkImpressao | null>(
  () => midias.value.find((m) => m.id === selecionadoId.value) || null
)

function isYouTube(url: string) {
  return url.includes('youtube.com') || url.includes('youtu.be')
}
function podeBaixar(link: LinkImpressao | null) {
  return !!link && !!link.url && !isYouTube(link.url)
}

const baixando = ref(false)
async function baixar(link: LinkImpressao) {
  baixando.value = true
  try {
    const res = await fetch('/api/cantos/download-audio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: link.url }),
    })
    if (!res.ok) throw new Error()
    const blob = await res.blob()
    const disposition = res.headers.get('Content-Disposition')
    let filename = sanitizeFilename(link.descricao || props.canto.nome || 'audio')
    const match = disposition?.match(/filename="(.+)"/)
    if (match) filename = match[1]
    baixarBlob(blob, filename)
  } catch {
    mostrarToast('Erro ao baixar', 'erro')
  } finally {
    baixando.value = false
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.midia-grid {
  display: grid;
  grid-template-columns: minmax(0, 280px) minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.midia-lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  max-height: 60vh;
  overflow-y: auto;
}
.midia-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  text-align: left;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 0.45rem 0.6rem;
  cursor: pointer;
}
.midia-item:hover { background: var(--bg-hover); }
.midia-item.active { border-color: var(--color-primary); background: var(--color-primary-soft); }
.midia-item-icone { color: var(--color-primary); flex-shrink: 0; }
.midia-item-info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.midia-item-nome {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.midia-item-url {
  font-size: 0.7rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.midia-item-tipo { font-size: 0.68rem; color: var(--text-muted); flex-shrink: 0; }

.midia-player { min-width: 0; display: flex; flex-direction: column; gap: 0.5rem; }
.midia-download { display: flex; justify-content: flex-end; }

@media (max-width: 720px) {
  .midia-grid { grid-template-columns: 1fr; }
  .midia-lista { max-height: 200px; }
}
</style>
