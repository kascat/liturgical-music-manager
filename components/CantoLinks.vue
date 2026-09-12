<template>
  <div class="canto-links">
    <section v-for="grupo in grupos" :key="grupo.tipo" class="links-grupo">
      <h3 class="links-grupo-titulo">
        <Icon :name="linkTipoIcon(grupo.tipo)" />
        <span>{{ grupo.tipo }}</span>
      </h3>
      <ul class="links-lista">
        <li v-for="link in grupo.links" :key="link.id" class="link-item">
          <a class="link-primaria" :href="link.url" target="_blank" rel="noopener" :title="link.url">
            <span class="link-nome">{{ link.descricao || link.tipo }}</span>
            <span class="link-url">{{ link.url }}</span>
          </a>
          <div class="link-acoes">
            <button
              v-if="podeBaixar(link)"
              type="button"
              class="link-btn"
              title="Baixar áudio"
              :disabled="baixando(link)"
              @click.prevent="$emit('download', link)"
            >
              <Icon :name="baixando(link) ? 'mdi:progress-clock' : 'mdi:download'" />
            </button>
            <a class="link-btn" :href="link.url" target="_blank" rel="noopener" title="Abrir link">
              <Icon name="mdi:open-in-new" />
            </a>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { LINK_TIPOS, linkTipoIcon } from '~/constants/links'

const props = defineProps<{
  links: any[]
  downloading: Record<number, boolean | undefined>
}>()

defineEmits<{ download: [link: any] }>()

const grupos = computed(() => {
  const mapa: Record<string, any[]> = {}
  for (const link of props.links || []) {
    const tipo = link.tipo || 'Outros'
    if (!mapa[tipo]) mapa[tipo] = []
    mapa[tipo].push(link)
  }
  const ordem = [...LINK_TIPOS as readonly string[], 'Outros']
  return Object.keys(mapa)
    .sort((a, b) => {
      const ia = ordem.indexOf(a)
      const ib = ordem.indexOf(b)
      if (ia === -1 && ib === -1) return a.localeCompare(b)
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    })
    .map((tipo) => ({ tipo, links: mapa[tipo] }))
})

function isYouTube(url: string) {
  return url.includes('youtube.com') || url.includes('youtu.be')
}

function podeBaixar(link: any) {
  return ['Audio', 'Video'].includes(link.tipo) && link.url && !isYouTube(link.url)
}

function baixando(link: any) {
  return (props.downloading?.[link.id] ?? false) || Object.values(props.downloading || {}).some(Boolean)
}
</script>

<style scoped>
.canto-links { display: flex; flex-direction: column; gap: 1rem; }

.links-grupo-titulo {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-display);
  font-size: 0.9rem;
  margin: 0 0 0.5rem;
  color: var(--text-secondary);
}

.links-lista { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.35rem; }

.link-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-primary);
}
.link-item:hover { background: var(--bg-hover); }

.link-primaria {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
  text-decoration: none;
  color: inherit;
}
.link-primaria:hover { text-decoration: none; }
.link-nome {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.link-url {
  font-size: 0.72rem;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.link-acoes { display: flex; align-items: center; gap: 0.15rem; flex-shrink: 0; }
.link-btn {
  width: 1.9rem;
  height: 1.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 999px;
  color: var(--text-secondary);
  cursor: pointer;
  text-decoration: none;
  font-size: 1.05rem;
}
.link-btn:hover { background: var(--color-primary-soft); color: var(--color-primary); text-decoration: none; }
.link-btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
