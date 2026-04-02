<template>
  <div class="links-input">
    <div v-if="modelValue.length" class="links-lista">
      <div v-for="(link, i) in modelValue" :key="i" class="link-row">
        <span class="link-tipo-icon">{{ tipoIcon(link.tipo) }}</span>
        <span class="link-tipo-badge">{{ link.tipo }}</span>
        <span class="link-url">{{ link.url }}</span>
        <span v-if="link.descricao" class="link-desc">— {{ link.descricao }}</span>
        <label v-if="['Video', 'Audio'].includes(link.tipo)" class="exibir-label" title="Exibir player na tela do canto">
          <input
            type="checkbox"
            :checked="link.exibirVisualizacao"
            :disabled="!link.exibirVisualizacao && temExibicaoMarcada(i)"
            @change="toggleExibir(i)"
          />
          <span>Exibir</span>
        </label>
        <button type="button" class="link-remove" @click="remover(i)">✕</button>
      </div>
    </div>

    <div class="add-link-form">
      <button v-if="!formAberto" type="button" class="btn btn-secondary btn-sm" @click="formAberto = true">
        + Adicionar link
      </button>
      <div v-else class="link-campos">
        <select v-model="novoLink.tipo" class="form-select">
          <option value="">Tipo...</option>
          <option v-for="t in tipos" :key="t" :value="t">{{ t }}</option>
        </select>
        <input v-model="novoLink.url" type="url" class="form-input" placeholder="https://..." />
        <input v-model="novoLink.descricao" type="text" class="form-input" placeholder="Descrição (opcional)" />
        <div class="link-form-actions">
          <button type="button" class="btn btn-secondary btn-sm" @click="cancelar">Cancelar</button>
          <button type="button" class="btn btn-primary btn-sm" :disabled="!novoLink.tipo || !novoLink.url" @click="adicionar">
            Adicionar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface LinkForm {
  url: string
  tipo: string
  descricao: string
  exibirVisualizacao: boolean
}

const props = defineProps<{ modelValue: LinkForm[] }>()
const emit = defineEmits<{ 'update:modelValue': [v: LinkForm[]] }>()

const tipos = ['Cifra', 'Partitura', 'Audio', 'Video']
const formAberto = ref(false)
const novoLink = ref<LinkForm>({ url: '', tipo: '', descricao: '', exibirVisualizacao: false })

function tipoIcon(tipo: string) {
  const icons: Record<string, string> = { Cifra: '🎸', Partitura: '📄', Audio: '🔊', Video: '▶️' }
  return icons[tipo] || '🔗'
}

function temExibicaoMarcada(excluirIndex: number): boolean {
  return props.modelValue.some((l, i) => i !== excluirIndex && ['Video', 'Audio'].includes(l.tipo) && l.exibirVisualizacao)
}

function toggleExibir(i: number) {
  const novo = props.modelValue.map((l, idx) => ({
    ...l,
    exibirVisualizacao: idx === i ? !l.exibirVisualizacao : l.exibirVisualizacao,
  }))
  emit('update:modelValue', novo)
}

function adicionar() {
  if (!novoLink.value.tipo || !novoLink.value.url) return
  emit('update:modelValue', [...props.modelValue, { ...novoLink.value }])
  novoLink.value = { url: '', tipo: '', descricao: '', exibirVisualizacao: false }
  formAberto.value = false
}

function remover(i: number) {
  const novo = [...props.modelValue]
  novo.splice(i, 1)
  emit('update:modelValue', novo)
}

function cancelar() {
  novoLink.value = { url: '', tipo: '', descricao: '', exibirVisualizacao: false }
  formAberto.value = false
}
</script>

<style scoped>
.links-lista { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 0.75rem; }
.link-row {
  display: flex; align-items: center; gap: 0.5rem;
  background: var(--bg-secondary); border: 1px solid var(--border-color);
  border-radius: var(--radius-sm); padding: 0.5rem 0.75rem; font-size: 0.8rem;
}
.link-tipo-icon { font-size: 1rem; }
.link-tipo-badge { background: var(--color-primary-soft); color: var(--color-primary); padding: 0.1rem 0.4rem; border-radius: 4px; font-size: 0.7rem; font-weight: 600; flex-shrink: 0; }
.link-url { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-secondary); }
.link-desc { color: var(--text-muted); flex-shrink: 0; }
.exibir-label { display: flex; align-items: center; gap: 0.3rem; font-size: 0.72rem; color: var(--text-secondary); cursor: pointer; flex-shrink: 0; white-space: nowrap; }
.exibir-label input:disabled { cursor: not-allowed; opacity: 0.4; }
.link-remove { background: none; border: none; cursor: pointer; color: var(--text-muted); font-size: 0.7rem; padding: 0.2rem; flex-shrink: 0; }
.link-remove:hover { color: var(--color-danger); }
.link-campos { display: flex; flex-direction: column; gap: 0.5rem; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.875rem; }
.link-form-actions { display: flex; gap: 0.5rem; justify-content: flex-end; }
</style>
