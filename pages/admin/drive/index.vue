<template>
  <div class="drive-page">
    <div class="page-header">
      <h1>Acesso ao Google Drive</h1>
    </div>

    <div class="card info-card">
      <h2><Icon name="mdi:folder-open-outline" /> Materiais no Google Drive</h2>
      <p>
        O Drive abaixo reúne os <strong>áudios e partituras</strong> dos cantos do acervo.
        Para ter acesso, clique em <strong>Abrir Drive</strong> e solicite a permissão pelo próprio
        Google Drive — o dono da conta libera o acesso a quem fizer o pedido.
      </p>
      <div class="info-card-actions">
        <a v-if="form.driveUrl" :href="form.driveUrl" target="_blank" rel="noopener" class="btn btn-primary">
          <Icon name="mdi:open-in-new" /> Abrir Drive
        </a>
      </div>
    </div>

    <div class="card">
      <h2>Configurações</h2>
      <p class="config-hint">Informe o link da pasta principal e o e-mail do dono da conta. Nenhuma senha ou credencial é armazenada.</p>

      <div class="form-group">
        <label class="form-label">Link do Drive</label>
        <input v-model="form.driveUrl" type="url" class="form-input" placeholder="https://drive.google.com/drive/folders/..." />
      </div>

      <div class="form-group">
        <label class="form-label">E-mail do dono da conta</label>
        <input v-model="form.email" type="email" class="form-input" placeholder="email@gmail.com" />
      </div>

      <div v-if="erro" class="erro-banner">{{ erro }}</div>

      <div class="form-actions">
        <button class="btn btn-primary" :disabled="salvando" @click="salvar">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
      </div>
    </div>

    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import Toast from '~/components/Toast.vue'
definePageMeta({ layout: 'admin' })

const salvando = ref(false)
const erro = ref('')
const { toast, mostrarToast } = useAppToast()

const form = ref({ driveUrl: '', email: '' })

// Carregar configurações salvas
onMounted(async () => {
  try {
    const data = await $fetch<any>('/api/admin/drive-config')
    if (data) {
      form.value = {
        driveUrl: data.driveUrl || '',
        email: data.email || '',
      }
    }
  } catch {}
})

async function salvar() {
  salvando.value = true
  erro.value = ''
  try {
    await $fetch('/api/admin/drive-config', { method: 'POST', body: form.value })
    mostrarToast('✓ Salvo com sucesso!', 'ok')
  } catch (e: any) {
    erro.value = e?.data?.statusMessage || 'Erro ao salvar.'
  } finally {
    salvando.value = false
  }
}

useHead({ title: 'Drive' })
</script>

<style scoped>
.drive-page { max-width: 700px; }
.info-card { margin-bottom: 1.25rem; }
.info-card h2, .card h2 { font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.75rem; color: var(--text-secondary); }
.info-card h2 { display: flex; align-items: center; gap: 0.4rem; }
.info-card p { font-size: 0.875rem; color: var(--text-secondary); margin: 0 0 1rem; }
.info-card-actions { display: flex; }
.config-hint { font-size: 0.8rem; color: var(--text-muted); margin: -0.25rem 0 1.25rem; }
.form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 0.5rem; }
</style>
