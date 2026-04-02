<template>
  <div class="drive-page">
    <div class="page-header">
      <h1>Acesso ao Google Drive</h1>
    </div>

    <div class="card info-card">
      <h2>Credenciais do Drive</h2>
      <p>Configure o link e as credenciais de acesso ao Google Drive do projeto para compartilhar partituras, áudios e outros arquivos.</p>
    </div>

    <div class="card">
      <h2>Configurações</h2>

      <div class="form-group">
        <label class="form-label">Link do Drive</label>
        <input v-model="form.driveUrl" type="url" class="form-input" placeholder="https://drive.google.com/drive/folders/..." />
      </div>

      <div class="form-group">
        <label class="form-label">Email / Usuário</label>
        <input v-model="form.email" type="text" class="form-input" placeholder="email@gmail.com" />
      </div>

      <div class="form-group">
        <label class="form-label">Senha / Token de acesso</label>
        <div class="senha-wrap">
          <input
            v-model="form.senha"
            :type="mostrarSenha ? 'text' : 'password'"
            class="form-input"
            placeholder="••••••••"
          />
          <button type="button" class="toggle-senha" @click="mostrarSenha = !mostrarSenha">
            {{ mostrarSenha ? '🙈' : '👁️' }}
          </button>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Observações</label>
        <textarea v-model="form.observacoes" class="form-input" rows="3" placeholder="Instruções de acesso, pastas, etc..." style="resize:vertical;font-family:var(--font-body);font-size:0.875rem;" />
      </div>

      <div v-if="erro" class="erro-banner">{{ erro }}</div>

      <div class="form-actions">
        <a v-if="form.driveUrl" :href="form.driveUrl" target="_blank" rel="noopener" class="btn btn-secondary">
          🔗 Abrir Drive
        </a>
        <button class="btn btn-primary" :disabled="salvando" @click="salvar">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const salvando = ref(false)
const erro = ref('')
const toast = ref('')
const mostrarSenha = ref(false)

const form = ref({ driveUrl: '', email: '', senha: '', observacoes: '' })

// Carregar configurações salvas
onMounted(async () => {
  try {
    const data = await $fetch<any>('/api/admin/drive-config')
    if (data) {
      form.value = {
        driveUrl: data.driveUrl || '',
        email: data.email || '',
        senha: data.senha || '',
        observacoes: data.observacoes || '',
      }
    }
  } catch {}
})

async function salvar() {
  salvando.value = true
  erro.value = ''
  try {
    await $fetch('/api/admin/drive-config', { method: 'POST', body: form.value })
    mostrarToast('✓ Salvo com sucesso!')
  } catch (e: any) {
    erro.value = e?.data?.statusMessage || 'Erro ao salvar.'
  } finally {
    salvando.value = false
  }
}

function mostrarToast(msg: string) {
  toast.value = msg
  setTimeout(() => { toast.value = '' }, 2500)
}

useHead({ title: 'Drive — Admin' })
</script>

<style scoped>
.drive-page { max-width: 700px; }
.page-header { margin-bottom: 1.75rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0; }
.info-card { margin-bottom: 1.25rem; }
.info-card h2, .card h2 { font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.75rem; color: var(--text-secondary); }
.info-card p { font-size: 0.875rem; color: var(--text-secondary); margin: 0; }
.senha-wrap { position: relative; display: flex; }
.senha-wrap .form-input { flex: 1; padding-right: 2.5rem; }
.toggle-senha { position: absolute; right: 0.5rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 1rem; padding: 0.25rem; }
.form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 0.5rem; }
.erro-banner { background: #fdf0f0; color: var(--color-danger); padding: 0.6rem 0.875rem; border-radius: var(--radius-sm); font-size: 0.8rem; margin-bottom: 0.5rem; }
.toast { position: fixed; bottom: 1.5rem; right: 1.5rem; background: #1a1814; color: white; padding: 0.75rem 1.25rem; border-radius: var(--radius-md); font-size: 0.875rem; font-weight: 500; z-index: 1000; box-shadow: var(--shadow-lg); }
</style>
