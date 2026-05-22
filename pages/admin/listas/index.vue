<template>
  <div class="listas-admin-page">
    <div class="page-header">
      <h1>Listas de cantos</h1>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>

    <div v-else-if="!listas.length" class="empty-state card">
      Nenhuma lista cadastrada ainda.
    </div>

    <div v-else class="listas-tabela card">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Usuário</th>
            <th>Pública</th>
            <th>Atualizada</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="lista in listas" :key="lista.id">
            <td class="td-nome">{{ lista.nome }}</td>
            <td class="td-meta">{{ lista.user?.name }}</td>
            <td>
              <span v-if="lista.publica" class="badge-publica">Pública</span>
              <span v-else class="badge-privada">Privada</span>
            </td>
            <td class="td-meta">{{ formatarData(lista.updatedAt) }}</td>
            <td>
              <div class="td-acoes">
                <NuxtLink :to="urlLista(lista)" target="_blank" class="btn-icon" title="Acessar lista">🔗</NuxtLink>
                <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(lista)">🗑️</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Confirmar exclusão -->
    <div v-if="listaParaExcluir" class="modal-overlay" @click.self="listaParaExcluir = null">
      <div class="modal-box">
        <h3>Excluir lista?</h3>
        <p>Tem certeza que deseja excluir <strong>{{ listaParaExcluir.nome }}</strong>?</p>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="listaParaExcluir = null">Cancelar</button>
          <button class="btn btn-danger" @click="excluir">Excluir</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })
onMounted(carregar)
useHead({ title: 'Listas' })

const loading = ref(true)
const listas = ref<any[]>([])
const listaParaExcluir = ref<any>(null)
const toast = ref('')

async function carregar() {
  loading.value = true
  listas.value = await $fetch('/api/listas')
  loading.value = false
}

function urlLista(lista: any) {
  return `/imprimir?cantos=${lista.cantos}&nome=${encodeURIComponent(lista.nome)}&publica=${lista.publica}&listaId=${lista.id}`
}

function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function confirmarExcluir(lista: any) { listaParaExcluir.value = lista }

async function excluir() {
  if (!listaParaExcluir.value) return
  await $fetch(`/api/listas/${listaParaExcluir.value.id}`, { method: 'DELETE' })
  listaParaExcluir.value = null
  toast.value = '✓ Lista excluída.'
  setTimeout(() => { toast.value = '' }, 2000)
  await carregar()
}
</script>

<style scoped>
.listas-admin-page { max-width: 900px; }
.page-header { margin-bottom: 1.5rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0; }
.listas-tabela { padding: 0; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; padding: 0.5rem 0.75rem; font-size: 0.68rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); border-bottom: 1px solid var(--border-color); background: var(--bg-secondary); white-space: nowrap; }
td { padding: 0.6rem 0.75rem; border-bottom: 1px solid var(--border-color); font-size: 0.875rem; vertical-align: middle; }
tr:last-child td { border-bottom: none; }
tr:hover td { background: var(--bg-hover); }
.td-nome { font-weight: 500; }
.td-meta { color: var(--text-secondary); font-size: 0.8rem; }
.td-acoes { display: flex; gap: 0.25rem; }
.btn-icon { background: none; border: 1px solid var(--border-color); border-radius: var(--radius-sm); width: 1.875rem; height: 1.875rem; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 0.875rem; transition: all 0.15s; text-decoration: none; }
.btn-icon:hover { background: var(--bg-hover); }
.btn-icon-danger:hover { background: #fdf0f0; border-color: var(--color-danger); }
.badge-publica { padding: 0.2rem 0.5rem; background: #f0faf4; color: #166534; border-radius: 4px; font-size: 0.7rem; font-weight: 600; }
.badge-privada { padding: 0.2rem 0.5rem; background: var(--bg-hover); color: var(--text-muted); border-radius: 4px; font-size: 0.7rem; font-weight: 600; }
.loading-state, .empty-state { text-align: center; padding: 3rem; color: var(--text-muted); }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 500; display: flex; align-items: center; justify-content: center; }
.modal-box { background: var(--bg-primary); border-radius: var(--radius-lg); padding: 2rem; max-width: 400px; width: 90%; box-shadow: var(--shadow-lg); }
.modal-box h3 { margin: 0 0 0.75rem; font-family: var(--font-display); }
.modal-box p { font-size: 0.875rem; color: var(--text-secondary); margin: 0 0 1.5rem; }
.modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
.toast { position: fixed; bottom: 1.5rem; right: 1.5rem; background: #1a1814; color: white; padding: 0.75rem 1.25rem; border-radius: var(--radius-md); font-size: 0.875rem; z-index: 1000; }
</style>
