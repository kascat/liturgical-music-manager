<template>
  <div class="lista-acoes">
    <label class="lista-publica" title="Tornar a lista pública no site">
      <input v-model="publica" type="checkbox" @change="onPublicaChange" />
      <span>Tornar a lista pública no site</span>
    </label>

    <button
      v-if="!listaId"
      class="btn btn-ghost btn-ghost-primary btn-sm"
      :disabled="!nome.trim() || salvando"
      title="Salvar lista"
      @click="salvar"
    >
      <Icon name="mdi:content-save-outline" /> {{ salvando ? 'Salvando...' : 'Salvar lista' }}
    </button>
    <template v-else>
      <button
        class="btn btn-ghost btn-ghost-primary btn-sm"
        :disabled="!nome.trim() || salvando"
        title="Atualizar lista"
        @click="atualizar"
      >
        <Icon name="mdi:content-save-outline" /> {{ salvando ? 'Salvando...' : 'Atualizar lista' }}
      </button>
      <button
        class="btn btn-ghost btn-ghost-info btn-sm"
        :disabled="salvando"
        title="Gerar uma cópia da lista"
        @click="salvarCopia"
      >
        <Icon name="mdi:content-copy" /> Gerar uma cópia da lista
      </button>
    </template>

    <NuxtLink to="/admin/listas" class="btn btn-ghost btn-sm" title="Acessar listas de cantos">
      <Icon name="mdi:format-list-bulleted" /> Acessar listas de cantos
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ nome: string; cantosQuery: string }>()
const emit = defineEmits<{ 'update:nome': [v: string] }>()

const route = useRoute()
const router = useRouter()
const { mostrarToast } = useAppToast()

const publica = ref(route.query.publica === 'true')
const listaId = ref(route.query.listaId ? Number(route.query.listaId) : null)
const salvando = ref(false)

function onPublicaChange() {
  router.replace({ query: { ...route.query, publica: String(publica.value) } })
}

async function salvar() {
  if (!props.nome.trim()) return
  salvando.value = true
  try {
    const lista = await $fetch<any>('/api/listas', {
      method: 'POST',
      body: { nome: props.nome.trim(), cantos: props.cantosQuery, publica: publica.value },
    })
    listaId.value = lista.id
    router.replace({ query: { ...route.query, listaId: lista.id } })
    mostrarToast('✓ Lista salva!')
  } catch { mostrarToast('✗ Erro ao salvar.') }
  finally { salvando.value = false }
}

async function atualizar() {
  if (!props.nome.trim() || !listaId.value) return
  salvando.value = true
  try {
    await $fetch(`/api/listas/${listaId.value}`, {
      method: 'PUT',
      body: { nome: props.nome.trim(), cantos: props.cantosQuery, publica: publica.value },
    })
    mostrarToast('✓ Lista atualizada!')
  } catch { mostrarToast('✗ Erro ao atualizar.') }
  finally { salvando.value = false }
}

async function salvarCopia() {
  if (!props.nome.trim()) return
  salvando.value = true
  try {
    const nomeCopia = `${props.nome.trim()} (cópia)`
    const lista = await $fetch<any>('/api/listas', {
      method: 'POST',
      body: { nome: nomeCopia, cantos: props.cantosQuery, publica: publica.value },
    })
    listaId.value = lista.id
    emit('update:nome', lista.nome)
    router.replace({ query: { ...route.query, listaId: lista.id, nome: lista.nome } })
    mostrarToast('✓ Cópia salva!')
  } catch { mostrarToast('✗ Erro ao salvar cópia.') }
  finally { salvando.value = false }
}

watch(() => route.query.listaId, (val) => { listaId.value = val ? Number(val) : null })
</script>

<style scoped>
.lista-acoes {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
}
.lista-publica {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
  cursor: pointer;
  white-space: nowrap;
}
.lista-acoes .btn { white-space: nowrap; }

@media (max-width: 640px) {
  .lista-acoes { display: flex; width: 100%; }
  .lista-acoes .btn { flex: 1 1 auto; justify-content: center; }
  .lista-publica { width: 100%; }
}
</style>
