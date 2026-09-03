<template>
  <div v-if="totalPaginas > 1" class="paginacao">
    <button
      class="pag-btn"
      type="button"
      :disabled="pagina === 1"
      aria-label="Página anterior"
      @click="$emit('update:pagina', pagina - 1)"
    ><Icon name="mdi:chevron-left" /></button>
    <span class="pag-info">{{ pagina }} / {{ totalPaginas }}</span>
    <button
      class="pag-btn"
      type="button"
      :disabled="pagina === totalPaginas"
      aria-label="Próxima página"
      @click="$emit('update:pagina', pagina + 1)"
    ><Icon name="mdi:chevron-right" /></button>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ pagina: number; totalPaginas: number }>(), {
  pagina: 1,
  totalPaginas: 1,
})
defineEmits<{ 'update:pagina': [v: number] }>()
</script>

<style scoped>
.paginacao { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 1rem; border-top: 1px solid var(--border-color); }
.pag-btn { background: none; border: 1px solid var(--border-color); border-radius: var(--radius-sm); width: 2rem; height: 2rem; cursor: pointer; font-size: 1rem; display: flex; align-items: center; justify-content: center; }
.pag-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.pag-btn:not(:disabled):hover { background: var(--bg-hover); }
.pag-info { font-size: 0.875rem; color: var(--text-secondary); }
</style>
