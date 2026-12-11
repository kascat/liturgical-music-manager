<template>
  <textarea
    ref="el"
    :value="modelValue ?? ''"
    :placeholder="placeholder"
    :rows="rows"
    class="form-textarea auto-grow"
    :style="{ minHeight }"
    @input="onInput"
  />
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue?: string | null
  placeholder?: string
  rows?: number
  minHeight?: string
}>(), {
  modelValue: '',
  placeholder: '',
  rows: 2,
  minHeight: '3.5rem',
})

const emit = defineEmits<{ 'update:modelValue': [v: string] }>()
const el = ref<HTMLTextAreaElement | null>(null)

function resize() {
  const t = el.value
  if (!t) return
  t.style.height = 'auto'
  t.style.height = `${t.scrollHeight}px`
}

function onInput(e: Event) {
  const target = e.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
  resize()
}

watch(() => props.modelValue, () => nextTick(resize))
onMounted(() => nextTick(resize))
</script>

<style scoped>
.auto-grow {
  resize: none;
  overflow-y: hidden;
  line-height: 1.45;
}
</style>
