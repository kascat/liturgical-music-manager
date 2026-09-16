<template>
  <div class="lista-modo-tabs no-print" role="tablist" aria-label="Modo de visualização">
    <button
      v-for="aba in abas"
      :key="aba.valor"
      type="button"
      role="tab"
      class="modo-tab"
      :class="{ active: modelValue === aba.valor }"
      :aria-selected="modelValue === aba.valor"
      :disabled="aba.valor === 'partitura' && !temPartitura"
      :title="aba.valor === 'partitura' && !temPartitura
        ? 'Nenhum canto da lista tem partitura para exibir'
        : aba.titulo"
      @click="$emit('update:modelValue', aba.valor)"
    >
      <Icon :name="aba.icone" />
      <span>{{ aba.titulo }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { ModoVisualizacao } from '~/types/lista'

withDefaults(defineProps<{
  modelValue: ModoVisualizacao
  temPartitura?: boolean
}>(), {
  temPartitura: true,
})

defineEmits<{ 'update:modelValue': [v: ModoVisualizacao] }>()

const abas: { valor: ModoVisualizacao; titulo: string; icone: string }[] = [
  { valor: 'letra', titulo: 'Letra', icone: 'mdi:format-letter-case' },
  { valor: 'cifra', titulo: 'Cifra', icone: 'mdi:guitar-electric' },
  { valor: 'partitura', titulo: 'Partitura', icone: 'mdi:file-music-outline' },
]
</script>

<style scoped>
.lista-modo-tabs {
  display: inline-flex;
  gap: 0.35rem;
  margin: 0.25rem 0 0.75rem;
  border-bottom: 1px solid var(--border-color);
}
.modo-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: none;
  border: none;
  padding: 0.5rem 0.85rem;
  cursor: pointer;
  color: var(--text-secondary);
  position: relative;
  font-size: 0.875rem;
}
.modo-tab.active { color: var(--text-primary); font-weight: 600; }
.modo-tab.active::after {
  content: '';
  position: absolute;
  left: 0.5rem;
  right: 0.5rem;
  bottom: -1px;
  height: 2px;
  background: var(--color-primary);
  border-radius: 2px;
}
.modo-tab:disabled { opacity: 0.4; cursor: not-allowed; }
.modo-tab:not(:disabled):hover { color: var(--text-primary); }
</style>
