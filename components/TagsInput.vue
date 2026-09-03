<template>
  <div class="tags-input-wrap">
    <div class="tags-list">
      <span v-for="(tag, i) in modelValue" :key="tag" class="tag-item">
        {{ tag }}
        <button type="button" class="tag-remove" @click="remover(i)"><Icon name="mdi:close" /></button>
      </span>
    </div>
    <div class="input-row">
      <input
        v-model="digitando"
        type="text"
        class="form-input"
        :placeholder="placeholder"
        @input="buscarSugestoes"
        @keydown.enter.prevent="adicionar"
        @keydown.comma.prevent="adicionar"
        @blur="fecharSugestoes"
      />
      <button type="button" class="btn btn-secondary btn-sm" @click="adicionar">+</button>
    </div>
    <!-- Autocomplete -->
    <div v-if="sugestoes.length" class="sugestoes">
      <button
        v-for="s in sugestoes"
        :key="s"
        type="button"
        class="sugestao-item"
        @mousedown.prevent="selecionarSugestao(s)"
      >
        {{ s }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: string[]
  placeholder?: string
  suggestions?: string[]
  fetchUrl?: string // URL para buscar sugestões dinamicamente
}>(), {
  placeholder: 'Adicionar...',
  suggestions: () => [],
})

const emit = defineEmits<{ 'update:modelValue': [v: string[]] }>()

const digitando = ref('')
const sugestoes = ref<string[]>([])
let blurTimeout: ReturnType<typeof setTimeout>

function adicionar() {
  const val = digitando.value.trim()
  if (!val || props.modelValue.includes(val)) {
    digitando.value = ''
    return
  }
  emit('update:modelValue', [...props.modelValue, val])
  digitando.value = ''
  sugestoes.value = []
}

function remover(i: number) {
  const novo = [...props.modelValue]
  novo.splice(i, 1)
  emit('update:modelValue', novo)
}

function selecionarSugestao(s: string) {
  if (!props.modelValue.includes(s)) {
    emit('update:modelValue', [...props.modelValue, s])
  }
  digitando.value = ''
  sugestoes.value = []
}

function fecharSugestoes() {
  blurTimeout = setTimeout(() => { sugestoes.value = [] }, 150)
}

async function buscarSugestoes() {
  const q = digitando.value.trim()
  if (!q) { sugestoes.value = []; return }

  if (props.fetchUrl) {
    try {
      const res = await $fetch<string[]>(props.fetchUrl, { query: { q } })
      sugestoes.value = res.filter((s) => !props.modelValue.includes(s))
    } catch { sugestoes.value = [] }
  } else {
    sugestoes.value = props.suggestions
      .filter((s) => s.toLowerCase().includes(q.toLowerCase()) && !props.modelValue.includes(s))
      .slice(0, 10)
  }
}
</script>

<style scoped>
.tags-input-wrap { position: relative; }

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.5rem;
  min-height: 1rem;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 500;
}

.tag-remove {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-primary);
  padding: 0;
  font-size: 0.65rem;
  line-height: 1;
  opacity: 0.6;
}
.tag-remove:hover { opacity: 1; }

.input-row {
  display: flex;
  gap: 0.4rem;
}
.input-row .form-input { flex: 1; }

.sugestoes {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-md);
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
}

.sugestao-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 0.5rem 0.875rem;
  background: none;
  border: none;
  font-size: 0.875rem;
  color: var(--text-primary);
  cursor: pointer;
  border-bottom: 1px solid var(--border-color);
}
.sugestao-item:last-child { border-bottom: none; }
.sugestao-item:hover { background: var(--bg-hover); }
</style>
