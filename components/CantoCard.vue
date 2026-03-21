<template>
  <div class="canto-card" :class="{ expanded: isExpanded }">
    <div class="canto-header" @click="isExpanded = !isExpanded">
      <div class="canto-info">
        <h4 class="canto-nome">{{ canto.nome }}</h4>
        <div class="canto-meta">
          <span v-if="artistas.length" class="artistas">{{ artistas.join(', ') }}</span>
          <span v-for="ano in anos" :key="ano" class="tag tag-ano">{{ ano }}</span>
        </div>
      </div>
      <div class="canto-actions-row">
        <!-- Links rápidos -->
        <a
          v-for="link in canto.links"
          :key="link.id"
          :href="link.url"
          target="_blank"
          class="link-btn"
          :class="`link-${link.tipo.toLowerCase()}`"
          :title="link.descricao || link.tipo"
          @click.stop
        >
          {{ linkIcon(link.tipo) }}
        </a>
        <span class="expand-icon">{{ isExpanded ? '▲' : '▼' }}</span>
      </div>
    </div>

    <!-- Cifra expandida -->
    <div v-if="isExpanded && canto.cifra" class="canto-cifra">
      <pre class="cifra" v-html="cifraRenderizada" />
    </div>

    <div v-if="isExpanded && !canto.cifra" class="sem-cifra">
      Cifra não cadastrada.
    </div>

    <!-- Fonte bíblica -->
    <div v-if="isExpanded && canto.fonteBiblica" class="fonte-biblica">
      <span class="fonte-label">📖</span>
      <span>{{ canto.fonteBiblica }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { renderCifra } from '~/composables/useCifra'

interface Link {
  id: number
  url: string
  tipo: string
  descricao: string | null
}

interface Canto {
  id: number
  nome: string
  artistas: string
  anos: string
  cifra: string | null
  fonteBiblica?: string | null
  links: Link[]
}

const props = defineProps<{ canto: Canto }>()
const isExpanded = ref(false)

const artistas = computed(() => {
  try { return JSON.parse(props.canto.artistas) as string[] } catch { return [] }
})

const anos = computed(() => {
  try { return JSON.parse(props.canto.anos) as string[] } catch { return [] }
})

const cifraRenderizada = computed(() =>
  props.canto.cifra ? renderCifra(props.canto.cifra) : ''
)

function linkIcon(tipo: string) {
  const icons: Record<string, string> = {
    Cifra: '🎸', Partitura: '📄', Audio: '🔊', Video: '▶️',
  }
  return icons[tipo] || '🔗'
}
</script>

<style scoped>
.canto-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: box-shadow 0.15s;
}
.canto-card.expanded {
  box-shadow: var(--shadow-md);
}

.canto-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 1rem;
  cursor: pointer;
  gap: 1rem;
}
.canto-header:hover { background: var(--bg-hover); }

.canto-info { flex: 1; min-width: 0; }

.canto-nome {
  font-family: var(--font-display);
  font-size: 1.05rem;
  margin: 0 0 0.2rem;
  color: var(--text-primary);
}

.canto-meta {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.artistas {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.tag {
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 600;
}
.tag-ano {
  background: #e8f0fe;
  color: #1a56db;
}

.canto-actions-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex-shrink: 0;
}

.link-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.875rem;
  height: 1.875rem;
  border-radius: 6px;
  font-size: 0.9rem;
  text-decoration: none;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  transition: all 0.15s;
}
.link-btn:hover { background: var(--bg-hover); transform: scale(1.1); }

.expand-icon {
  font-size: 0.65rem;
  color: var(--text-muted);
  padding: 0 0.25rem;
}

.canto-cifra {
  border-top: 1px solid var(--border-color);
  padding: 1rem;
  overflow-x: auto;
}

.sem-cifra {
  border-top: 1px solid var(--border-color);
  padding: 0.875rem 1rem;
  color: var(--text-muted);
  font-size: 0.8rem;
  font-style: italic;
}

.fonte-biblica {
  border-top: 1px solid var(--border-color);
  padding: 0.6rem 1rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
  display: flex;
  gap: 0.5rem;
}
</style>
