<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-box" :class="{ large, xlarge }" role="dialog" aria-modal="true" :aria-label="title">
      <button
        v-if="closable"
        type="button"
        class="modal-close"
        aria-label="Fechar"
        title="Fechar"
        @click="$emit('close')"
      >
        <Icon name="mdi:close" />
      </button>
      <h3 v-if="title">{{ title }}</h3>
      <div class="modal-body">
        <slot />
      </div>
      <div v-if="$slots.actions" class="modal-actions">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  large?: boolean
  xlarge?: boolean
  closable?: boolean
}>(), {
  title: '',
  large: false,
  xlarge: false,
  closable: false,
})
defineEmits<{ (e: 'close'): void }>()
</script>

<style scoped>
.modal-box { position: relative; }
.modal-box h3 { padding-right: 1.75rem; }
.modal-close {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 999px;
  padding: 0.25rem;
  font-size: 1.25rem;
  color: var(--text-muted);
  cursor: pointer;
}
.modal-close:hover { background: var(--bg-hover); color: var(--text-primary); }
</style>
