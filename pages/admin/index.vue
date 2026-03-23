<template>
  <div class="dashboard">
    <div class="page-header">
      <h1>Dashboard</h1>
      <NuxtLink to="/" target="_blank" class="btn btn-secondary btn-sm">
        Ver site ↗
      </NuxtLink>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">🎵</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.totalCantos }}</div>
          <div class="stat-label">Cantos</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📝</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.rascunhos }}</div>
          <div class="stat-label">Pendentes</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📅</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.totalDias }}</div>
          <div class="stat-label">Dias litúrgicos</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">⭐</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.destaques }}</div>
          <div class="stat-label">Em destaque</div>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <h2>Ações rápidas</h2>
      <div class="actions-grid">
        <NuxtLink to="/admin/cantos/novo" class="action-card">
          <span class="action-icon">➕</span>
          <span>Novo canto</span>
        </NuxtLink>
        <NuxtLink to="/admin/cantos?rascunho=true" class="action-card">
          <span class="action-icon">📝</span>
          <span>Ver pendentes</span>
        </NuxtLink>
        <NuxtLink to="/admin/dias" class="action-card">
          <span class="action-icon">📅</span>
          <span>Dias litúrgicos</span>
        </NuxtLink>
        <NuxtLink to="/admin/destaques" class="action-card">
          <span class="action-icon">⭐</span>
          <span>Destaques</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const stats = ref({ totalCantos: 0, rascunhos: 0, totalDias: 0, destaques: 0 })

onMounted(async () => {
  const [cantos, dias, destaques] = await Promise.all([
    $fetch<{ id: number; rascunho: boolean }[]>('/api/cantos'),
    $fetch<{ id: number }[]>('/api/dias'),
    $fetch<{ id: number }[]>('/api/destaques'),
  ])
  stats.value = {
    totalCantos: cantos?.cantos?.length,
    rascunhos: cantos?.cantos?.filter((c) => c.rascunho).length,
    totalDias: dias.length,
    destaques: destaques.length,
  }
})

useHead({ title: 'Dashboard — Admin' })
</script>

<style scoped>
.dashboard { max-width: 900px; }

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
}
.page-header h1 {
  font-family: var(--font-display);
  font-size: 1.75rem;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 1rem;
  margin-bottom: 2.5rem;
}

.stat-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: var(--shadow-sm);
}
.stat-icon { font-size: 1.75rem; }
.stat-value { font-size: 1.75rem; font-weight: 700; line-height: 1; color: var(--color-primary); }
.stat-label { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.2rem; }

.quick-actions h2 {
  font-family: var(--font-display);
  font-size: 1.1rem;
  margin: 0 0 1rem;
  color: var(--text-secondary);
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 0.75rem;
}

.action-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  color: var(--text-primary);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.15s;
}
.action-card:hover {
  background: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary);
  text-decoration: none;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}
.action-icon { font-size: 1.5rem; }
</style>
