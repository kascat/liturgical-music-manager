<template>
  <div class="remote-select">
    <input
      v-model="busca"
      type="search"
      class="form-input"
      :placeholder="placeholder"
      @input="onBusca"
      @keydown.enter.prevent
    />
    <div v-if="resultados.length" class="remote-select-list">
      <button
        v-for="opt in resultados"
        :key="opt.id"
        type="button"
        class="remote-select-item"
        :class="{ active: modelValue === opt.id }"
        @click="selecionar(opt)"
      >{{ opt.nome }}</button>
    </div>
    <div v-if="modelValue && selecionadoNome" class="remote-select-selected">
      Selecionado: <strong>{{ selecionadoNome }}</strong>
      <button v-if="limparLabel" class="link-clear" type="button" @click="limpar">limpar</button>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface RemoteOption { id: number; nome: string }

const props = withDefaults(defineProps<{
  modelValue: number | null
  placeholder?: string
  fetchUrl: string
  debounceMs?: number
  limparLabel?: boolean
  selecionadoNome?: string
}>(), {
  placeholder: 'Buscar por nome...',
  debounceMs: 250,
  limparLabel: true,
})

const emit = defineEmits<{ 'update:modelValue': [v: number | null]; 'selecionar': [opt: RemoteOption]; 'limpar': [] }>()

const busca = ref('')
const resultados = ref<RemoteOption[]>([])
let timer: ReturnType<typeof setTimeout> | null = null

async function onBusca() {
  if (timer) clearTimeout(timer)
  const q = busca.value.trim()
  if (!q) { resultados.value = []; return }
  timer = setTimeout(async () => {
    try {
      resultados.value = await $fetch<RemoteOption[]>(props.fetchUrl, { query: { busca: q, limit: 50 } })
    } catch {
      resultados.value = []
    }
  }, props.debounceMs)
}

function selecionar(opt: RemoteOption) {
  emit('update:modelValue', opt.id)
  emit('selecionar', opt)
  busca.value = ''
  resultados.value = []
}

function limpar() {
  emit('update:modelValue', null)
  emit('limpar')
  busca.value = ''
  resultados.value = []
}
</script>

<style scoped>
.remote-select { position: relative; }
.remote-select-list {
  position: absolute;
  top: calc(100% + 0.25rem);
  left: 0;
  right: 0;
  z-index: 1200;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  max-height: 240px;
  overflow-y: auto;
  background: var(--bg-primary);
  box-shadow: var(--shadow-lg);
}
.remote-select-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 0.5rem 0.6rem;
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  font-size: 0.85rem;
  color: var(--text-primary);
}
.remote-select-item:last-child { border-bottom: none; }
.remote-select-item:hover, .remote-select-item.active { background: var(--bg-hover); }
.remote-select-selected {
  margin-top: 0.25rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.link-clear { background: none; border: none; color: var(--color-primary); cursor: pointer; font-size: 0.8rem; padding: 0; }
</style>
