<template>
  <div v-if="verificando" class="auth-loading">
    <div class="auth-loading-inner">
      <span class="auth-loading-icon"><Icon name="mdi:music-note" /></span>
      <span class="auth-loading-text">Carregando...</span>
    </div>
  </div>

  <div v-else class="admin-layout">
    <!-- Overlay mobile -->
    <div v-if="sidebarAberta" class="sidebar-overlay" @click="sidebarAberta = false" />

    <!-- Sidebar -->
    <aside class="admin-sidebar" :class="{ open: sidebarAberta }">
      <div class="sidebar-logo">
        <NuxtLink to="/admin" class="logo-link" @click="sidebarAberta = false">
          <img src="/icon.webp" alt="Canto Sacro" class="logo-icon">
          <span class="logo-text">Cantos<br><small>Litúrgicos</small></span>
        </NuxtLink>
      </div>

      <nav class="sidebar-nav">
        <NuxtLink to="/admin" class="nav-item" exact-active-class="active" @click="sidebarAberta = false">
          <Icon name="mdi:view-dashboard-outline" class="nav-icon" />
          <span>Dashboard</span>
        </NuxtLink>
        <NuxtLink to="/admin/cantos" class="nav-item" active-class="active" @click="sidebarAberta = false">
          <Icon name="mdi:music-note" class="nav-icon" />
          <span>Cantos</span>
        </NuxtLink>
        <NuxtLink to="/admin/listas" class="nav-item" active-class="active" @click="sidebarAberta = false">
          <Icon name="mdi:format-list-bulleted" class="nav-icon" />
          <span>Listas</span>
        </NuxtLink>
        <NuxtLink to="/admin/dias" class="nav-item" active-class="active" @click="sidebarAberta = false">
          <Icon name="mdi:calendar-text-outline" class="nav-icon" />
          <span>Dias Litúrgicos</span>
        </NuxtLink>
        <NuxtLink to="/admin/calendario" class="nav-item" active-class="active" @click="sidebarAberta = false">
          <Icon name="mdi:calendar-month" class="nav-icon" />
          <span>Calendário Anual</span>
        </NuxtLink>
        <NuxtLink to="/admin/backup" class="nav-item" active-class="active" @click="sidebarAberta = false">
          <Icon name="mdi:database-outline" class="nav-icon" />
          <span>Backup</span>
        </NuxtLink>
        <NuxtLink to="/admin/drive" class="nav-item" active-class="active" @click="sidebarAberta = false">
          <Icon name="mdi:folder-outline" class="nav-icon" />
          <span>Drive</span>
        </NuxtLink>
      </nav>
    </aside>

    <!-- Main -->
    <div class="admin-body">
      <!-- Top bar -->
      <header class="admin-topbar">
        <div class="topbar-left">
          <button class="hamburger" @click="sidebarAberta = !sidebarAberta"><Icon name="mdi:menu" /></button>
          <NuxtLink to="/" class="topbar-item topbar-logo">
            <img src="/icon.webp" alt="Canto Sacro" class="topbar-logo-img">
            Canto Sacro
          </NuxtLink>
        </div>
        <div class="topbar-right">
          <span class="topbar-user">{{ user?.name }}</span>
          <button class="btn btn-secondary btn-sm" @click="logout">Sair</button>
        </div>
      </header>

      <main class="admin-main">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
const { user, logout, fetchUser } = useAuth()
const verificando = ref(true)
const sidebarAberta = ref(false)

onMounted(async () => {
  await fetchUser()
  if (!user.value) {
    await navigateTo('/admin/login')
  } else {
    verificando.value = false
  }
})

useHead({
  titleTemplate: (titleChunk) => {
    return titleChunk
      ? `${titleChunk} • CS Admin`
      : 'CS Admin'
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
/* Loading de verificação */
.auth-loading {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-secondary);
}
.auth-loading-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  color: var(--text-muted);
}
.auth-loading-icon { font-size: 2rem; }
.auth-loading-text { font-size: 0.875rem; }

/* Layout */
.admin-layout {
  display: flex;
  min-height: 100vh;
}

/* Sidebar */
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
  z-index: 200;
  transition: left 0.25s ease;
}

.sidebar-logo {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
}
.logo-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
}
.logo-icon {
  width: 60px;
  height: 60px;
  object-fit: contain;
}
.logo-text {
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--color-primary);
}
.logo-text small { font-weight: 400; font-size: 0.75rem; color: var(--text-muted); }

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
.nav-item:hover { background: var(--bg-hover); color: var(--text-primary); text-decoration: none; }
.nav-item.active { background: var(--color-primary-soft); color: var(--color-primary); }
.nav-icon { font-size: 1rem; width: 1.25rem; text-align: center; }

/* Overlay mobile */
.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  z-index: 150;
}

/* Body (topbar + main) */
.admin-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 240px;
  min-height: 100vh;
}

/* Top bar */
.admin-topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  gap: 1rem;
}
.topbar-left { display: flex; align-items: center; gap: 0.875rem; }
.topbar-right { display: flex; align-items: center; gap: 0.75rem; }

.hamburger {
  display: none;
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  color: var(--text-secondary);
  padding: 0.25rem;
}

.topbar-user {
  font-size: 0.8rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160px;
}

.admin-main { flex: 1; padding: 2rem; }

/* ── MOBILE ── */
@media (max-width: 768px) {
  .admin-sidebar {
    left: -240px;
  }
  .admin-sidebar.open {
    left: 0;
    box-shadow: var(--shadow-lg);
  }
  .admin-body {
    margin-left: 0;
  }
  .hamburger {
    display: flex;
  }
  .admin-main {
    padding: 1rem;
  }
}
</style>
