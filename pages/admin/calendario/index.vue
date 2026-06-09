<template>
  <div class="calendario-admin-page">
    <div class="page-header">
      <h1>Calendário Anual</h1>
      <div class="page-actions">
        <div class="ano-nav">
          <button class="btn btn-secondary btn-sm" @click="mudarAno(-1)">◀</button>
          <input v-model.number="ano" type="number" class="form-input ano-input" />
          <button class="btn btn-secondary btn-sm" @click="mudarAno(1)">▶</button>
        </div>
        <button class="btn btn-primary" @click="abrirForm()">+ Novo</button>
        <button class="btn btn-danger" @click="confirmarReset = true">Resetar calendário</button>
      </div>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>

    <div v-else class="card tabela-card">
      <table>
        <thead>
        <tr>
          <th>Data</th>
          <th>Dia litúrgico</th>
          <th style="width: 120px;">Ações</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="item in itens" :key="item.id">
          <td>{{ formatarDataBR(item.data) }}</td>
          <td>{{ item.diaLiturgico?.nome }}</td>
          <td>
            <div class="td-acoes">
              <button class="btn-icon" title="Editar" @click="abrirForm(item)">✏️</button>
              <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(item)">🗑️</button>
            </div>
          </td>
        </tr>
        </tbody>
      </table>
      <div v-if="itens.length === 0" class="empty-table">Nenhum item para {{ ano }}.</div>
    </div>

    <!-- Modal form -->
    <div v-if="formAberto" class="modal-overlay" @click.self="fecharForm">
      <div class="modal-box">
        <h3>{{ editando ? 'Editar item' : 'Novo item' }}</h3>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Data *</label>
            <input v-model="form.data" type="date" class="form-input" @keydown.prevent />
          </div>
          <div class="form-group">
            <label class="form-label">Ano *</label>
            <input v-model.number="form.ano" type="number" class="form-input" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Dia litúrgico *</label>
          <div class="select-remote">
            <input
              v-model="buscaDia"
              type="search"
              class="form-input"
              placeholder="Buscar por nome..."
              @input="buscarDias"
            />
            <div class="select-remote-list" v-if="resultadosDias.length > 0">
              <button
                v-for="d in resultadosDias"
                :key="d.id"
                class="select-remote-item"
                :class="{ active: d.id === form.diaLiturgicoId }"
                @click="selecionarDia(d)"
              >
                {{ d.nome }}
              </button>
            </div>
            <div class="select-remote-selected" v-if="form.diaLiturgicoId && diaSelecionadoNome">
              Selecionado: <strong>{{ diaSelecionadoNome }}</strong>
            </div>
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

    <!-- Confirm Delete -->
    <div v-if="confirmando" class="modal-overlay" @click.self="confirmando = false">
      <div class="modal-box">
        <h3>Confirmar exclusão</h3>
        <p>Tem certeza que deseja excluir o item de {{ formatarDataBR(itemParaExcluir?.data || '') }}?</p>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="confirmando = false">Cancelar</button>
          <button class="btn btn-danger" @click="excluir">Apagar</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Confirmar reset calendário -->
  <ConfirmDialog
    v-if="confirmarReset"
    :title="'Resetar calendário?'"
    :message="'Isto irá apagar os registros do ano <strong>' + ano + '</strong> na tabela <code>Calendario</code>. Esta ação não pode ser desfeita.'"
    :confirm-text="resetando ? 'Resetando...' : 'Sim, resetar'"
    :cancel-text="'Cancelar'"
    @cancel="confirmarReset = false"
    @confirm="resetCalendario"
  />

  <!-- Toast -->
  <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
</template>

<script setup lang="ts">
import ConfirmDialog from '~/components/ConfirmDialog.vue'
import Toast from '~/components/Toast.vue'

definePageMeta({ layout: 'admin' })

const hoje = new Date().getFullYear()
const ano = ref<number>(hoje)
const loading = ref(true)
const itens = ref<{ id: number; data: string; ano: number; diaLiturgicoId: number; diaLiturgico?: { nome: string } }[]>([])

const formAberto = ref(false)
const editando = ref<any | null>(null)
const form = ref<{ data: string; ano: number; diaLiturgicoId: number | null }>({ data: '', ano: hoje, diaLiturgicoId: null })
const salvando = ref(false)
const erroForm = ref('')

const toast = ref({ msg: '', tipo: '' })

const confirmando = ref(false)
const itemParaExcluir = ref<any | null>(null)
const confirmarReset = ref(false)
const resetando = ref(false)

const buscaDia = ref('')
const resultadosDias = ref<{ id: number; nome: string }[]>([])
const diaSelecionadoNome = computed(() => {
  const id = form.value.diaLiturgicoId
  if (!id) return ''
  const atual = resultadosDias.value.find((d) => d.id === id)
  return atual?.nome || itens.value.find((i) => i.diaLiturgicoId === id)?.diaLiturgico?.nome || ''
})

watch(ano, carregar)
onMounted(carregar)
useHead({ title: 'Calendário Anual' })

function formatarDataBR(yyyy_mm_dd: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(yyyy_mm_dd)) return yyyy_mm_dd
  const [y, m, d] = yyyy_mm_dd.split('-')
  return `${d}/${m}/${y}`
}

function mudarAno(delta: number) { ano.value = (ano.value || hoje) + delta }

async function carregar() {
  loading.value = true
  try {
    itens.value = await $fetch('/api/admin/calendario', { query: { ano: ano.value } })
  } finally {
    loading.value = false
  }
}

function abrirForm(item?: any) {
  erroForm.value = ''
  buscaDia.value = ''
  resultadosDias.value = []
  if (item) {
    editando.value = item
    form.value = { data: item.data, ano: item.ano, diaLiturgicoId: item.diaLiturgicoId }
  } else {
    editando.value = null
    form.value = { data: `${ano.value}-01-01`, ano: ano.value, diaLiturgicoId: null }
  }
  formAberto.value = true
}

function fecharForm() { formAberto.value = false }

async function buscarDias() {
  if (!buscaDia.value.trim()) { resultadosDias.value = []; return }
  resultadosDias.value = await $fetch('/api/admin/dias/select', { query: { busca: buscaDia.value, limit: 50 } })
}

function selecionarDia(d: { id: number; nome: string }) {
  form.value.diaLiturgicoId = d.id
}

async function salvar() {
  erroForm.value = ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.value.data || '')) { erroForm.value = 'Informe a data'; return }
  if (!form.value.ano) { erroForm.value = 'Informe o ano'; return }
  if (!form.value.diaLiturgicoId) { erroForm.value = 'Selecione o dia litúrgico'; return }
  salvando.value = true
  try {
    if (editando.value) {
      await $fetch(`/api/admin/calendario/${editando.value.id}`, { method: 'PUT', body: form.value })
    } else {
      await $fetch('/api/admin/calendario', { method: 'POST', body: form.value })
    }
    formAberto.value = false
    await carregar()
  } catch (e: any) {
    erroForm.value = e?.data?.message || 'Erro ao salvar'
  } finally {
    salvando.value = false
  }
}

function confirmarExcluir(item: any) {
  itemParaExcluir.value = item
  confirmando.value = true
}

async function excluir() {
  if (!itemParaExcluir.value) return
  await $fetch(`/api/admin/calendario/${itemParaExcluir.value.id}`, { method: 'DELETE' })
  confirmando.value = false
  itemParaExcluir.value = null
  await carregar()
}

function mostrarToast(msg: string, tipo: 'ok' | 'erro' | 'info' = 'ok') {
  toast.value = { msg, tipo }
  setTimeout(() => { toast.value = { msg: '', tipo: '' } }, 3000)
}

async function resetCalendario() {
  if (resetando.value) return
  resetando.value = true
  try {
    await $fetch('/api/admin/calendario/reset', { method: 'POST', body: { ano: ano.value } })
    mostrarToast('✓ Calendário do ano ' + ano.value + ' resetado com sucesso!')
    await carregar()
  } catch (e: any) {
    mostrarToast(e?.data?.statusMessage || '✗ Erro ao resetar calendário', 'erro')
  } finally {
    resetando.value = false
    confirmarReset.value = false
  }
}

</script>

<style scoped>
.calendario-admin-page { max-width: 900px; }
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0; }
.page-actions { display: flex; align-items: center; gap: 0.75rem; }
.ano-nav { display: flex; align-items: center; gap: 0.5rem; }
.ano-input { width: 80px; text-align: center; }

.tabela-card { overflow: hidden; }
table { width: 100%; border-collapse: collapse; }
thead th { text-align: left; font-size: 0.8rem; color: var(--text-muted); font-weight: 600; padding: 0.75rem 1rem; border-bottom: 1px solid var(--border-color); background: var(--bg-secondary); }
tbody td { padding: 0.75rem 1rem; border-bottom: 1px solid var(--border-color); font-size: 0.95rem; }
.td-acoes { display: flex; align-items: center; gap: 0.5rem; justify-content: flex-end; }
.btn-icon { background: transparent; border: none; cursor: pointer; font-size: 1rem; }
.btn-icon-danger { color: var(--color-danger); }
.empty-table { padding: 1rem; text-align: center; color: var(--text-muted); }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 500; display: flex; align-items: center; justify-content: center; }
.modal-box { background: var(--bg-primary); border-radius: var(--radius-lg); padding: 1.5rem; width: 90%; max-width: 520px; box-shadow: var(--shadow-lg); }
.modal-box h3 { margin: 0 0 1rem; font-family: var(--font-display); font-size: 1.25rem; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.form-group { margin-bottom: 0.75rem; }
.form-label { display: block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.25rem; }
.form-input, .form-select { width: 100%; padding: 0.5rem 0.6rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-primary); color: var(--text-primary); }
.modal-actions { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.5rem; }
.erro-banner { background: #fdf0f0; color: var(--color-danger); padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); margin-bottom: 0.5rem; }

.select-remote { position: relative; }
.select-remote-list { position: relative; border: 1px solid var(--border-color); border-radius: var(--radius-sm); margin-top: 0.25rem; max-height: 220px; overflow-y: auto; }
.select-remote-item { display: block; width: 100%; text-align: left; padding: 0.5rem 0.6rem; background: transparent; border: none; border-bottom: 1px solid var(--border-color);
  cursor: pointer; }
.select-remote-item:last-child { border-bottom: none; }
.select-remote-item:hover, .select-remote-item.active { background: var(--bg-hover); }
.select-remote-selected { margin-top: 0.25rem; font-size: 0.85rem; color: var(--text-muted); }

.loading-state { text-align: center; padding: 2rem; color: var(--text-muted); }
</style>
