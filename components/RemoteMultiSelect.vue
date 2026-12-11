<template>
  <div ref="rootRef" class="remote-multi">
    <div v-if="selecionados.length" class="remote-multi-chips">
      <span v-for="opt in selecionados" :key="opt.id" class="remote-multi-chip">
        <span class="chip-nome">{{ opt.nome }}</span>
        <button type="button" class="chip-remover" :title="`Remover ${opt.nome}`" @click="remover(opt.id)">
          <Icon name="mdi:close" />
        </button>
      </span>
      <button v-if="selecionados.length > 1" type="button" class="chips-limpar" @click="limparTodos">limpar</button>
    </div>

    <input
      ref="inputRef"
      v-model="busca"
      type="search"
      class="form-input"
      :placeholder="placeholder"
      @input="onBusca"
      @keydown.enter.prevent
      @focus="onFocus"
    />

    <Teleport to="body">
      <div
        v-if="aberto && busca.trim()"
        ref="dropdownRef"
        class="remote-multi-flutuante"
        :style="estilo"
      >
        <button
          v-for="opt in resultados"
          :key="opt.id"
          type="button"
          class="remote-multi-item"
          @mousedown.prevent
          @click="selecionar(opt)"
        >
          {{ opt.nome }}
        </button>
        <div v-if="!resultados.length" class="remote-multi-vazio">Nenhum dia encontrado.</div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
export interface RemoteOption { id: number; nome: string }

const props = withDefaults(defineProps<{
  modelValue: number[]
  placeholder?: string
  fetchUrl?: string
  debounceMs?: number
}>(), {
  placeholder: 'Digite para buscar e adicionar...',
  fetchUrl: '/api/dias/select',
  debounceMs: 250,
})

const emit = defineEmits<{ 'update:modelValue': [v: number[]] }>()

const busca = ref('')
const resultados = ref<RemoteOption[]>([])
const selecionados = ref<RemoteOption[]>([])
const aberto = ref(false)
const estilo = ref<Record<string, string>>({})
const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const dropdownRef = ref<HTMLElement | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null

function idsAtuais() {
  return Array.isArray(props.modelValue) ? props.modelValue : []
}

function atualizarPosicao() {
  const el = inputRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const espacoAbaixo = window.innerHeight - r.bottom - 8
  const espacoAcima = r.top - 8
  const abrirAbaixo = espacoAbaixo >= 200 || espacoAbaixo >= espacoAcima
  const estiloNovo: Record<string, string> = {
    left: `${r.left}px`,
    width: `${r.width}px`,
  }
  if (abrirAbaixo) {
    estiloNovo.top = `${r.bottom + 4}px`
    estiloNovo.maxHeight = `${Math.max(120, Math.min(280, espacoAbaixo))}px`
  } else {
    estiloNovo.bottom = `${window.innerHeight - r.top + 4}px`
    estiloNovo.maxHeight = `${Math.max(120, Math.min(280, espacoAcima))}px`
  }
  estilo.value = estiloNovo
}

async function buscarOpcoes(termo: string) {
  const ids = idsAtuais()
  const params = new URLSearchParams()
  if (termo) params.set('busca', termo)
  if (ids.length) params.set('ids', ids.join(','))
  params.set('limit', '50')

  const res = await $fetch<RemoteOption[]>(`${props.fetchUrl}?${params.toString()}`)
  // Resolve nomes dos já selecionados (a API devolve os ids primeiro).
  if (ids.length) {
    const porId = new Map(res.map((o) => [o.id, o]))
    selecionados.value = ids
      .map((id) => porId.get(id))
      .filter((o): o is RemoteOption => Boolean(o))
    const faltantes = selecionados.value.length !== ids.length
    if (faltantes) {
      // Fallback: mantém apenas quem já conhecíamos e busca os nomes restantes.
      const conhecidos = new Map(selecionados.value.map((o) => [o.id, o]))
      selecionados.value = ids
        .map((id) => conhecidos.get(id) || porId.get(id))
        .filter((o): o is RemoteOption => Boolean(o))
    }
  }
  resultados.value = res.filter((o) => !ids.includes(o.id))
}

async function garantirNomesSelecionados() {
  const ids = idsAtuais()
  const conhecidos = new Set(selecionados.value.map((o) => o.id))
  if (!ids.some((id) => !conhecidos.has(id))) return
  try {
    await buscarOpcoes('')
    aberto.value = false
  } catch {}
}

function onBusca() {
  if (timer) clearTimeout(timer)
  const termo = busca.value.trim()
  if (!termo) {
    resultados.value = []
    aberto.value = false
    return
  }
  timer = setTimeout(async () => {
    try {
      await buscarOpcoes(termo)
      aberto.value = true
      await nextTick()
      atualizarPosicao()
    } catch {
      resultados.value = []
      aberto.value = false
    }
  }, props.debounceMs)
}

function onFocus() {
  if (resultados.value.length && busca.value.trim()) {
    aberto.value = true
    nextTick(atualizarPosicao)
  }
}

function selecionar(opt: RemoteOption) {
  const ids = idsAtuais()
  if (!ids.includes(opt.id)) {
    emit('update:modelValue', [...ids, opt.id])
    selecionados.value = [...selecionados.value, opt]
  }
  busca.value = ''
  resultados.value = []
  aberto.value = false
}

function remover(id: number) {
  emit('update:modelValue', idsAtuais().filter((x) => x !== id))
  selecionados.value = selecionados.value.filter((o) => o.id !== id)
}

function limparTodos() {
  emit('update:modelValue', [])
  selecionados.value = []
  busca.value = ''
  resultados.value = []
  aberto.value = false
}

function onDocumentClick(e: MouseEvent) {
  const target = e.target as Node | null
  if (!target) return
  if (rootRef.value?.contains(target)) return
  if (dropdownRef.value?.contains(target)) return
  aberto.value = false
}

function onReposicionar() {
  if (aberto.value) atualizarPosicao()
}

onMounted(() => {
  garantirNomesSelecionados()
  document.addEventListener('mousedown', onDocumentClick)
  window.addEventListener('resize', onReposicionar)
  window.addEventListener('scroll', onReposicionar, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentClick)
  window.removeEventListener('resize', onReposicionar)
  window.removeEventListener('scroll', onReposicionar, true)
})

watch(() => props.modelValue, (ids) => {
  // Remove chips que sumiram e resolve nomes de ids novos vindos de fora.
  selecionados.value = selecionados.value.filter((o) => ids.includes(o.id))
  garantirNomesSelecionados()
}, { deep: true })
</script>

<style scoped>
.remote-multi { position: relative; }
.remote-multi-chips { display: flex; flex-wrap: wrap; gap: 0.3rem; margin-bottom: 0.35rem; }
.remote-multi-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  max-width: 100%;
  padding: 0.15rem 0.25rem 0.15rem 0.5rem;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  border-radius: 999px;
  font-size: 0.72rem;
}
.chip-nome { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.chip-remover { background: none; border: none; color: inherit; cursor: pointer; display: inline-flex; align-items: center; padding: 0; font-size: 0.8rem; }
.chips-limpar { background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 0.72rem; text-decoration: underline; }
.remote-multi-flutuante {
  position: fixed;
  z-index: 1200;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-lg);
  max-height: 280px;
  overflow-y: auto;
}
.remote-multi-item {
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
.remote-multi-item:last-child { border-bottom: none; }
.remote-multi-item:hover { background: var(--bg-hover); }
.remote-multi-vazio { padding: 0.6rem; font-size: 0.8rem; color: var(--text-muted); }
</style>
