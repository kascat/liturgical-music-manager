<template>
  <div class="public-layout">
    <header class="public-topbar">
      <div class="topbar-content">
        <NuxtLink to="/" class="topbar-item topbar-logo">
          <img src="/icon.webp" alt="Canto Sacro" class="topbar-logo-img">
          Canto Sacro
        </NuxtLink>
        <NuxtLink to="/listas" class="topbar-item">Listas de cantos</NuxtLink>
        <NuxtLink to="/admin" class="admin-link">Admin</NuxtLink>
      </div>
    </header>
    <slot />
  </div>
</template>

<script setup lang="ts">
const { fetchUser } = useAuth()

onMounted(async () => {
  await fetchUser()
})

useHead({
  titleTemplate: (titleChunk) => {
    return titleChunk
      ? `${titleChunk} • Canto Sacro`
      : 'Canto Sacro'
  },
  meta: [
    {
      name: 'description',
      content: 'Sistema de organização de cantos litúrgicos católicos',
    },
  ],
  link: [
    {
      rel: 'icon',
      href: '/icon.webp',
    },
  ],
})
</script>

<style scoped>
.public-layout { min-height: 100vh; }

.public-topbar {
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 50;
}
.topbar-content {
  max-width: 680px;
  margin: 0 auto;
  padding: 0.875rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.admin-link {
  font-size: 0.8rem;
  color: var(--text-muted);
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  text-decoration: none;
}
.admin-link:hover { background: var(--bg-hover); text-decoration: none; }
</style>
