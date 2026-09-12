<template>
  <div class="calendario-page">
    <div class="page-header">
      <h1>Calendário Litúrgico</h1>
    </div>
    <p class="calendario-desc">Toque em um dia para ver as sugestões de cantos.</p>

    <div class="calendario-layout">
      <div class="calendario-wrap">
        <CalendarioMensal @selecionar="irParaDia" @carregado="onCarregado" />
      </div>

      <aside class="calendario-side">
        <div class="side-card">
          <h3 class="side-titulo">{{ tituloMes || 'Dias do mês' }}</h3>
          <div class="dias-lista">
            <button
              v-for="d in diasLista"
              :key="d.dataStr"
              type="button"
              class="dia-lista-item"
              :class="{ destaque: d.isDestaque }"
              @click="irParaDia(d.dataStr)"
            >
              <span class="dia-lista-data">{{ d.label }}</span>
              <span class="dia-lista-nome">{{ d.nome || '—' }}</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Calendário Litúrgico' })

const mesDados = ref<{ ano: number; mes: number; dados: Record<string, any> } | null>(null)

function irParaDia(dataStr: string) { navigateTo(`/dia/${dataStr}`) }

function onCarregado(payload: { ano: number; mes: number; dados: Record<string, any> }) {
  mesDados.value = payload
}

const tituloMes = computed(() => {
  if (!mesDados.value) return ''
  const d = new Date(mesDados.value.ano, mesDados.value.mes - 1, 1)
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
})

const diasLista = computed(() => {
  const p = mesDados.value
  if (!p) return []
  const total = new Date(p.ano, p.mes, 0).getDate()
  return Array.from({ length: total }, (_, i) => {
    const n = i + 1
    const dataStr = `${p.ano}-${String(p.mes).padStart(2, '0')}-${String(n).padStart(2, '0')}`
    const info = p.dados[dataStr] || {}
    const d = new Date(p.ano, p.mes - 1, n)
    return {
      dataStr,
      label: d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }),
      nome: info.nome || '',
      isDestaque: info.isDestaque || false,
    }
  })
})
</script>

<style scoped>
.calendario-page { max-width: 1100px; margin: 0 auto; padding: 1.5rem 1rem 3rem; }
.calendario-desc { font-size: 0.85rem; color: var(--text-muted); margin: 0 0 1rem; }

.calendario-layout { display: grid; grid-template-columns: minmax(0, 480px) minmax(0, 1fr); gap: 1.5rem; align-items: start; }
.calendario-wrap { max-width: 480px; margin: 0 auto; }

.calendario-side { min-width: 0; }
.side-card { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1rem; }
.side-titulo { font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.6rem; color: var(--text-secondary); text-transform: capitalize; }

.dias-lista { display: flex; flex-direction: column; gap: 0.15rem; }
.dia-lista-item { display: flex; align-items: baseline; gap: 0.6rem; width: 100%; text-align: left; background: none; border: none; border-radius: var(--radius-sm); padding: 0.35rem 0.5rem; cursor: pointer; }
.dia-lista-item:hover { background: var(--bg-hover); }
.dia-lista-data { flex-shrink: 0; min-width: 4.2rem; font-size: 0.72rem; color: var(--text-muted); text-transform: capitalize; }
.dia-lista-nome { flex: 1; min-width: 0; font-size: 0.82rem; color: var(--text-secondary); line-height: 1.3; }
.dia-lista-item.destaque .dia-lista-nome { color: var(--text-primary); font-weight: 600; }

@media (max-width: 900px) {
  .calendario-layout { display: block; }
  .calendario-side { margin-top: 1rem; }
}
</style>
