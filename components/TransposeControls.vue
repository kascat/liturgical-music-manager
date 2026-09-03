<template>
  <div class="transpose-controls">
    <button
      v-if="showReset"
      class="tp-reset"
      :class="{ hidden: modelValue === 0 }"
      type="button"
      title="Voltar ao tom original"
      aria-hidden="modelValue === 0"
      @click="reset"
    ><Icon name="mdi:refresh" /></button>
    <button class="tp-btn" type="button" title="Descer 1 semitom" @click="dec">−</button>
    <span class="tp-value" :class="{ neutro: modelValue === 0 }">{{ modelValue > 0 ? `+${modelValue}` : modelValue }}</span>
    <button class="tp-btn" type="button" title="Subir 1 semitom" @click="inc">+</button>
    <div v-if="showAccidentalToggle" class="acc-toggle" role="group" aria-label="Preferência de acidente">
      <button
        class="acc-btn"
        type="button"
        :class="{ active: !preferFlats && modelValue !== 0 }"
        :disabled="modelValue === 0"
        aria-disabled="modelValue === 0"
        @click="setFlats(false)"
        title="Exibir sustenidos (#)"
      >#</button>
      <button
        class="acc-btn"
        type="button"
        :class="{ active: preferFlats && modelValue !== 0 }"
        :disabled="modelValue === 0"
        aria-disabled="modelValue === 0"
        @click="setFlats(true)"
        title="Exibir bemóis (b)"
      >b</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: number
  preferFlats?: boolean
  min?: number
  max?: number
  showReset?: boolean
  showAccidentalToggle?: boolean
}>(), {
  preferFlats: false,
  min: -6,
  max: 6,
  showReset: true,
  showAccidentalToggle: true,
})

const emit = defineEmits<{ 'update:modelValue': [v: number]; 'update:preferFlats': [v: boolean] }>()

function inc() { emit('update:modelValue', Math.min(props.max, props.modelValue + 1)) }
function dec() { emit('update:modelValue', Math.max(props.min, props.modelValue - 1)) }
function reset() { emit('update:modelValue', 0) }
function setFlats(v: boolean) { emit('update:preferFlats', v) }
</script>

<style scoped>
.tp-reset.hidden { visibility: hidden; pointer-events: none; }
</style>
