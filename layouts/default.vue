<template>
  <div class="public-layout">
    <header class="public-topbar">
      <div class="topbar-content">
        <NuxtLink to="/" class="topbar-logo" @click="fecharMenu">
          <img src="/icon.webp" alt="Canto Sacro" class="topbar-logo-img">
          <span class="logo-texto">Canto Sacro</span>
        </NuxtLink>

        <button class="topbar-toggle" type="button" :aria-label="menuAberto ? 'Fechar menu' : 'Abrir menu'" @click="menuAberto = !menuAberto">
          <Icon :name="menuAberto ? 'mdi:close' : 'mdi:menu'" />
        </button>

        <nav class="topbar-nav" :class="{ aberto: menuAberto }">
          <NuxtLink to="/calendario" class="nav-item" @click="fecharMenu">
            <Icon name="mdi:calendar-month-outline" /> Calendário
          </NuxtLink>

          <div class="nav-grupo">
            <button class="nav-item nav-item-toggle" type="button" :aria-expanded="grupoAberto === 'cantos'" @click="toggleGrupo('cantos')">
              <Icon name="mdi:music-note-outline" />
              <span>Cantos</span>
              <Icon class="nav-chevron" :name="grupoAberto === 'cantos' ? 'mdi:chevron-up' : 'mdi:chevron-down'" />
            </button>
            <div v-if="grupoAberto === 'cantos'" class="nav-submenu">
              <NuxtLink to="/cantos" class="nav-subitem" @click="fecharMenu">
                <Icon name="mdi:music-note" /> Buscar cantos
              </NuxtLink>
              <NuxtLink to="/listas" class="nav-subitem" @click="fecharMenu">
                <Icon name="mdi:format-list-bulleted" /> Listas de cantos
              </NuxtLink>
            </div>
          </div>

          <NuxtLink to="/admin" class="btn btn-ghost btn-ghost-primary btn-sm entrar-btn" @click="fecharMenu">
            <Icon name="mdi:account-circle-outline" /> Entrar
          </NuxtLink>
        </nav>
      </div>
    </header>
    <slot />
  </div>
</template>

<script setup lang="ts">
const { fetchUser } = useAuth()
const menuAberto = ref(false)
const grupoAberto = ref<string | null>(null)

function toggleGrupo(nome: string) {
  grupoAberto.value = grupoAberto.value === nome ? null : nome
}

function fecharMenu() {
  menuAberto.value = false
  grupoAberto.value = null
}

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
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 1.25rem;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.topbar-logo { display: flex; align-items: center; gap: 0.5rem; text-decoration: none; }
.topbar-logo:hover { text-decoration: none; }
.topbar-logo-img { width: 30px; height: 30px; object-fit: contain; }
.logo-texto { font-family: var(--font-display); font-size: 1.05rem; font-weight: 700; color: var(--color-primary); }

.topbar-nav { display: flex; align-items: center; gap: 0.25rem; }

.nav-grupo { position: relative; }
.nav-item {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  background: none;
  border: none;
  cursor: pointer;
  font-family: var(--font-body);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--text-secondary);
  padding: 0.4rem 0.6rem;
  border-radius: var(--radius-sm);
  text-decoration: none;
}
.nav-item:hover { background: var(--bg-hover); color: var(--text-primary); text-decoration: none; }

.nav-submenu {
  position: absolute;
  top: calc(100% + 0.35rem);
  right: 0;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  padding: 0.35rem;
  min-width: 200px;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  z-index: 60;
}
.nav-subitem { display: flex; align-items: center; gap: 0.4rem; padding: 0.45rem 0.6rem; border-radius: var(--radius-sm); font-size: 0.82rem; color: var(--text-secondary); text-decoration: none; }
.nav-subitem:hover { background: var(--bg-hover); color: var(--text-primary); text-decoration: none; }

.entrar-btn { font-size: 0.8rem; }

.topbar-toggle { display: none; background: none; border: none; cursor: pointer; color: var(--text-secondary); font-size: 1.3rem; padding: 0.25rem; }

@media (max-width: 700px) {
  .topbar-toggle { display: inline-flex; }
  .topbar-nav {
    position: absolute;
    top: 54px;
    left: 0;
    right: 0;
    background: var(--bg-primary);
    border-bottom: 1px solid var(--border-color);
    box-shadow: var(--shadow-md);
    flex-direction: column;
    align-items: stretch;
    padding: 0.75rem 1.25rem;
    gap: 0.5rem;
    display: none;
  }
  .topbar-nav.aberto { display: flex; }
  .nav-grupo { position: static; width: 100%; }
  .nav-item { width: 100%; justify-content: flex-start; gap: 0.5rem; padding: 0.6rem; }
  .nav-chevron { margin-left: auto; }
  .nav-submenu { position: static; width: 100%; box-shadow: none; border: none; padding: 0.1rem 0 0.1rem 0.6rem; min-width: 0; }
  .nav-subitem { padding: 0.5rem 0.6rem; }
  .entrar-btn { width: 100%; justify-content: flex-start; }
}
</style>
