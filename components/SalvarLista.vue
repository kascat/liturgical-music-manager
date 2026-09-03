<template>
  <div class="salvar-lista">
    <div class="salvar-campos">
      <input
        v-model="nome"
        type="text"
        class="form-input salvar-input"
        placeholder="Nome da lista..."
        @input="onNomeInput"
      />
      <label class="checkbox-label">
        <input v-model="publica" type="checkbox" @change="onPublicaChange" />
        <span>Pública</span>
      </label>
      <button
        v-if="!listaId"
        class="btn btn-primary btn-sm"
        :disabled="!nome.trim() || salvando"
        @click="salvar"
      >
        <Icon name="mdi:content-save-outline" /> {{ salvando ? 'Salvando...' : 'Salvar lista' }}
      </button>
      <template v-else>
        <button
          class="btn btn-primary btn-sm"
          :disabled="!nome.trim() || salvando"
          @click="atualizar"
        >
          <Icon name="mdi:content-save-outline" /> {{ salvando ? 'Salvando...' : 'Atualizar lista' }}
        </button>
        <button class="btn btn-secondary btn-sm" :disabled="salvando" @click="salvarCopia">
          <Icon name="mdi:content-copy" /> Salvar cópia
        </button>
      </template>
    </div>
    <div v-if="toast.msg" class="salvar-toast">{{ toast.msg }}</div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ cantosQuery: string }>()
const route = useRoute()
const router = useRouter()

const nome = ref((route.query.nome as string) || '')
const publica = ref(route.query.publica === 'true')
const listaId = ref(route.query.listaId ? Number(route.query.listaId) : null)
const salvando = ref(false)
const { toast, mostrarToast } = useAppToast()

function syncQuery() {
  const q: Record<string, any> = { ...route.query }
  if (nome.value.trim()) q.nome = nome.value.trim()
  else delete q.nome
  q.publica = String(publica.value)
  router.replace({ query: q })
}

function onNomeInput() { syncQuery() }
function onPublicaChange() { syncQuery() }

async function salvar() {
  if (!nome.value.trim()) return
  salvando.value = true
  try {
    const lista = await $fetch<any>('/api/listas', {
      method: 'POST',
      body: { nome: nome.value.trim(), cantos: props.cantosQuery, publica: publica.value },
    })
    listaId.value = lista.id
    router.replace({ query: { ...route.query, listaId: lista.id } })
    mostrarToast('✓ Lista salva!')
  } catch { mostrarToast('✗ Erro ao salvar.') }
  finally { salvando.value = false }
}

async function atualizar() {
  if (!nome.value.trim() || !listaId.value) return
  salvando.value = true
  try {
    await $fetch(`/api/listas/${listaId.value}`, {
      method: 'PUT',
      body: { nome: nome.value.trim(), cantos: props.cantosQuery, publica: publica.value },
    })
    mostrarToast('✓ Lista atualizada!')
  } catch { mostrarToast('✗ Erro ao atualizar.') }
  finally { salvando.value = false }
}

async function salvarCopia() {
  if (!nome.value.trim()) return
  salvando.value = true
  try {
    const lista = await $fetch<any>('/api/listas', {
      method: 'POST',
      body: { nome: `${nome.value.trim()} (cópia)`, cantos: props.cantosQuery, publica: publica.value },
    })
    listaId.value = lista.id
    nome.value = lista.nome
    router.replace({ query: { ...route.query, listaId: lista.id, nome: lista.nome } })
    mostrarToast('✓ Cópia salva!')
  } catch { mostrarToast('✗ Erro ao salvar cópia.') }
  finally { salvando.value = false }
}

watch(() => route.query.listaId, (val) => { listaId.value = val ? Number(val) : null })
</script>

<style scoped>
.salvar-lista { width: 100%; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0.875rem 1rem; }
.salvar-campos { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
.salvar-input { flex: 1; min-width: 160px; height: 2rem; padding: 0.3rem 0.6rem; font-size: 0.875rem; }
.checkbox-label { display: flex; align-items: center; gap: 0.35rem; font-size: 0.875rem; color: var(--text-secondary); cursor: pointer; white-space: nowrap; }
.salvar-toast { font-size: 0.78rem; color: var(--color-primary); margin-top: 0.4rem; }
</style>
