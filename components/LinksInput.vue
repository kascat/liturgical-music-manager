<template>
  <div class="links-input">
    <div v-if="modelValue.length" class="links-grupos">
      <div v-for="grupo in grupos" :key="grupo.tipo" class="links-grupo">
        <h4 class="links-grupo-titulo">
          <Icon :name="linkTipoIcon(grupo.tipo)" />
          <span>{{ grupo.tipo }}</span>
        </h4>
        <div class="links-lista">
          <div v-for="item in grupo.itens" :key="item.index" class="link-row">
            <span class="link-tipo-icon"><Icon :name="linkTipoIcon(item.link.tipo)" /></span>
            <span class="link-url">{{ item.link.url }}</span>
            <span v-if="item.link.descricao" class="link-desc">— {{ item.link.descricao }}</span>

            <label
              v-if="item.link.tipo === 'Partitura'"
              class="exibir-label"
              title="Exibir esta partitura no modo Partitura (pode marcar mais de uma)"
            >
              <input
                type="checkbox"
                :checked="item.link.exibirPartitura"
                @change="toggleExibir(item.index, 'exibirPartitura')"
              />
              <span>Exibir</span>
            </label>
            <label
              v-else-if="['Video', 'Audio'].includes(item.link.tipo)"
              class="exibir-label"
              title="Exibir player na tela do canto"
            >
              <input
                type="checkbox"
                :checked="item.link.exibirVisualizacao"
                :disabled="!item.link.exibirVisualizacao && temExibicaoMarcada(item.index)"
                @change="toggleExibir(item.index, 'exibirVisualizacao')"
              />
              <span>Exibir</span>
            </label>

            <button type="button" class="link-edit" title="Editar link" aria-label="Editar link" @click="editar(item.index)"><Icon name="mdi:pencil-outline" /></button>
            <button type="button" class="link-remove" @click="remover(item.index)"><Icon name="mdi:close" /></button>
          </div>
        </div>
      </div>
    </div>

    <div class="add-link-form">
      <button v-if="!formAberto" type="button" class="btn btn-secondary btn-sm" @click="abrirNovo">
        <Icon name="mdi:plus" /> Adicionar link
      </button>
      <div v-else class="link-campos">
        <h4 class="link-form-titulo">{{ editandoIndex !== null ? 'Editar link' : 'Novo link' }}</h4>
        <select v-model="novoLink.tipo" class="form-select">
          <option value="">Tipo...</option>
          <option v-for="t in tipos" :key="t" :value="t">{{ t }}</option>
        </select>
        <input v-model="novoLink.url" type="url" class="form-input" placeholder="https://..." />
        <input v-model="novoLink.descricao" type="text" class="form-input" placeholder="Descrição (opcional)" />
        <div class="link-form-actions">
          <button type="button" class="btn btn-secondary btn-sm" @click="cancelar">Cancelar</button>
          <button type="button" class="btn btn-primary btn-sm" :disabled="!novoLink.tipo || !novoLink.url" @click="salvar">
            {{ editandoIndex !== null ? 'Salvar' : 'Adicionar' }}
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
  exibirPartitura: boolean
}

import { linkTipoIcon, LINK_TIPOS } from '~/constants/links'

const props = defineProps<{ modelValue: LinkForm[] }>()
const emit = defineEmits<{ 'update:modelValue': [v: LinkForm[]] }>()

const tipos = [...LINK_TIPOS]
const formAberto = ref(false)
const editandoIndex = ref<number | null>(null)

function linkVazio(): LinkForm {
  return { url: '', tipo: '', descricao: '', exibirVisualizacao: false, exibirPartitura: false }
}

const novoLink = ref<LinkForm>(linkVazio())

const grupos = computed(() => {
  const mapa: Record<string, { link: LinkForm; index: number }[]> = {}
  props.modelValue.forEach((link, index) => {
    const tipo = link.tipo || 'Outros'
    if (!mapa[tipo]) mapa[tipo] = []
    mapa[tipo].push({ link, index })
  })
  const ordem = [...LINK_TIPOS as readonly string[], 'Outros']
  return Object.keys(mapa)
    .sort((a, b) => {
      const ia = ordem.indexOf(a)
      const ib = ordem.indexOf(b)
      if (ia === -1 && ib === -1) return a.localeCompare(b)
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    })
    .map((tipo) => ({ tipo, itens: mapa[tipo] }))
})

function temExibicaoMarcada(excluirIndex: number): boolean {
  return props.modelValue.some((l, i) => i !== excluirIndex && ['Video', 'Audio'].includes(l.tipo) && l.exibirVisualizacao)
}

function toggleExibir(i: number, campo: 'exibirVisualizacao' | 'exibirPartitura') {
  const novo = props.modelValue.map((l, idx) =>
    idx === i ? { ...l, [campo]: !l[campo] } : l
  )
  emit('update:modelValue', novo)
}

function abrirNovo() {
  cancelar()
  formAberto.value = true
}

function editar(i: number) {
  const link = props.modelValue[i]
  if (!link) return
  editandoIndex.value = i
  novoLink.value = { ...link }
  formAberto.value = true
}

function salvar() {
  if (!novoLink.value.tipo || !novoLink.value.url) return

  if (editandoIndex.value !== null) {
    const novo = props.modelValue.map((link, i) =>
      i === editandoIndex.value ? { ...novoLink.value } : link
    )
    emit('update:modelValue', novo)
  } else {
    // Novos links de Partitura já entram marcados para exibição no modo Partitura
    const exibirPartitura = novoLink.value.tipo === 'Partitura'
    emit('update:modelValue', [...props.modelValue, { ...novoLink.value, exibirPartitura }])
  }
  cancelar()
}

function remover(i: number) {
  const novo = [...props.modelValue]
  novo.splice(i, 1)
  emit('update:modelValue', novo)
  if (editandoIndex.value !== null) cancelar()
}

function cancelar() {
  novoLink.value = linkVazio()
  editandoIndex.value = null
  formAberto.value = false
}
</script>

<style scoped>
.links-grupos { display: flex; flex-direction: column; gap: 0.85rem; margin-bottom: 0.75rem; }
.links-grupo-titulo {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-display);
  font-size: 0.85rem;
  margin: 0 0 0.35rem;
  color: var(--text-secondary);
}
.links-lista { display: flex; flex-direction: column; gap: 0.4rem; }
.link-row {
  display: flex; align-items: center; gap: 0.5rem;
  background: var(--bg-secondary); border: 1px solid var(--border-color);
  border-radius: var(--radius-sm); padding: 0.5rem 0.75rem; font-size: 0.8rem;
}
.link-tipo-icon { font-size: 1rem; }
.link-url { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-secondary); }
.link-desc { color: var(--text-muted); flex-shrink: 0; }
.exibir-label { display: flex; align-items: center; gap: 0.3rem; font-size: 0.72rem; color: var(--text-secondary); cursor: pointer; flex-shrink: 0; white-space: nowrap; }
.exibir-label input:disabled { cursor: not-allowed; opacity: 0.4; }
.link-edit, .link-remove { background: none; border: none; cursor: pointer; color: var(--text-muted); font-size: 0.7rem; padding: 0.2rem; flex-shrink: 0; }
.link-edit:hover { color: var(--color-primary); }
.link-remove:hover { color: var(--color-danger); }
.link-form-titulo { font-family: var(--font-display); font-size: 0.85rem; margin: 0; color: var(--text-secondary); }
.link-campos { display: flex; flex-direction: column; gap: 0.5rem; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.875rem; }
.link-form-actions { display: flex; gap: 0.5rem; justify-content: flex-end; }
</style>
