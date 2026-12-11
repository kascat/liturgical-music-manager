<template>
  <div class="conteudo-picker">
    <input
      v-model="busca"
      type="search"
      class="form-input"
      :placeholder="placeholder"
    />

    <div class="cp-lista" role="listbox" :aria-label="placeholder">
      <button
        v-for="op in filtradas"
        :key="op.id"
        type="button"
        role="option"
        :aria-selected="modelValue === op.id"
        class="cp-item"
        :class="{ active: modelValue === op.id }"
        @click="selecionar(op)"
      >
        <div class="cp-titulo">{{ op.titulo || op.slot || 'Conteúdo' }}</div>
        <div v-if="op.referencia" class="cp-ref">{{ op.referencia }}</div>
        <div v-if="op.textoPreview" class="cp-preview">{{ op.textoPreview }}</div>
      </button>
      <div v-if="!filtradas.length" class="cp-vazio">Nenhum conteúdo encontrado.</div>
    </div>

    <div v-if="selecionado" class="cp-selecionado">
      <div class="cp-sel-topo">
        <span class="cp-sel-titulo">{{ selecionado.titulo || selecionado.slot }}</span>
        <span v-if="selecionado.ciclo && selecionado.ciclo !== '*'" class="cp-chip">Ano {{ selecionado.ciclo }}</span>
        <span v-if="selecionado.ferial && selecionado.ferial !== '*'" class="cp-chip">{{ selecionado.ferial }}</span>
        <span v-if="selecionado.variante" class="cp-chip">{{ selecionado.variante }}</span>
      </div>
      <div v-if="selecionado.referencia" class="cp-sel-ref">{{ selecionado.referencia }}</div>
      <div v-if="selecionado.textoPreview" class="cp-sel-texto">{{ selecionado.textoPreview }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: number | null
  opcoes: any[]
  placeholder?: string
}>(), {
  placeholder: 'Filtrar conteúdo por título, referência ou texto...',
})

const emit = defineEmits<{ 'update:modelValue': [v: number | null] }>()

const busca = ref('')

function norm(s: unknown): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

const filtradas = computed(() => {
  const q = norm(busca.value).trim()
  const lista = Array.isArray(props.opcoes) ? props.opcoes : []
  if (!q) return lista
  return lista.filter((op) => {
    const alvo = norm([op.titulo, op.slot, op.referencia, op.textoPreview].join(' '))
    return alvo.includes(q)
  })
})

const selecionado = computed(() =>
  (props.opcoes || []).find((op) => op.id === props.modelValue) || null
)

function selecionar(op: any) {
  emit('update:modelValue', op.id)
}
</script>

<style scoped>
.conteudo-picker { display: flex; flex-direction: column; gap: 0.4rem; }
.cp-lista {
  display: flex;
  flex-direction: column;
  max-height: 260px;
  overflow-y: auto;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-primary);
}
.cp-item {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  width: 100%;
  text-align: left;
  padding: 0.45rem 0.6rem;
  border: none;
  border-bottom: 1px solid var(--border-color);
  background: transparent;
  cursor: pointer;
  color: var(--text-primary);
}
.cp-item:last-child { border-bottom: none; }
.cp-item:hover { background: var(--bg-hover); }
.cp-item.active { background: var(--color-primary-soft); }
.cp-titulo { font-size: 0.82rem; font-weight: 600; }
.cp-ref { font-size: 0.72rem; color: var(--color-primary); }
.cp-preview { font-size: 0.72rem; color: var(--text-muted); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cp-vazio { padding: 0.6rem; font-size: 0.78rem; color: var(--text-muted); text-align: center; }
.cp-selecionado {
  border: 1px dashed var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
  padding: 0.5rem 0.6rem;
}
.cp-sel-topo { display: flex; flex-wrap: wrap; align-items: center; gap: 0.3rem; }
.cp-sel-titulo { font-size: 0.8rem; font-weight: 600; }
.cp-chip { font-size: 0.65rem; padding: 0.05rem 0.35rem; border-radius: 999px; background: var(--bg-hover); color: var(--text-secondary); }
.cp-sel-ref { font-size: 0.72rem; color: var(--color-primary); margin-top: 0.15rem; }
.cp-sel-texto { font-size: 0.74rem; color: var(--text-secondary); margin-top: 0.2rem; line-height: 1.4; }
</style>
