<template>
  <div class="canto-impressao" :class="{ 'tem-partitura': partituras.length > 0 }">
    <!-- Cabeçalho do canto -->
    <div class="canto-imp-header">
      <div class="canto-imp-top">
        <h2 class="canto-imp-titulo">{{ canto.nome }}</h2>
        <div class="canto-imp-actions no-print">
          <button
            v-if="temMidia"
            type="button"
            class="btn btn-ghost btn-ghost-info btn-sm"
            title="Ouvir áudios e vídeos"
            aria-label="Ouvir áudios e vídeos"
            @click="$emit('abrir-midia')"
          ><Icon name="mdi:play-box-multiple-outline" /> Ouvir</button>
          <NuxtLink
            :to="`/canto/${canto.id}`"
            target="_blank"
            rel="noopener"
            class="btn btn-ghost btn-ghost-primary icon-btn icon-btn-sm"
            title="Abrir canto"
            aria-label="Abrir canto"
          ><Icon name="mdi:eye-outline" /></NuxtLink>
        </div>
      </div>

      <div class="canto-imp-meta">
        <span v-if="opcoes.momento && momentos.length">{{ momentos.join(' · ') }}</span>
        <span v-if="opcoes.ritmo && canto.ritmo"><Icon name="mdi:music-clef-treble" /> {{ canto.ritmo }}</span>
        <span v-if="opcoes.artista && artistas.length">{{ artistas.join(', ') }}</span>
        <span v-if="opcoes.fonteBiblica && canto.fonteBiblica"><Icon name="mdi:book-open-variant" /> {{ canto.fonteBiblica }}</span>
      </div>
    </div>

    <!-- Barra de edição da cifra (negrito + transposição) -->
    <div v-if="modoEdicao && modoVisualizacao !== 'partitura'" class="cifra-edit-bar no-print">
      <div class="edit-left">
        <button class="toolbar-btn" title="Negrito na seleção" @click="$emit('negrito')">
          <strong>N</strong>
        </button>
        <span class="toolbar-hint">Selecione texto e clique N para negrito · Delete/Backspace para apagar</span>
      </div>
      <div v-if="opcoes.cifra" class="edit-right">
        <button
          class="tp-btn"
          type="button"
          title="Restaurar cifra e tom"
          aria-label="Restaurar cifra e tom"
          @click="$emit('reset')"
        >
          <Icon name="mdi:refresh" />
        </button>
        <TransposeControls
          :model-value="transpose"
          :prefer-flats="preferFlats"
          :show-reset="false"
          @update:model-value="$emit('update:transpose', $event)"
          @update:prefer-flats="$emit('update:preferFlats', $event)"
        />
      </div>
    </div>

    <!-- Modos Letra/Cifra: editor de cifra/letra (acordes ocultos no modo Letra) -->
    <template v-if="modoVisualizacao !== 'partitura'">
      <div
        v-if="canto.cifra"
        ref="editorEl"
        class="cifra-editor"
        :class="{ 'hide-chords': modoVisualizacao === 'letra' }"
        :contenteditable="modoEdicao ? 'true' : 'false'"
        @mouseup="$emit('selecao')"
        @input="$emit('editor-input', $event)"
        @keydown.ctrl.b.prevent="$emit('negrito')"
        @keydown.meta.b.prevent="$emit('negrito')"
        :data-canto-id="canto.id"
      />
      <div v-else class="sem-cifra-imp">Cifra não cadastrada.</div>
    </template>

    <!-- Modo Partitura -->
    <template v-else>
      <PartituraEmbed
        v-if="partituras.length"
        :partituras="partituras"
        :model-value="partituraSelecionada"
        @update:model-value="$emit('update:partitura', $event)"
      />
      <template v-else>
        <div class="partitura-aviso no-print">
          <Icon name="mdi:information-outline" />
          <span>Partitura não cadastrada — exibindo a cifra.</span>
        </div>
        <pre v-if="canto.cifra" class="cifra cifra-fallback" v-html="cifraRenderizada" />
        <div v-else class="sem-cifra-imp">Cifra não cadastrada.</div>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { parseJsonArray } from '~/utils/json'
import { renderCifra } from '~/composables/useCifra'
import PartituraEmbed from '~/components/PartituraEmbed.vue'
import type { CantoImpressao, LinkImpressao, OpcoesImpressao, ModoVisualizacao } from '~/types/lista'

const props = defineProps<{
  canto: CantoImpressao
  opcoes: OpcoesImpressao
  modoEdicao: boolean
  transpose: number
  preferFlats: boolean
  modoVisualizacao: ModoVisualizacao
  partituraSelecionada?: number | null
}>()

defineEmits<{
  'update:transpose': [v: number]
  'update:preferFlats': [v: boolean]
  'update:partitura': [v: number]
  'reset': []
  'negrito': []
  'selecao': []
  'editor-input': [ev: Event]
  'abrir-midia': []
}>()

const editorEl = ref<HTMLElement | null>(null)
const artistas = computed(() => parseJsonArray<string>(props.canto.artistas))
const momentos = computed(() => parseJsonArray<string>(props.canto.momentos))

// Partituras: prioriza as marcadas com "Exibir"; se nenhuma, usa todas
const partituras = computed<LinkImpressao[]>(() => {
  const links = (props.canto.links || []).filter((l) => l.tipo === 'Partitura')
  const marcadas = links.filter((l) => l.exibirPartitura)
  return marcadas.length ? marcadas : links
})

const cifraRenderizada = computed(() => renderCifra(props.canto.cifra || ''))
const temMidia = computed(() =>
  (props.canto.links || []).some((l) => ['Audio', 'Video'].includes(l.tipo))
)

function getEditorEl(): HTMLElement | null {
  return editorEl.value
}

defineExpose({ getEditorEl })
</script>

<style scoped>
.canto-impressao { margin-bottom: 2.5rem; padding-bottom: 2rem; border-bottom: 2px solid var(--border-color); }
.canto-impressao:last-child { border-bottom: none; }
.canto-imp-header { margin-bottom: 0.5rem; }
.canto-imp-top { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
.canto-imp-titulo { flex: 1; min-width: 0; font-family: var(--font-display); font-size: 1.4rem; margin: 0 0 0.1rem; overflow-wrap: anywhere; }
.canto-imp-actions { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
.canto-imp-actions .btn { white-space: nowrap; }
.canto-imp-meta { display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.2rem; align-items: center; }
.canto-imp-meta > span { display: inline-flex; align-items: center; gap: 0.3rem; }

.transpose-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
.cifra-edit-bar { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.5rem; flex-wrap: wrap; }
.edit-left { display: flex; flex-direction: column; align-items: flex-start; gap: 0.25rem; }
.edit-right { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }

.cifra-editor {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.2;
  white-space: pre;
  overflow-x: auto;
  background: var(--bg-secondary);
  padding: 1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  outline: none;
  min-height: 4rem;
}
.cifra-editor.hide-chords :deep(.cifra-acordes) { display: none !important; }
.cifra-editor[contenteditable="true"]:focus { border-color: var(--color-primary); }

.toolbar-btn { background: var(--bg-primary); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 4px; padding: 0.2rem 0.6rem; cursor: pointer; font-size: 0.875rem; display: inline-flex; align-items: center; gap: 0.4rem; }
.toolbar-btn:hover { background: var(--bg-hover); }
.toolbar-hint { font-size: 0.72rem; color: var(--text-muted); }

.sem-cifra-imp { color: var(--text-muted); font-style: italic; font-size: 0.875rem; padding: 0.5rem 0; }

.partitura-aviso {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
}
.cifra-fallback { background: var(--bg-secondary); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); }

/* PRINT */
@media print {
  .cifra-editor { border: none; background: white; padding: 0; white-space: pre-wrap; }
  .cifra-editor.hide-chords :deep(.cifra-acordes) { display: none !important; }
  .canto-impressao { margin-bottom: 0.5rem; padding-bottom: 0; page-break-inside: avoid; border-bottom: 1px solid #ccc; }
}

/* Responsivo: título em uma linha e ações abaixo */
@media (max-width: 560px) {
  .canto-imp-top { flex-direction: column; align-items: stretch; gap: 0.4rem; }
  .canto-imp-titulo { margin-bottom: 0; }
  .canto-imp-actions { justify-content: space-between; }
}
</style>
