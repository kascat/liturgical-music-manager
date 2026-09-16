<template>
  <div class="partitura-embed">
    <div class="partitura-toolbar no-print">
      <div class="partitura-info">
        <Icon name="mdi:file-music-outline" class="partitura-info-icon" />
        <span class="partitura-nome">{{ selecionada?.descricao || 'Partitura' }}</span>
        <button
          v-if="partituras.length > 1"
          type="button"
          class="partitura-trocar"
          title="Escolher outra partitura"
          @click="seletorAberto = !seletorAberto"
        >
          <Icon name="mdi:file-swap-outline" />
          <span>Trocar partitura</span>
          <span class="partitura-trocar-count">{{ indiceAtual + 1 }}/{{ partituras.length }}</span>
        </button>
      </div>

      <div class="partitura-acoes">
        <button type="button" class="partitura-btn" title="Imprimir" @click="imprimir">
          <Icon name="mdi:printer-outline" />
        </button>
        <a
          v-if="selecionada"
          class="partitura-btn"
          :href="selecionada.url"
          target="_blank"
          rel="noopener"
          title="Abrir em nova aba"
        >
          <Icon name="mdi:open-in-new" />
        </a>
      </div>
    </div>

    <div v-if="seletorAberto && partituras.length > 1" class="partitura-seletor no-print">
      <button
        v-for="(p, i) in partituras"
        :key="p.id ?? i"
        type="button"
        class="partitura-opcao"
        :class="{ active: i === indiceAtual }"
        @click="selecionar(i)"
      >
        <span class="partitura-opcao-nome">{{ p.descricao || `Partitura ${i + 1}` }}</span>
        <span class="partitura-opcao-url">{{ p.url }}</span>
      </button>
    </div>

    <iframe
      v-if="embedUrl"
      ref="iframeRef"
      :src="embedUrl"
      class="partitura-frame"
      :style="{ height: altura }"
      frameborder="0"
      allowfullscreen
      loading="lazy"
      :title="selecionada?.descricao || 'Partitura'"
    />

    <div v-else class="partitura-fallback">
      <Icon name="mdi:file-alert-outline" class="fallback-icone" />
      <p>Não foi possível exibir esta partitura aqui.</p>
      <a
        v-if="selecionada"
        :href="selecionada.url"
        target="_blank"
        rel="noopener"
        class="btn btn-primary btn-sm"
      >
        <Icon name="mdi:open-in-new" /> Abrir partitura
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { urlEmbed } from '~/utils/media'
import type { LinkImpressao } from '~/types/lista'

const props = withDefaults(defineProps<{
  partituras: LinkImpressao[]
  modelValue?: number | null
  altura?: string
}>(), {
  modelValue: null,
  altura: 'min(80vh, 900px)',
})

const emit = defineEmits<{ 'update:modelValue': [v: number] }>()

const iframeRef = ref<HTMLIFrameElement | null>(null)
const seletorAberto = ref(false)

const indiceAtual = computed(() => {
  const lista = props.partituras || []
  if (!lista.length) return 0
  const idx = lista.findIndex((p) => p.id === props.modelValue)
  return idx >= 0 ? idx : 0
})

const selecionada = computed<LinkImpressao | undefined>(() => props.partituras?.[indiceAtual.value])
const embedUrl = computed(() => (selecionada.value ? urlEmbed(selecionada.value.url) : null))

function selecionar(i: number) {
  const p = props.partituras[i]
  if (!p) return
  seletorAberto.value = false
  emit('update:modelValue', p.id)
}

function abrirNovaAba() {
  if (selecionada.value) window.open(selecionada.value.url, '_blank', 'noopener')
}

function imprimir() {
  const frame = iframeRef.value
  if (frame) {
    try {
      frame.contentWindow?.focus()
      frame.contentWindow?.print()
      return
    } catch {
      // iframe cross-origin (Drive etc.) — cai para abrir em nova aba
    }
  }
  abrirNovaAba()
}
</script>

<style scoped>
.partitura-embed {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--bg-primary);
  padding: 0.6rem;
}

.partitura-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.partitura-info { display: flex; align-items: center; gap: 0.4rem; min-width: 0; }
.partitura-info-icon { color: var(--color-primary); flex-shrink: 0; }
.partitura-nome {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.partitura-trocar {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  border: none;
  border-radius: 999px;
  padding: 0.2rem 0.6rem;
  font-size: 0.75rem;
  cursor: pointer;
}
.partitura-trocar:hover { background: var(--color-primary); color: #fff; }
.partitura-trocar-count { opacity: 0.8; font-variant-numeric: tabular-nums; }

.partitura-acoes { display: flex; align-items: center; gap: 0.25rem; flex-shrink: 0; }
.partitura-btn {
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 999px;
  color: var(--text-secondary);
  cursor: pointer;
  text-decoration: none;
  font-size: 1.1rem;
}
.partitura-btn:hover { background: var(--color-primary-soft); color: var(--color-primary); text-decoration: none; }

.partitura-seletor {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  max-height: 220px;
  overflow-y: auto;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 0.35rem;
  background: var(--bg-secondary);
}
.partitura-opcao {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  text-align: left;
  background: var(--bg-primary);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  padding: 0.4rem 0.55rem;
  cursor: pointer;
}
.partitura-opcao:hover { border-color: var(--border-color); }
.partitura-opcao.active { border-color: var(--color-primary); background: var(--color-primary-soft); }
.partitura-opcao-nome { font-size: 0.82rem; font-weight: 600; color: var(--text-primary); }
.partitura-opcao-url { font-size: 0.7rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.partitura-frame {
  width: 100%;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: #fff;
}

.partitura-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2rem 1rem;
  color: var(--text-muted);
  text-align: center;
}
.fallback-icone { font-size: 2rem; }

@media print {
  .partitura-toolbar, .partitura-seletor { display: none !important; }
}
</style>
