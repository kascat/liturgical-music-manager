<template>
  <div class="canto-impressao">
    <!-- Cabeçalho do canto -->
    <div class="canto-imp-header">
      <div class="canto-imp-top">
        <h2 class="canto-imp-titulo">{{ canto.nome }}</h2>
        <div class="canto-imp-actions no-print">
          <NuxtLink
            :to="`/canto/${canto.id}`"
            target="_blank"
            rel="noopener"
            class="btn btn-ghost btn-ghost-primary icon-btn icon-btn-sm"
            title="Abrir canto"
            aria-label="Abrir canto"
          ><Icon name="mdi:open-in-new" /></NuxtLink>
        </div>
      </div>

      <div class="canto-imp-meta">
        <span v-if="opcoes.momento && momentos.length">{{ momentos.join(' · ') }}</span>
        <span v-if="opcoes.ritmo && canto.ritmo"><Icon name="mdi:music-clef-treble" /> {{ canto.ritmo }}</span>
        <span v-if="opcoes.artista && artistas.length">{{ artistas.join(', ') }}</span>
        <span v-if="opcoes.fonteBiblica && canto.fonteBiblica"><Icon name="mdi:book-open-variant" /> {{ canto.fonteBiblica }}</span>
      </div>
      <div v-if="opcoes.links && canto.links?.length" class="canto-imp-links">
        <a v-for="link in canto.links" :key="link.id" :href="link.url" target="_blank" class="canto-imp-link">
          <Icon :name="linkTipoIcon(link.tipo)" /> {{ link.descricao || link.tipo }}: {{ link.url }}
        </a>
      </div>
    </div>

    <!-- Barra de edição da cifra (negrito + transposição) -->
    <div v-if="modoEdicao" class="cifra-edit-bar no-print">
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

    <!-- Editor de cifra/letra: sempre renderiza; oculta acordes via CSS quando opcoes.cifra=false -->
    <div
      v-if="canto.cifra"
      ref="editorEl"
      class="cifra-editor"
      :class="{ 'hide-chords': !opcoes.cifra }"
      :contenteditable="modoEdicao ? 'true' : 'false'"
      @mouseup="$emit('selecao')"
      @input="$emit('editor-input', $event)"
      :data-canto-id="canto.id"
    />
    <div v-else class="sem-cifra-imp">Cifra não cadastrada.</div>
  </div>
</template>

<script setup lang="ts">
import { linkTipoIcon } from '~/constants/links'
import { parseJsonArray } from '~/utils/json'
import type { CantoImpressao, OpcoesImpressao } from '~/types/lista'

const props = defineProps<{
  canto: CantoImpressao
  opcoes: OpcoesImpressao
  modoEdicao: boolean
  transpose: number
  preferFlats: boolean
}>()

defineEmits<{
  'update:transpose': [v: number]
  'update:preferFlats': [v: boolean]
  'reset': []
  'negrito': []
  'selecao': []
  'editor-input': [ev: Event]
}>()

const editorEl = ref<HTMLElement | null>(null)
const artistas = computed(() => parseJsonArray<string>(props.canto.artistas))
const momentos = computed(() => parseJsonArray<string>(props.canto.momentos))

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
.canto-imp-titulo { font-family: var(--font-display); font-size: 1.4rem; margin: 0 0 0.1rem; }
.canto-imp-actions { display: flex; align-items: center; gap: 0.5rem; }
.canto-imp-meta { display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.2rem; align-items: center; }
.canto-imp-meta > span { display: inline-flex; align-items: center; gap: 0.3rem; }
.canto-imp-links { display: flex; gap: 0.75rem; flex-wrap: wrap; font-size: 0.78rem; margin-top: 0.1rem; }
.canto-imp-link { color: var(--color-primary); text-decoration: none; display: inline-flex; align-items: center; gap: 0.3rem; }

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
