<template>
  <textarea
    ref="el"
    :value="modelValue"
    class="form-textarea auto-textarea"
    :rows="rows"
    :placeholder="placeholder"
    :disabled="disabled"
    @input="onInput"
  />
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue?: string
  rows?: number
  placeholder?: string
  disabled?: boolean
}>(), {
  modelValue: '',
  rows: 3,
  placeholder: '',
  disabled: false,
})
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()

const el = ref<HTMLTextAreaElement | null>(null)

function resize() {
  const t = el.value
  if (!t) return
  const cs = getComputedStyle(t)
  const fontSize = parseFloat(cs.fontSize) || 13
  const lineHeight = parseFloat(cs.lineHeight) || fontSize * 1.4
  const padding = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)
  const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0)
  const minHeight = lineHeight * props.rows + padding + border
  t.style.height = 'auto'
  t.style.height = `${Math.max(t.scrollHeight, minHeight)}px`
}

function onInput(e: Event) {
  const t = e.target as HTMLTextAreaElement
  emit('update:modelValue', t.value)
  resize()
}

watch(() => props.modelValue, () => nextTick(resize))
onMounted(() => nextTick(resize))
</script>

<style scoped>
.auto-textarea { min-height: 0; overflow: hidden; }
</style>
