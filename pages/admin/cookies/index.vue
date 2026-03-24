<template>
  <div class="cookies-page">
    <div class="page-header">
      <h1>Cookies do YouTube</h1>
    </div>

    <div class="card info-card">
      <h2>Por que isso é necessário?</h2>
      <p>
        O YouTube bloqueia downloads em servidores de nuvem (VPS) por anti-bot.
        Fazer upload dos seus cookies pessoais do YouTube permite que o
        <code>yt-dlp</code> autentique os downloads como se fossem feitos pelo seu navegador.
      </p>
      <h2>Como exportar os cookies?</h2>
      <ol>
        <li>Instale a extensão <strong>"Get cookies.txt LOCALLY"</strong> no Chrome ou Firefox</li>
        <li>Acesse <a href="https://www.youtube.com" target="_blank">youtube.com</a> e faça login</li>
        <li>Acesse um vídeo qualquer (não Shorts) e inicie a reprodução</li>
        <li>Aguarde alguns segundos</li>
        <li>Clique na extensão e exporte como <code>cookies.txt</code></li>
        <li>Faça o upload abaixo</li>
      </ol>
    </div>

    <!-- Status atual -->
    <div class="card status-card">
      <h2>Status atual</h2>
      <div v-if="loadingStatus" class="loading-state">Verificando...</div>
      <div v-else-if="status" class="status-info">
        <div v-if="status.exists" class="status-ok">
          <span class="status-icon">✅</span>
          <div>
            <strong>Cookies configurados</strong>
            <div class="status-meta">
              Atualizado em {{ formatDate(status.info?.updatedAt) }} · {{ formatSize(status.info?.size) }}
            </div>
          </div>
          <button class="btn btn-danger btn-sm" :disabled="removendo" @click="remover">
            {{ removendo ? 'Removendo...' : '🗑️ Remover' }}
          </button>
        </div>
        <div v-else class="status-empty">
          <span class="status-icon">⚠️</span>
          <span>Nenhum cookie configurado — downloads do YouTube podem falhar no servidor.</span>
        </div>
      </div>
    </div>

    <!-- Upload -->
    <div class="card upload-card">
      <h2>{{ status?.exists ? 'Atualizar cookies' : 'Enviar cookies' }}</h2>
      <div class="upload-area">
        <input
          ref="inputFile"
          type="file"
          accept=".txt"
          style="display: none"
          @change="onFileChange"
        />
        <button class="btn btn-secondary" @click="inputFile?.click()">
          {{ arquivoSelecionado ? arquivoSelecionado.name : '📂 Selecionar cookies.txt' }}
        </button>
        <button
          class="btn btn-primary"
          :disabled="!arquivoSelecionado || enviando"
          @click="enviar"
        >
          {{ enviando ? 'Enviando...' : '⬆️ Enviar' }}
        </button>
      </div>
      <p v-if="arquivoSelecionado" class="file-info">
        {{ arquivoSelecionado.name }} · {{ formatSize(arquivoSelecionado.size) }}
      </p>
      <div v-if="erroUpload" class="erro-banner">{{ erroUpload }}</div>
    </div>

    <!-- Toast -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const inputFile = ref<HTMLInputElement | null>(null)
const arquivoSelecionado = ref<File | null>(null)
const enviando = ref(false)
const removendo = ref(false)
const loadingStatus = ref(true)
const erroUpload = ref('')
const toast = ref('')

const status = ref<{
  exists: boolean
  info?: { size: number; updatedAt: string } | null
} | null>(null)

async function carregarStatus() {
  loadingStatus.value = true
  try {
    status.value = await $fetch('/api/admin/cookies-status')
  } finally {
    loadingStatus.value = false
  }
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  arquivoSelecionado.value = input.files?.[0] || null
  erroUpload.value = ''
}

async function enviar() {
  if (!arquivoSelecionado.value) return
  enviando.value = true
  erroUpload.value = ''
  try {
    const formData = new FormData()
    formData.append('cookies', arquivoSelecionado.value)
    await $fetch('/api/admin/cookies-upload', { method: 'POST', body: formData })
    arquivoSelecionado.value = null
    if (inputFile.value) inputFile.value.value = ''
    mostrarToast('✓ Cookies enviados com sucesso!')
    await carregarStatus()
  } catch (e: any) {
    erroUpload.value = e?.data?.statusMessage || 'Erro ao enviar o arquivo.'
  } finally {
    enviando.value = false
  }
}

async function remover() {
  removendo.value = true
  try {
    await $fetch('/api/admin/cookies-delete', { method: 'DELETE' })
    mostrarToast('✓ Cookies removidos.')
    await carregarStatus()
  } finally {
    removendo.value = false
  }
}

function mostrarToast(msg: string) {
  toast.value = msg
  setTimeout(() => { toast.value = '' }, 2500)
}

function formatDate(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('pt-BR')
}

function formatSize(bytes?: number) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

onMounted(carregarStatus)
useHead({ title: 'Cookies YouTube — Admin' })
</script>

<style scoped>
.cookies-page { max-width: 700px; }
.page-header { margin-bottom: 1.75rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0; }

.info-card, .status-card, .upload-card { margin-bottom: 1.25rem; }
.info-card h2, .status-card h2, .upload-card h2 {
  font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.75rem; color: var(--text-secondary);
}
.info-card p, .info-card ol { font-size: 0.875rem; color: var(--text-secondary); margin: 0 0 0.75rem; }
.info-card ol { padding-left: 1.25rem; }
.info-card ol li { margin-bottom: 0.3rem; }
.info-card code { background: var(--bg-hover); padding: 0.1rem 0.35rem; border-radius: 4px; font-size: 0.82rem; }
.info-card a { color: var(--color-primary); }

.status-ok, .status-empty {
  display: flex; align-items: center; gap: 0.875rem;
  padding: 0.875rem; border-radius: var(--radius-sm);
}
.status-ok { background: #f0faf4; }
.status-empty { background: #fff4e0; }
.status-icon { font-size: 1.25rem; flex-shrink: 0; }
.status-ok > div { flex: 1; }
.status-ok strong { font-size: 0.875rem; }
.status-meta { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.15rem; }
.status-empty span:last-child { font-size: 0.875rem; color: #92400e; }

.upload-area { display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center; }
.file-info { font-size: 0.78rem; color: var(--text-muted); margin: 0.5rem 0 0; }
.erro-banner { background: #fdf0f0; color: var(--color-danger); padding: 0.6rem 0.875rem; border-radius: var(--radius-sm); font-size: 0.8rem; margin-top: 0.75rem; }
.loading-state { color: var(--text-muted); font-size: 0.875rem; }
.toast { position: fixed; bottom: 1.5rem; right: 1.5rem; background: #1a1814; color: white; padding: 0.75rem 1.25rem; border-radius: var(--radius-md); font-size: 0.875rem; font-weight: 500; z-index: 1000; box-shadow: var(--shadow-lg); }
</style>
