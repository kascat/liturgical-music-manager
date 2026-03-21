<template>
  <div class="backup-page">
    <div class="page-header">
      <h1>Backup do Banco de Dados</h1>
    </div>

    <!-- Exportar -->
    <div class="card backup-card">
      <div class="backup-icon">⬇️</div>
      <div class="backup-info">
        <h2>Exportar banco</h2>
        <p>Baixa o arquivo <code>.db</code> completo com todos os dados do sistema.</p>
      </div>
      <button class="btn btn-primary" :disabled="baixando" @click="baixar">
        {{ baixando ? 'Baixando...' : 'Baixar backup' }}
      </button>
    </div>

    <!-- Importar -->
    <div class="card backup-card">
      <div class="backup-icon">⬆️</div>
      <div class="backup-info">
        <h2>Importar banco</h2>
        <p>
          Substitui <strong>todo o banco atual</strong> pelo arquivo enviado.
          Um backup automático do banco atual é salvo antes da substituição.
        </p>
        <p class="aviso">⚠️ Esta operação não pode ser desfeita facilmente. Certifique-se de ter um backup antes.</p>
      </div>
      <div class="import-actions">
        <input
          ref="inputFile"
          type="file"
          accept=".db"
          style="display: none"
          @change="onFileChange"
        />
        <button class="btn btn-secondary" @click="inputFile?.click()">
          {{ arquivoSelecionado ? arquivoSelecionado.name : 'Selecionar arquivo .db' }}
        </button>
        <button
          class="btn btn-danger"
          :disabled="!arquivoSelecionado || importando"
          @click="confirmarImport = true"
        >
          {{ importando ? 'Importando...' : 'Importar e substituir' }}
        </button>
      </div>
    </div>

    <!-- Modal confirmação -->
    <div v-if="confirmarImport" class="modal-overlay" @click.self="confirmarImport = false">
      <div class="modal-box">
        <h3>⚠️ Confirmar importação?</h3>
        <p>
          O banco atual será substituído pelo arquivo
          <strong>{{ arquivoSelecionado?.name }}</strong>.
          Todos os dados existentes serão perdidos.
        </p>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="confirmarImport = false">Cancelar</button>
          <button class="btn btn-danger" @click="importar">Sim, substituir</button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast.msg" class="toast" :class="toast.tipo">{{ toast.msg }}</div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const baixando = ref(false)
const importando = ref(false)
const confirmarImport = ref(false)
const arquivoSelecionado = ref<File | null>(null)
const inputFile = ref<HTMLInputElement | null>(null)
const toast = ref({ msg: '', tipo: '' })

function mostrarToast(msg: string, tipo: 'ok' | 'erro' = 'ok') {
  toast.value = { msg, tipo }
  setTimeout(() => { toast.value = { msg: '', tipo: '' } }, 3000)
}

async function baixar() {
  baixando.value = true
  try {
    const response = await fetch('/api/admin/backup', { credentials: 'include' })
    if (!response.ok) throw new Error('Erro ao baixar')
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const date = new Date().toISOString().split('T')[0]
    a.href = url
    a.download = `liturgy-backup-${date}.db`
    a.click()
    URL.revokeObjectURL(url)
    mostrarToast('✓ Backup baixado com sucesso!')
  } catch {
    mostrarToast('✗ Erro ao baixar o backup', 'erro')
  } finally {
    baixando.value = false
  }
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  arquivoSelecionado.value = input.files?.[0] || null
}

async function importar() {
  if (!arquivoSelecionado.value) return
  confirmarImport.value = false
  importando.value = true
  try {
    const formData = new FormData()
    formData.append('db', arquivoSelecionado.value)
    const res = await $fetch<{ ok: boolean; message: string }>('/api/admin/restore', {
      method: 'POST',
      body: formData,
    })
    mostrarToast(`✓ ${res.message}`)
    arquivoSelecionado.value = null
    if (inputFile.value) inputFile.value.value = ''
  } catch (e: any) {
    mostrarToast(`✗ ${e?.data?.statusMessage || 'Erro ao importar'}`, 'erro')
  } finally {
    importando.value = false
  }
}

useHead({ title: 'Backup — Admin' })
</script>

<style scoped>
.backup-page { max-width: 700px; }
.page-header { margin-bottom: 1.75rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0; }

.backup-card {
  display: flex;
  align-items: flex-start;
  gap: 1.25rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}

.backup-icon { font-size: 2rem; flex-shrink: 0; padding-top: 0.2rem; }

.backup-info { flex: 1; min-width: 200px; }
.backup-info h2 { font-family: var(--font-display); font-size: 1.1rem; margin: 0 0 0.4rem; }
.backup-info p { font-size: 0.875rem; color: var(--text-secondary); margin: 0 0 0.4rem; }
.backup-info code { background: var(--bg-hover); padding: 0.1rem 0.35rem; border-radius: 4px; font-size: 0.82rem; }

.aviso { color: #b45309 !important; background: #fff4e0; padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); font-size: 0.8rem !important; }

.import-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 1rem; }
.modal-box { background: var(--bg-primary); border-radius: var(--radius-lg); padding: 2rem; max-width: 420px; width: 100%; box-shadow: var(--shadow-lg); }
.modal-box h3 { margin: 0 0 0.875rem; font-family: var(--font-display); }
.modal-box p { font-size: 0.875rem; color: var(--text-secondary); margin: 0 0 1.5rem; }
.modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }

.toast { position: fixed; bottom: 1.5rem; right: 1.5rem; background: #1a1814; color: white; padding: 0.75rem 1.25rem; border-radius: var(--radius-md); font-size: 0.875rem; font-weight: 500; z-index: 1000; box-shadow: var(--shadow-lg); }
.toast.erro { background: var(--color-danger); }
</style>
