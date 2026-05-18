<template>
  <div class="modal-overlay" @click.self="$emit('cancel')">
    <div class="modal-box" role="dialog" aria-modal="true" :aria-label="title">
      <h3 v-if="title">{{ title }}</h3>
      <p v-if="message" class="modal-message" v-html="message" />
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" @click="$emit('cancel')">
          {{ cancelText }}
        </button>
        <button class="btn btn-danger" type="button" @click="$emit('confirm')">
          {{ confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title?: string; message?: string; confirmText?: string; cancelText?: string }>()
defineEmits<{ (e: 'confirm'): void; (e: 'cancel'): void }>()
</script>

<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 500; display: flex; align-items: center; justify-content: center; }
.modal-box { background: var(--bg-primary); border-radius: var(--radius-lg); padding: 1.5rem; max-width: 420px; width: 92%; box-shadow: var(--shadow-lg); border: 1px solid var(--border-color); }
.modal-box h3 { margin: 0 0 0.5rem; font-family: var(--font-display); }
.modal-message { font-size: 0.9rem; color: var(--text-secondary); margin: 0 0 1rem; }
.modal-actions { display: flex; gap: 0.5rem; justify-content: flex-end; }
</style>
