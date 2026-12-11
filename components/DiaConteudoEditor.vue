<template>
  <div class="conteudo-editor-form">
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Slot</label>
        <select v-model="form.slot" class="form-select">
          <option value="">—</option>
          <option v-for="s in slots" :key="s.valor" :value="s.valor">{{ s.label }}</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Tipo</label>
        <select v-model="form.tipo" class="form-select">
          <option value="">—</option>
          <option v-for="t in tipos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
        </select>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Título</label>
        <input v-model="form.titulo" type="text" class="form-input" />
      </div>
      <div class="form-group">
        <label class="form-label">Referência</label>
        <input v-model="form.referencia" type="text" class="form-input" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Ciclo</label>
        <select v-model="form.ciclo" class="form-select">
          <option value="*">Todos</option>
          <option>A</option>
          <option>B</option>
          <option>C</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Ferial</label>
        <select v-model="form.ferial" class="form-select">
          <option value="*">Todos</option>
          <option>I</option>
          <option>II</option>
        </select>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Variante</label>
        <select v-model="form.variante" class="form-select">
          <option v-for="v in variantes" :key="v.valor" :value="v.valor">{{ v.label }}</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Uso</label>
        <select v-model="form.uso" class="form-select">
          <option v-for="u in usos" :key="u.valor" :value="u.valor">{{ u.label }}</option>
        </select>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Forma</label>
        <select v-model="form.forma" class="form-select">
          <option v-for="f in formas" :key="f.valor" :value="f.valor">{{ f.label }}</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Contexto de tempo</label>
        <input v-model="form.contextoTempo" type="text" class="form-input" placeholder="Ex: pascal" />
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Ordem</label>
        <input v-model.number="form.ordem" type="number" class="form-input" />
      </div>
      <div class="form-group">
        <label class="form-label">Opção</label>
        <input v-model.number="form.opcao" type="number" class="form-input" />
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">Refrão</label>
      <AutoGrowTextarea v-model="form.refrao" :rows="2" />
    </div>
    <div class="form-group">
      <label class="form-label">Texto</label>
      <AutoGrowTextarea v-model="form.texto" :rows="3" />
    </div>
    <div class="form-group">
      <label class="form-label">Texto em latim</label>
      <AutoGrowTextarea v-model="form.textoLatim" :rows="2" />
    </div>

    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Fonte</label>
        <input v-model="form.fonte" type="text" class="form-input" />
      </div>
      <div class="form-group">
        <label class="form-label">Fonte (ID/página)</label>
        <input v-model="form.fonteId" type="text" class="form-input" />
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">Observação</label>
      <AutoGrowTextarea v-model="form.observacao" :rows="2" />
    </div>

    <div class="conteudo-editor-acoes">
      <button type="button" class="btn btn-secondary btn-sm" @click="$emit('cancelar')">Cancelar</button>
      <button type="button" class="btn btn-primary btn-sm" :disabled="salvando" @click="salvar">
        <Icon :name="novo ? 'mdi:plus' : 'mdi:content-save-outline'" />
        {{ salvando ? 'Salvando...' : (novo ? 'Adicionar conteúdo' : 'Salvar conteúdo') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  SLOTS_CONTEUDO,
  TIPOS_CONTEUDO,
  VARIANTES_CONTEUDO,
  USOS_CONTEUDO,
  FORMAS_CONTEUDO,
} from '~/constants/liturgia'

const props = withDefaults(defineProps<{
  valor?: any
  salvando?: boolean
  novo?: boolean
}>(), {
  valor: () => ({}),
  salvando: false,
  novo: false,
})

const emit = defineEmits<{ salvar: [dados: any]; cancelar: [] }>()

const defaults = {
  slot: '',
  tipo: '',
  titulo: '',
  referencia: '',
  ciclo: '*',
  ferial: '*',
  variante: '',
  uso: '',
  forma: '',
  contextoTempo: '',
  ordem: 0,
  opcao: 0,
  refrao: '',
  texto: '',
  textoLatim: '',
  fonte: '',
  fonteId: '',
  observacao: '',
}

const form = ref<any>({ ...defaults, ...(props.valor || {}) })

watch(() => props.valor, (v) => {
  form.value = { ...defaults, ...(v || {}) }
})

function comAtual(lista: { valor: string; label: string }[], atual: string) {
  const copia = [...lista]
  if (atual && !copia.some((x) => x.valor === atual)) copia.push({ valor: atual, label: atual })
  return copia
}

const slots = computed(() => comAtual(SLOTS_CONTEUDO, form.value.slot))
const tipos = computed(() => comAtual(TIPOS_CONTEUDO, form.value.tipo))
const variantes = computed(() => comAtual(VARIANTES_CONTEUDO, form.value.variante))
const usos = computed(() => comAtual(USOS_CONTEUDO, form.value.uso))
const formas = computed(() => comAtual(FORMAS_CONTEUDO, form.value.forma))

function salvar() {
  emit('salvar', { ...form.value })
}
</script>

<style scoped>
.conteudo-editor-form { display: flex; flex-direction: column; gap: 0.4rem; padding: 0.6rem; border: 1px solid var(--color-primary); border-radius: var(--radius-sm); background: var(--bg-primary); }
.conteudo-editor-acoes { display: flex; justify-content: flex-end; gap: 0.4rem; margin-top: 0.2rem; }
</style>
