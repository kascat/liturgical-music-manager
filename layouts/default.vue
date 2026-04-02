<template>
  <div class="public-layout">
    <header class="public-topbar">
      <div class="topbar-content">
        <NuxtLink to="/" class="topbar-logo">🎵 Cantos Litúrgicos</NuxtLink>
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
</script>

<style scoped>
.public-layout { min-height: 100vh; background: var(--bg-secondary); }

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
}
.topbar-logo {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--color-primary);
  text-decoration: none;
}
.topbar-logo:hover { text-decoration: none; opacity: 0.85; }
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
