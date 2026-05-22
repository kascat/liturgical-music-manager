<template>
  <div class="listas-page">
    <div class="page-header">
      <h1>Listas de cantos</h1>
      <p class="page-desc">Listas de cantos para celebrações ou momentos específicos.</p>
    </div>

    <div v-if="pending" class="loading-state">Carregando listas...</div>

    <div v-else-if="!listas?.length" class="empty-state">
      Nenhuma lista pública disponível ainda.
    </div>

    <div v-else class="listas-grid">
      <NuxtLink
        v-for="lista in listas"
        :key="lista.id"
        :to="urlLista(lista)"
        class="lista-card"
      >
        <div class="lista-nome">{{ lista.nome }}</div>
        <div class="lista-meta">
          <span class="lista-autor">{{ lista.user?.name }}</span>
          <span class="lista-data">{{ formatarData(lista.updatedAt) }}</span>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Listas de cantos' })

const { data: listas, pending } = await useFetch<any[]>('/api/listas', { query: { publica: 'true' } })

function urlLista(lista: any) {
  return `/imprimir?cantos=${lista.cantos}&nome=${encodeURIComponent(lista.nome)}&publica=${lista.publica}&listaId=${lista.id}`
}

function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>

<style scoped>
.listas-page { max-width: 680px; margin: 0 auto; padding: 1.5rem 1rem; }
.page-header { margin-bottom: 1.75rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0 0 0.4rem; }
.page-desc { font-size: 0.875rem; color: var(--text-muted); margin: 0; }

.listas-grid { display: flex; flex-direction: column; gap: 0.6rem; }

.lista-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 1rem 1.25rem;
  text-decoration: none;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  transition: all 0.15s;
}
.lista-card:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); text-decoration: none; }

.lista-nome { font-size: 1rem; font-weight: 600; font-family: var(--font-display); }
.lista-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 0.15rem; flex-shrink: 0; }
.lista-autor { font-size: 0.75rem; color: var(--text-muted); }
.lista-data { font-size: 0.72rem; color: var(--text-muted); }

.loading-state, .empty-state { text-align: center; padding: 3rem; color: var(--text-muted); font-size: 0.875rem; }
</style>
