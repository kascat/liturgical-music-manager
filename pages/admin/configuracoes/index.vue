<template>
  <div class="config-page">
    <div class="page-header">
      <h1>Configurações</h1>
    </div>

    <div class="tabs">
      <button class="tab" :class="{ active: aba === 'geral' }" @click="mudarAba('geral')">
        <Icon name="mdi:cog-outline" /> Geral
      </button>
      <button class="tab" :class="{ active: aba === 'drive' }" @click="mudarAba('drive')">
        <Icon name="mdi:google-drive" /> Drive
      </button>
      <button class="tab" :class="{ active: aba === 'backup' }" @click="mudarAba('backup')">
        <Icon name="mdi:database-outline" /> Backup
      </button>
    </div>

    <div v-if="carregando" class="loading-state">Carregando configurações...</div>

    <template v-else>
      <!-- Geral -->
      <section v-if="aba === 'geral'" class="card aba-card">
        <h2>Tela do dia</h2>
        <p class="hint">
          Controla a exibição do bloco <strong>Liturgia do dia</strong> na tela de cantos do dia
          (<code>/dia/AAAA-MM-DD</code>). Quando desativado, a tela mostra somente o link do Pocket Terço.
        </p>

        <label class="toggle-row">
          <input v-model="form.exibirLiturgiaDia" type="checkbox" />
          <span>
            <strong>Exibir liturgia do dia</strong>
            <small>Antífonas, leituras, salmos, orações e seletores de celebração/Comum.</small>
          </span>
        </label>

        <div class="form-actions">
          <span v-if="salvoGeral" class="ok-hint"><Icon name="mdi:check" /> Salvo</span>
          <button class="btn btn-primary" :disabled="salvandoGeral" @click="salvarGeral">
            {{ salvandoGeral ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
      </section>

      <!-- Drive -->
      <section v-if="aba === 'drive'" class="card aba-card">
        <h2>Acesso ao Google Drive</h2>
        <p class="hint">
          Informe o link da pasta principal e o e-mail do projeto. Nenhuma senha ou credencial é
          armazenada; as informações agora ficam no banco de dados.
        </p>

        <div class="drive-preview" v-if="form.driveUrl">
          <a :href="form.driveUrl" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">
            <Icon name="mdi:open-in-new" /> Abrir Drive
          </a>
        </div>

        <div class="form-group">
          <label class="form-label">Link do Drive</label>
          <input v-model="form.driveUrl" type="url" class="form-input" placeholder="https://drive.google.com/drive/folders/..." />
        </div>

        <div class="form-group">
          <label class="form-label">E-mail do projeto</label>
          <input v-model="form.driveEmail" type="email" class="form-input" placeholder="email@gmail.com" />
        </div>

        <div v-if="erroDrive" class="erro-banner">{{ erroDrive }}</div>

        <div class="form-actions">
          <span v-if="salvoDrive" class="ok-hint"><Icon name="mdi:check" /> Salvo</span>
          <button class="btn btn-primary" :disabled="salvandoDrive" @click="salvarDrive">
            {{ salvandoDrive ? 'Salvando...' : 'Salvar' }}
          </button>
        </div>
      </section>

      <!-- Backup -->
      <section v-if="aba === 'backup'" class="aba-card">
        <AdminBackupPanel />
      </section>
    </template>

    <Toast v-if="aba !== 'backup' && toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import Toast from '~/components/Toast.vue'
definePageMeta({ layout: 'admin' })

type Aba = 'geral' | 'drive' | 'backup'

const route = useRoute()
const router = useRouter()
const { toast, mostrarToast } = useAppToast()

const carregando = ref(true)
const aba = ref<Aba>('geral')
const form = ref({
  exibirLiturgiaDia: true,
  driveUrl: '',
  driveEmail: '',
})
const salvandoGeral = ref(false)
const salvandoDrive = ref(false)
const salvoGeral = ref(false)
const salvoDrive = ref(false)
const erroDrive = ref('')

function abaDaQuery(): Aba {
  const t = String(route.query.tab || '')
  return t === 'drive' || t === 'backup' ? t : 'geral'
}

function mudarAba(nova: Aba) {
  aba.value = nova
  salvoGeral.value = false
  salvoDrive.value = false
  erroDrive.value = ''
  router.replace({ query: { ...route.query, tab: nova } })
}

watch(() => route.query.tab, () => { aba.value = abaDaQuery() })

onMounted(async () => {
  aba.value = abaDaQuery()
  try {
    const cfg = await $fetch<any>('/api/admin/configuracoes')
    form.value = {
      exibirLiturgiaDia: cfg?.exibirLiturgiaDia !== false,
      driveUrl: cfg?.driveUrl || '',
      driveEmail: cfg?.driveEmail || '',
    }
  } catch (e: any) {
    mostrarToast(`✗ ${e?.data?.statusMessage || 'Erro ao carregar configurações'}`, 'erro')
  } finally {
    carregando.value = false
  }
})

async function salvarGeral() {
  salvandoGeral.value = true
  salvoGeral.value = false
  try {
    await $fetch('/api/admin/configuracoes', {
      method: 'POST',
      body: { exibirLiturgiaDia: form.value.exibirLiturgiaDia },
    })
    salvoGeral.value = true
    mostrarToast('✓ Configuração salva!', 'ok')
  } catch (e: any) {
    mostrarToast(`✗ ${e?.data?.statusMessage || 'Erro ao salvar'}`, 'erro')
  } finally {
    salvandoGeral.value = false
  }
}

async function salvarDrive() {
  salvandoDrive.value = true
  salvoDrive.value = false
  erroDrive.value = ''
  try {
    await $fetch('/api/admin/configuracoes', {
      method: 'POST',
      body: { driveUrl: form.value.driveUrl, driveEmail: form.value.driveEmail },
    })
    salvoDrive.value = true
    mostrarToast('✓ Informações do Drive salvas!', 'ok')
  } catch (e: any) {
    erroDrive.value = e?.data?.statusMessage || 'Erro ao salvar.'
    mostrarToast(`✗ ${erroDrive.value}`, 'erro')
  } finally {
    salvandoDrive.value = false
  }
}

useHead({ title: 'Configurações' })
</script>

<style scoped>
.config-page { max-width: 780px; }
.tabs { display: flex; gap: 0.25rem; border-bottom: 1px solid var(--border-color); margin-bottom: 1rem; }
.tab {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 0.9rem;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
}
.tab:hover { color: var(--text-primary); background: var(--bg-hover); }
.tab.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
.aba-card { padding: 1.25rem; }
.aba-card h2 { font-family: var(--font-display); font-size: 1.05rem; margin: 0 0 0.5rem; }
.hint { font-size: 0.82rem; color: var(--text-muted); margin: 0 0 1rem; line-height: 1.45; }
.toggle-row {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
  cursor: pointer;
}
.toggle-row input { margin-top: 0.15rem; }
.toggle-row span { display: flex; flex-direction: column; gap: 0.15rem; }
.toggle-row small { color: var(--text-muted); font-size: 0.75rem; }
.form-actions { display: flex; align-items: center; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; }
.ok-hint { display: inline-flex; align-items: center; gap: 0.25rem; color: var(--color-success-dark); font-size: 0.78rem; }
.drive-preview { margin-bottom: 0.75rem; }
.erro-banner { margin-top: 0.5rem; padding: 0.5rem 0.75rem; background: var(--color-danger-soft); color: var(--color-danger-dark); border-radius: var(--radius-sm); font-size: 0.8rem; }
.loading-state { text-align: center; padding: 2rem; color: var(--text-muted); }
</style>
