<template>
  <div class="toast" :class="typeClass" role="status" aria-live="polite">
    <slot>{{ message }}</slot>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ message?: string; type?: 'ok' | 'erro' | 'info' | '' }>(), {
  message: '',
  type: '',
})

const typeClass = computed(() => {
  if (props.type === 'erro') return 'erro'
  if (props.type === 'ok') return 'ok'
  return 'info'
})
</script>

<style scoped>
.toast {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  background: #1a1814;
  color: white;
  padding: 0.75rem 1.25rem;
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 500;
  z-index: 400; /* abaixo das modais (overlay = 500), acima do conteúdo */
  box-shadow: var(--shadow-lg);
}
.toast.ok { background: #166534; }
.toast.info { background: #1d4ed8; }
.toast.erro { background: var(--color-danger); }

@media (max-width: 560px) {
  .toast { left: 0.75rem; right: 0.75rem; bottom: 1rem; text-align: center; }
}
</style>
