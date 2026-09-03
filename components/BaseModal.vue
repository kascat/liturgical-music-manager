<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-box" :class="{ large }" role="dialog" aria-modal="true" :aria-label="title">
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
withDefaults(defineProps<{ title?: string; large?: boolean }>(), {
  title: '',
  large: false,
})
defineEmits<{ (e: 'close'): void }>()
</script>
