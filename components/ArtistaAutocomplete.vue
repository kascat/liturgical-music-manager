<template>
  <div class="artista-autocomplete">
    <input
      v-model="texto"
      type="text"
      class="form-input"
      :placeholder="placeholder"
      autocomplete="off"
      role="combobox"
      :aria-expanded="aberto"
      aria-autocomplete="list"
      @focus="abrir"
      @input="onInput"
      @keydown.down.prevent="mover(1)"
      @keydown.up.prevent="mover(-1)"
      @keydown.enter.prevent="confirmar"
      @keydown.esc="fechar"
      @blur="fecharComDelay"
    />
    <ul v-if="aberto && (opcoes.length || carregando)" class="artista-opcoes" role="listbox">
      <li v-if="carregando && !opcoes.length" class="artista-opcao-vazia">Carregando...</li>
      <li v-else-if="!opcoes.length" class="artista-opcao-vazia">Nenhum artista encontrado.</li>
      <li
        v-for="(op, i) in opcoes"
        :key="op"
        class="artista-opcao"
        :class="{ active: i === indiceAtivo }"
        role="option"
        :aria-selected="i === indiceAtivo"
        @mousedown.prevent="selecionar(op)"
        @mouseenter="indiceAtivo = i"
      >{{ op }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: string
  placeholder?: string
  fetchUrl?: string
  debounceMs?: number
}>(), {
  placeholder: 'Nome do artista...',
  fetchUrl: '/api/cantos/artistas',
  debounceMs: 300,
})

const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const texto = ref(props.modelValue)
const aberto = ref(false)
const opcoes = ref<string[]>([])
const carregando = ref(false)
const indiceAtivo = ref(-1)

let timer: ReturnType<typeof setTimeout> | null = null
let requisicao = 0

watch(() => props.modelValue, (v) => {
  if (v !== texto.value) texto.value = v
})

async function buscar(q: string) {
  const atual = ++requisicao
  carregando.value = true
  try {
    const res = await $fetch<string[]>(props.fetchUrl, { query: { q, limit: 20 } })
    if (atual === requisicao) opcoes.value = res
  } catch {
    if (atual === requisicao) opcoes.value = []
  } finally {
    if (atual === requisicao) carregando.value = false
  }
}

function abrir() {
  aberto.value = true
  if (!opcoes.value.length && !carregando.value) {
    buscar(texto.value.trim())
  }
}

function onInput() {
  emit('update:modelValue', texto.value)
  aberto.value = true
  indiceAtivo.value = -1
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => buscar(texto.value.trim()), props.debounceMs)
}

function selecionar(op: string) {
  texto.value = op
  emit('update:modelValue', op)
  aberto.value = false
  indiceAtivo.value = -1
}

function confirmar() {
  if (indiceAtivo.value >= 0 && opcoes.value[indiceAtivo.value]) {
    selecionar(opcoes.value[indiceAtivo.value])
  } else {
    fechar()
  }
}

function mover(dir: number) {
  if (!aberto.value) {
    abrir()
    return
  }
  const total = opcoes.value.length
  if (!total) return
  indiceAtivo.value = (indiceAtivo.value + dir + total) % total
}

function fechar() {
  aberto.value = false
  indiceAtivo.value = -1
}

function fecharComDelay() {
  setTimeout(fechar, 120)
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<style scoped>
.artista-autocomplete { position: relative; flex: 1; min-width: 0; }
.artista-opcoes {
  position: absolute;
  z-index: 20;
  top: calc(100% + 0.2rem);
  left: 0;
  right: 0;
  max-height: 220px;
  overflow-y: auto;
  margin: 0;
  padding: 0.2rem 0;
  list-style: none;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-md);
}
.artista-opcao {
  padding: 0.45rem 0.65rem;
  font-size: 0.82rem;
  color: var(--text-primary);
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.artista-opcao:hover,
.artista-opcao.active { background: var(--bg-hover); }
.artista-opcao-vazia {
  padding: 0.45rem 0.65rem;
  font-size: 0.78rem;
  color: var(--text-muted);
  font-style: italic;
}
</style>
