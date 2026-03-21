<template>
  <div class="admin-layout">
    <!-- Sidebar -->
    <aside class="admin-sidebar">
      <div class="sidebar-logo">
        <NuxtLink to="/" class="logo-link">
          <span class="logo-icon">🎵</span>
          <span class="logo-text">Cantos<br><small>Litúrgicos</small></span>
        </NuxtLink>
      </div>

      <nav class="sidebar-nav">
        <NuxtLink to="/admin" class="nav-item" exact-active-class="active">
          <span class="nav-icon">📊</span>
          <span>Dashboard</span>
        </NuxtLink>
        <NuxtLink to="/admin/cantos" class="nav-item" active-class="active">
          <span class="nav-icon">🎵</span>
          <span>Cantos</span>
        </NuxtLink>
        <NuxtLink to="/admin/dias" class="nav-item" active-class="active">
          <span class="nav-icon">📅</span>
          <span>Dias Litúrgicos</span>
        </NuxtLink>
        <NuxtLink to="/admin/destaques" class="nav-item" active-class="active">
          <span class="nav-icon">⭐</span>
          <span>Destaques</span>
        </NuxtLink>
        <NuxtLink to="/admin/backup" class="nav-item" active-class="active">
          <span class="nav-icon">💾</span>
          <span>Backup</span>
        </NuxtLink>
      </nav>

      <div class="sidebar-footer">
        <div class="user-info">
          <span class="user-name">{{ user?.name }}</span>
          <button class="logout-btn" @click="logout">Sair</button>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="admin-main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const { user, logout, fetchUser } = useAuth()

onMounted(async () => {
  await fetchUser()
  if (!user.value) {
    await navigateTo('/admin/login')
  }
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg-secondary);
}

.admin-sidebar {
  width: 240px;
  min-height: 100vh;
  background: var(--bg-primary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
}

.sidebar-logo {
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.logo-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: var(--text-primary);
}

.logo-icon {
  font-size: 1.5rem;
}

.logo-text {
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--color-primary);
}

.logo-text small {
  font-weight: 400;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0.875rem;
  border-radius: 8px;
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.15s;
}

.nav-item:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.nav-item.active {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.nav-icon {
  font-size: 1rem;
  width: 1.25rem;
  text-align: center;
}

.sidebar-footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--border-color);
}

.user-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.user-name {
  font-size: 0.8rem;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.logout-btn {
  font-size: 0.75rem;
  color: var(--text-muted);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  transition: all 0.15s;
}

.logout-btn:hover {
  background: var(--bg-hover);
  color: var(--color-danger);
}

.admin-main {
  flex: 1;
  margin-left: 240px;
  padding: 2rem;
  min-height: 100vh;
}
</style>
