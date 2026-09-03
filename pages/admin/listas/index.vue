<template>
  <div class="listas-admin-page">
    <div class="page-header">
      <h1>Listas de cantos</h1>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>

    <div v-else-if="!listas.length" class="empty-state card">
      Nenhuma lista cadastrada ainda.
    </div>

    <div v-else class="listas-tabela card data-table">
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
                <NuxtLink :to="urlLista(lista)" target="_blank" class="btn-icon" title="Acessar lista"><Icon name="mdi:link-variant" /></NuxtLink>
                <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(lista)"><Icon name="mdi:delete-outline" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Confirmar exclusão -->
    <ConfirmDialog
      v-if="listaParaExcluir"
      :title="'Excluir lista?'"
      :message="`Tem certeza que deseja excluir <strong>${listaParaExcluir.nome}</strong>?`"
      :confirm-text="'Excluir'"
      :cancel-text="'Cancelar'"
      @cancel="listaParaExcluir = null"
      @confirm="excluir"
    />

    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import ConfirmDialog from '~/components/ConfirmDialog.vue'
import Toast from '~/components/Toast.vue'
definePageMeta({ layout: 'admin' })
onMounted(carregar)
useHead({ title: 'Listas' })

const loading = ref(true)
const listas = ref<any[]>([])
const listaParaExcluir = ref<any>(null)
const { toast, mostrarToast } = useAppToast()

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
  mostrarToast('✓ Lista excluída.')
  await carregar()
}
</script>

<style scoped>
.listas-admin-page { max-width: 900px; }
.listas-tabela { min-width: 620px; }
</style>
