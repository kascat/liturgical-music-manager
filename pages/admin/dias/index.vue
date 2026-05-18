<template>
  <div class="dias-page">
    <div class="page-header">
      <h1>Dias Litúrgicos</h1>
      <div class="page-actions">
        <button class="btn btn-danger" @click="confirmarReset = true">Resetar calendário</button>
        <button class="btn btn-primary" @click="abrirForm()">+ Novo dia</button>
      </div>
    </div>

    <div class="filtros card">
      <input v-model="busca" type="search" class="form-input" placeholder="Buscar por nome..." />
      <select v-model="filtroTempo" class="form-select">
        <option value="">Todos os tempos</option>
        <option v-for="t in tempos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
      </select>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>
    <div v-else class="dias-tabela card">
      <table>
        <thead>
        <tr>
          <th>Nome</th><th>Tempo</th><th>Data fixa</th><th>Destaque</th><th>Ações</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="dia in diasFiltrados" :key="dia.id">
          <td class="td-nome">
            <div>{{ dia.nome }}</div>
            <div v-if="dia.semana?.nome" class="td-semana">{{ dia.semana.nome }}</div>
          </td>
          <td>
              <span v-if="dia.semana?.tempo || dia.tempo" :class="`tempo-badge tempo-${dia.semana?.tempo || dia.tempo}`">
                {{ tempoLabel(dia.semana?.tempo || dia.tempo || '') }}
              </span>
          </td>
          <td class="td-meta">{{ dia.dataFixa || '—' }}</td>
          <td><span v-if="dia.ordemDestaque > 0" class="badge-destaque">⭐ {{ dia.ordemDestaque }}</span></td>
          <td>
            <div class="td-acoes">
              <button class="btn-icon" title="Editar" @click="abrirForm(dia)">✏️</button>
              <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(dia)">🗑️</button>
            </div>
          </td>
        </tr>
        </tbody>
      </table>
      <div v-if="diasFiltrados.length === 0" class="empty-table">Nenhum dia encontrado.</div>
    </div>

    <!-- Modal form -->
    <div v-if="formAberto" class="modal-overlay" @click.self="fecharForm">
      <div class="modal-box modal-large">
        <h3>{{ editando ? 'Editar dia' : 'Novo dia litúrgico' }}</h3>

        <div class="form-group">
          <label class="form-label">Nome *</label>
          <input v-model="form.nome" type="text" class="form-input" placeholder="Ex: Assunção de Nossa Senhora" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Semana litúrgica</label>
            <select v-model="form.semanaId" class="form-select" @change="onSemanaChange">
              <option :value="null">Nenhuma (dia avulso)</option>
              <option v-for="s in todasSemanas" :key="s.id" :value="s.id">{{ s.nome }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Dia da semana</label>
            <select v-model="form.diaSemana" class="form-select">
              <option :value="null">—</option>
              <option v-for="d in diasSemana" :key="d.valor" :value="d.valor">{{ d.label }}</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Tempo litúrgico</label>
            <p class="field-hint">Preencher apenas quando não houver semana.</p>
            <select v-model="form.tempo" class="form-select" :disabled="!!form.semanaId">
              <option :value="null">—</option>
              <option v-for="t in tempos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Data fixa (MM-DD)</label>
            <input v-model="form.dataFixa" type="text" class="form-input" placeholder="Ex: 08-15" maxlength="5" />
          </div>
        </div>

        <!-- Imagem -->
        <div class="form-group">
          <label class="form-label">URL da imagem</label>
          <input v-model="form.imagemUrl" type="url" class="form-input" placeholder="https://..." />
          <div v-if="form.imagemUrl" class="imagem-preview">
            <img :src="form.imagemUrl" alt="Preview" class="preview-img" @error="previewErro = true" />
            <span v-if="previewErro" class="preview-erro">Não foi possível carregar a imagem.</span>
          </div>
        </div>

        <div v-if="erroForm" class="erro-banner">{{ erroForm }}</div>

        <div class="modal-actions">
          <button class="btn btn-secondary" @click="fecharForm">Cancelar</button>
          <button class="btn btn-primary" :disabled="salvando" @click="salvar">
            {{ salvando ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Confirmar exclusão -->
    <ConfirmDialog
      v-if="diaParaExcluir"
      :title="'Excluir dia?'"
      :message="`Tem certeza que deseja excluir <strong>${diaParaExcluir.nome}</strong>?`"
      :confirm-text="'Excluir'"
      :cancel-text="'Cancelar'"
      @cancel="diaParaExcluir = null"
      @confirm="excluir"
    />

    <!-- Confirmar reset calendário -->
    <ConfirmDialog
      v-if="confirmarReset"
      :title="'Resetar calendário?'"
      :message="'Isto irá apagar <strong>todos</strong> os registros da tabela <code>Calendario</code>. Esta ação não pode ser desfeita.'"
      :confirm-text="resetando ? 'Resetando...' : 'Sim, resetar'"
      :cancel-text="'Cancelar'"
      @cancel="confirmarReset = false"
      @confirm="resetCalendario"
    />

    <!-- Toast -->
    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import ConfirmDialog from '~/components/ConfirmDialog.vue'
import Toast from '~/components/Toast.vue'
definePageMeta({ layout: 'admin' })

const loading = ref(true)
const busca = ref('')
const filtroTempo = ref('')
const formAberto = ref(false)
const editando = ref<{ id: number } | null>(null)
const salvando = ref(false)
const erroForm = ref('')
const diaParaExcluir = ref<{ id: number; nome: string } | null>(null)
const toast = ref({ msg: '', tipo: '' })
const previewErro = ref(false)
const confirmarReset = ref(false)
const resetando = ref(false)

const diasSemana = [
  { valor: 0, label: 'Domingo' }, { valor: 1, label: 'Segunda-feira' }, { valor: 2, label: 'Terça-feira' },
  { valor: 3, label: 'Quarta-feira' }, { valor: 4, label: 'Quinta-feira' }, { valor: 5, label: 'Sexta-feira' },
  { valor: 6, label: 'Sábado' },
]
const tempos = [
  { valor: 'advento', label: 'Advento' }, { valor: 'natal', label: 'Natal' },
  { valor: 'quaresma', label: 'Quaresma' }, { valor: 'semana_santa', label: 'Semana Santa' },
  { valor: 'pascal', label: 'Páscoa' }, { valor: 'tempo_comum', label: 'Tempo Comum' },
]

const form = ref({ nome: '', semanaId: null as number | null, diaSemana: null as number | null, tempo: null as string | null, dataFixa: '', imagemUrl: '' })
const dias = ref<any[]>([])
const { data: todasSemanas } = await useFetch<{ id: number; nome: string; tempo: string }[]>('/api/semanas')

const diasFiltrados = computed(() => {
  let lista = dias.value
  if (busca.value) lista = lista.filter((d) => d.nome.toLowerCase().includes(busca.value.toLowerCase()))
  if (filtroTempo.value) lista = lista.filter((d) => (d.semana?.tempo || d.tempo) === filtroTempo.value)
  return lista
})

function tempoLabel(t: string) { return tempos.find((x) => x.valor === t)?.label || t }

async function carregar() {
  loading.value = true
  dias.value = await $fetch('/api/dias')
  loading.value = false
}

function abrirForm(dia?: any) {
  erroForm.value = ''; previewErro.value = false
  if (dia) {
    editando.value = { id: dia.id }
    form.value = { nome: dia.nome, semanaId: dia.semanaId || null, diaSemana: dia.diaSemana ?? null, tempo: dia.tempo || null, dataFixa: dia.dataFixa || '', imagemUrl: dia.imagemUrl || '' }
  } else {
    editando.value = null
    form.value = { nome: '', semanaId: null, diaSemana: null, tempo: null, dataFixa: '', imagemUrl: '' }
  }
  formAberto.value = true
}

function fecharForm() { formAberto.value = false }
function onSemanaChange() { if (form.value.semanaId) form.value.tempo = null }

function mostrarToast(msg: string, tipo: 'ok' | 'erro' | 'info' = 'ok') {
  toast.value = { msg, tipo }
  setTimeout(() => { toast.value = { msg: '', tipo: '' } }, 3000)
}

async function salvar() {
  if (!form.value.nome.trim()) { erroForm.value = 'O nome é obrigatório.'; return }
  salvando.value = true; erroForm.value = ''
  try {
    if (editando.value) {
      await $fetch(`/api/dias/${editando.value.id}`, { method: 'PUT', body: form.value })
    } else {
      await $fetch('/api/dias', { method: 'POST', body: form.value })
    }
    fecharForm()
    await carregar()
    mostrarToast('✓ Salvo com sucesso!')
  } catch (e: any) {
    mostrarToast('✗ Erro ao salvar', 'erro')
    erroForm.value = e?.data?.statusMessage || 'Erro ao salvar.'
  } finally { salvando.value = false }
}

function confirmarExcluir(dia: any) { diaParaExcluir.value = dia }

async function excluir() {
  if (!diaParaExcluir.value) return

  try {
    await $fetch(`/api/dias/${diaParaExcluir.value.id}`, { method: 'DELETE' })
    diaParaExcluir.value = null
    mostrarToast('✓ Excluído com sucesso!')
  } catch (e: any) {
    mostrarToast(e?.data?.statusMessage || '✗ Erro ao excluir', 'erro')
  } finally {
    await carregar()
  }
}

async function resetCalendario() {
  if (resetando.value) return
  resetando.value = true
  try {
    await $fetch('/api/admin/calendario/reset', { method: 'POST' })
    mostrarToast('✓ Calendário resetado com sucesso!')
  } catch (e: any) {
    mostrarToast(e?.data?.statusMessage || '✗ Erro ao resetar calendário', 'erro')
  } finally {
    resetando.value = false
    confirmarReset.value = false
  }
}

onMounted(carregar)
useHead({ title: 'Dias Litúrgicos — Admin' })
</script>

<style scoped>
.page-actions { display: flex; gap: 0.5rem; align-items: center; }
.dias-page { max-width: 1000px; }
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0; }
.filtros { display: flex; gap: 1rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
.filtros .form-input, .filtros .form-select { flex: 1; min-width: 180px; }
.dias-tabela { padding: 0; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 580px; }
th { text-align: left; padding: 0.5rem 0.75rem; font-size: 0.68rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); border-bottom: 1px solid var(--border-color); background: var(--bg-secondary); white-space: nowrap; }
td { padding: 0.5rem 0.75rem; border-bottom: 1px solid var(--border-color); font-size: 0.85rem; vertical-align: middle; }
tr:last-child td { border-bottom: none; }
tr:hover td { background: var(--bg-hover); }
.td-nome { font-weight: 500; }
.td-semana { font-size: 0.72rem; color: var(--text-muted); margin-top: 0.15rem; }
.td-meta { color: var(--text-secondary); font-size: 0.8rem; }
.td-acoes { display: flex; gap: 0.25rem; align-items: center; white-space: nowrap; }
.btn-icon { background: none; border: 1px solid var(--border-color); border-radius: var(--radius-sm); width: 1.875rem; height: 1.875rem; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 0.875rem; transition: all 0.15s; }
.btn-icon:hover { background: var(--bg-hover); }
.btn-icon-danger:hover { background: #fdf0f0; border-color: var(--color-danger); }
.badge-destaque { font-size: 0.7rem; color: var(--color-destaque); font-weight: 600; }
.empty-table { text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.875rem; }
.loading-state { text-align: center; padding: 3rem; color: var(--text-muted); }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.field-hint { font-size: 0.75rem; color: var(--text-muted); margin: 0.2rem 0 0.4rem; }

.imagem-preview { margin-top: 0.75rem; }
.preview-img { width: 200px; height: 200px; object-fit: cover; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: block; }
.preview-erro { font-size: 0.78rem; color: var(--color-danger); display: block; margin-top: 0.4rem; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-box { background: var(--bg-primary); border-radius: var(--radius-lg); padding: 2rem; max-width: 400px; width: 100%; box-shadow: var(--shadow-lg); max-height: 90vh; overflow-y: auto; }
.modal-large { max-width: 600px; }
.modal-box h3 { margin: 0 0 1.25rem; font-family: var(--font-display); font-size: 1.2rem; }
.modal-box p { font-size: 0.875rem; color: var(--text-secondary); margin: 0 0 1.5rem; }
.modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1.5rem; }
.erro-banner { background: #fdf0f0; color: var(--color-danger); padding: 0.6rem 0.875rem; border-radius: var(--radius-sm); font-size: 0.8rem; margin-bottom: 0.5rem; }
</style>
