<template>
  <div class="calendario-admin-page">
    <div class="page-header">
      <h1>Calendário Anual</h1>
      <div class="page-actions">
        <div class="ano-nav">
          <button class="btn btn-ghost icon-btn" aria-label="Ano anterior" title="Ano anterior" @click="mudarAno(-1)"><Icon name="mdi:chevron-left" /></button>
          <input v-model.number="ano" type="number" class="form-input ano-input" />
          <button class="btn btn-ghost icon-btn" aria-label="Próximo ano" title="Próximo ano" @click="mudarAno(1)"><Icon name="mdi:chevron-right" /></button>
        </div>
        <button class="btn btn-ghost btn-ghost-success icon-btn" aria-label="Novo" title="Novo" @click="abrirForm()"><Icon name="mdi:plus" /></button>
        <button class="btn btn-ghost btn-ghost-danger" title="Resetar calendário" @click="confirmarReset = true">Resetar calendário</button>
      </div>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>

    <div v-else class="card tabela-card data-table">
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
              <button class="btn-icon" title="Editar" @click="abrirForm(item)"><Icon name="mdi:pencil-outline" /></button>
              <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(item)"><Icon name="mdi:delete-outline" /></button>
            </div>
          </td>
        </tr>
        </tbody>
      </table>
      <div v-if="itens.length === 0" class="empty-table">Nenhum item para {{ ano }}.</div>
    </div>

    <!-- Modal form -->
    <BaseModal v-if="formAberto" :title="editando ? 'Editar item' : 'Novo item'" @close="fecharForm">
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
        <RemoteSelect
          :model-value="form.diaLiturgicoId"
          fetch-url="/api/admin/dias/select"
          :selecionado-nome="diaSelecionadoNome"
          @update:model-value="form.diaLiturgicoId = $event"
          @selecionar="onSelecionarDia"
          @limpar="onLimparDia"
        />
      </div>

      <div v-if="erroForm" class="erro-banner">{{ erroForm }}</div>

      <template #actions>
        <button class="btn btn-secondary" @click="fecharForm">Cancelar</button>
        <button class="btn btn-primary" :disabled="salvando" @click="salvar">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
      </template>
    </BaseModal>

    <!-- Confirm Delete -->
    <ConfirmDialog
      v-if="confirmando"
      :title="'Confirmar exclusão'"
      :message="`Tem certeza que deseja excluir o item de <strong>${formatarDataBR(itemParaExcluir?.data || '')}</strong>?`"
      :confirm-text="'Apagar'"
      :cancel-text="'Cancelar'"
      @cancel="confirmando = false"
      @confirm="excluir"
    />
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
import { formatarDataBR } from '~/utils/date'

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

const confirmando = ref(false)
const itemParaExcluir = ref<any | null>(null)
const confirmarReset = ref(false)
const resetando = ref(false)
const { toast, mostrarToast } = useAppToast()

const diaSelNome = ref('')
const diaSelecionadoNome = computed(() => {
  const id = form.value.diaLiturgicoId
  if (!id) return ''
  return diaSelNome.value || itens.value.find((i) => i.diaLiturgicoId === id)?.diaLiturgico?.nome || ''
})

watch(ano, carregar)
onMounted(carregar)
useHead({ title: 'Calendário Anual' })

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
  diaSelNome.value = ''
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

function onSelecionarDia(d: { id: number; nome: string }) {
  diaSelNome.value = d.nome
}

function onLimparDia() {
  diaSelNome.value = ''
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
.page-actions { display: flex; align-items: center; gap: 0.75rem; }
.ano-nav { display: flex; align-items: center; gap: 0.5rem; }
.ano-input { width: 80px; text-align: center; }

.tabela-card { overflow: hidden; }
.tabela-card table { min-width: 560px; }
.tabela-card td { padding: 0.75rem 1rem; font-size: 0.95rem; }
.tabela-card .td-acoes { justify-content: flex-end; }

:deep(.modal-box) { max-width: 520px; }
</style>
