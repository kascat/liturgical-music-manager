<template>
  <BaseModal :title="title" @close="$emit('cancel')">
    <p v-if="message" class="modal-message" v-html="message" />
    <template #actions>
      <button class="btn btn-secondary" type="button" @click="$emit('cancel')">
        {{ cancelText }}
      </button>
      <button class="btn btn-danger" type="button" @click="$emit('confirm')">
        {{ confirmText }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ title?: string; message?: string; confirmText?: string; cancelText?: string }>(), {
  title: '',
  message: '',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
})
defineEmits<{ (e: 'confirm'): void; (e: 'cancel'): void }>()
</script>

<style scoped>
.modal-message { font-size: 0.9rem; color: var(--text-secondary); margin: 0; }
</style>
