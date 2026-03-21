<template>
  <div class="home-layout">
    <header class="home-header">
      <div class="header-content">
        <h1 class="site-title">🎵 Cantos Litúrgicos</h1>
        <NuxtLink to="/admin" class="admin-link">Admin</NuxtLink>
      </div>
    </header>

    <!-- Calendário -->
    <section class="calendario-section">
      <div class="calendario-nav">
        <button class="nav-btn" @click="mesAnterior">‹</button>
        <h2 class="mes-titulo">{{ tituloMes }}</h2>
        <button class="nav-btn" @click="proximoMes">›</button>
      </div>

      <div class="calendario-grid">
        <div v-for="d in ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']" :key="d" class="dia-semana-header">{{ d }}</div>
        <div v-for="n in offsetDias" :key="`off-${n}`" class="dia-vazio" />
        <button
          v-for="dia in diasDoMes"
          :key="dia.numero"
          class="dia-btn"
          :class="[
            `tempo-${dadosDia(dia.dataStr)?.tempo || 'tempo_comum'}`,
            { 'hoje': dia.dataStr === dataHoje },
            { 'selecionado': diaSelecionado === dia.dataStr },
          ]"
          @click="selecionarDia(dia.dataStr)"
        >
          <span
            class="dia-numero"
            :class="{ 'dia-destaque-num': dadosDia(dia.dataStr)?.isDestaque }"
          >{{ dia.numero }}</span>
        </button>
      </div>

      <div v-if="loadingMes" class="calendario-loading">Carregando...</div>
    </section>

    <!-- Legenda -->
    <div class="legenda">
      <span v-for="t in tempos" :key="t.valor" class="legenda-item" :class="`tempo-${t.valor}`">{{ t.label }}</span>
    </div>

    <!-- Destaques próximos 30 dias -->
    <section class="destaques-section">
      <h2 class="destaques-titulo">📌 Próximos dias</h2>
      <div v-if="loadingDestaques" class="loading-state">Carregando...</div>
      <div v-else-if="!destaques?.length" class="destaques-empty">Nenhum destaque nos próximos 30 dias.</div>
      <div v-else class="destaques-lista">
        <NuxtLink
          v-for="d in destaques"
          :key="d.id"
          :to="`/dia/${d.data}`"
          class="destaque-card"
        >
          <div class="destaque-img-wrap">
            <img v-if="d.imagemUrl" :src="d.imagemUrl" :alt="d.nome" class="destaque-img" />
            <div v-else class="destaque-img-default">
              <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" width="32" height="32">
                <rect x="18" y="4" width="4" height="32" rx="2" fill="currentColor"/>
                <rect x="8" y="10" width="24" height="4" rx="2" fill="currentColor"/>
              </svg>
            </div>
          </div>
          <div class="destaque-info">
            <span class="destaque-nome">{{ d.nome }}</span>
            <span class="destaque-data">{{ formatarData(d.data) }}</span>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
// Fix timezone UTC-3
function hojeLocal(): string {
  const now = new Date()
  const offset = -3 * 60
  const local = new Date(now.getTime() + (offset - now.getTimezoneOffset()) * 60000)
  return local.toISOString().split('T')[0]
}

const dataHoje = hojeLocal()
const hoje = new Date(dataHoje + 'T00:00:00')

const anoAtual = ref(hoje.getFullYear())
const mesAtual = ref(hoje.getMonth() + 1)
const diaSelecionado = ref<string | null>(null)
const loadingMes = ref(false)
const dadosMes = ref<Record<string, { tempo: string; isDestaque: boolean }>>({})

const { data: destaques, pending: loadingDestaques } = await useFetch('/api/destaques/proximos')

const tituloMes = computed(() => {
  const d = new Date(anoAtual.value, mesAtual.value - 1, 1)
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
})

const diasDoMes = computed(() => {
  const total = new Date(anoAtual.value, mesAtual.value, 0).getDate()
  return Array.from({ length: total }, (_, i) => {
    const n = i + 1
    const dataStr = `${anoAtual.value}-${String(mesAtual.value).padStart(2, '0')}-${String(n).padStart(2, '0')}`
    return { numero: n, dataStr }
  })
})

const offsetDias = computed(() => new Date(anoAtual.value, mesAtual.value - 1, 1).getDay())

function dadosDia(dataStr: string) { return dadosMes.value[dataStr] }

async function carregarMes() {
  loadingMes.value = true
  try {
    dadosMes.value = await $fetch('/api/calendario/mes', { query: { ano: anoAtual.value, mes: mesAtual.value } })
  } finally { loadingMes.value = false }
}

function mesAnterior() {
  if (mesAtual.value === 1) { mesAtual.value = 12; anoAtual.value-- } else { mesAtual.value-- }
  carregarMes()
}
function proximoMes() {
  if (mesAtual.value === 12) { mesAtual.value = 1; anoAtual.value++ } else { mesAtual.value++ }
  carregarMes()
}
function selecionarDia(dataStr: string) { diaSelecionado.value = dataStr; navigateTo(`/dia/${dataStr}`) }

function formatarData(data: string) {
  const d = new Date(data + 'T00:00:00')
  return d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })
}

const tempos = [
  { valor: 'advento', label: 'Advento' },
  { valor: 'natal', label: 'Natal' },
  { valor: 'quaresma', label: 'Quaresma' },
  { valor: 'semana_santa', label: 'Semana Santa' },
  { valor: 'pascal', label: 'Páscoa' },
  { valor: 'tempo_comum', label: 'Tempo Comum' },
]

onMounted(carregarMes)
useHead({ title: 'Cantos Litúrgicos' })
</script>

<style scoped>
.home-layout { min-height: 100vh; background: var(--bg-secondary); padding-bottom: 3rem; }

.home-header { background: var(--bg-primary); border-bottom: 1px solid var(--border-color); position: sticky; top: 0; z-index: 50; }
.header-content { max-width: 680px; margin: 0 auto; padding: 0.875rem 1.5rem; display: flex; align-items: center; justify-content: space-between; }
.site-title { font-family: var(--font-display); font-size: 1.25rem; margin: 0; color: var(--color-primary); }
.admin-link { font-size: 0.8rem; color: var(--text-muted); padding: 0.35rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); }
.admin-link:hover { background: var(--bg-hover); text-decoration: none; }

.calendario-section { max-width: 480px; margin: 1.75rem auto 0; padding: 0 1rem; }
.calendario-nav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; }
.mes-titulo { font-family: var(--font-display); font-size: 1.2rem; margin: 0; text-transform: capitalize; }
.nav-btn { background: none; border: 1px solid var(--border-color); width: 2.25rem; height: 2.25rem; border-radius: 50%; cursor: pointer; font-size: 1.2rem; display: flex; align-items: center; justify-content: center; color: var(--text-secondary); }
.nav-btn:hover { background: var(--bg-hover); }

.calendario-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; }
.dia-semana-header { text-align: center; font-size: 0.68rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; padding: 0.4rem 0; letter-spacing: 0.04em; }
.dia-vazio { }

.dia-btn {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  border: none;
  cursor: pointer;
  font-size: 0.875rem;
  font-family: var(--font-body);
  font-weight: 500;
  transition: all 0.12s;
  background: transparent;
}
.dia-btn:hover { filter: brightness(0.92); }

.dia-btn.tempo-advento { background: var(--color-advento-soft); color: var(--color-advento); }
.dia-btn.tempo-natal { background: var(--color-natal-soft); color: var(--color-natal); }
.dia-btn.tempo-quaresma { background: var(--color-quaresma-soft); color: var(--color-quaresma); }
.dia-btn.tempo-semana_santa { background: var(--color-semana-santa-soft); color: var(--color-semana-santa); }
.dia-btn.tempo-pascal { background: var(--color-pascal-soft); color: var(--color-pascal); }
.dia-btn.tempo-tempo_comum { background: var(--color-tempo-comum-soft); color: var(--color-tempo-comum); }

.dia-btn.hoje { outline: 2px solid var(--color-primary); outline-offset: 1px; font-weight: 700; }
.dia-btn.selecionado { outline: 2px solid var(--text-primary); outline-offset: 1px; }

.dia-numero { line-height: 1; }
.dia-destaque-num { color: #c0392b !important; font-weight: 700; }

.legenda { display: flex; flex-wrap: wrap; gap: 0.4rem; max-width: 480px; margin: 0.75rem auto 0; padding: 0 1rem; }
.legenda-item { padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.65rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
.calendario-loading { text-align: center; color: var(--text-muted); font-size: 0.875rem; padding: 0.75rem; }

/* Destaques */
.destaques-section { max-width: 680px; margin: 2rem auto 0; padding: 0 1rem; }
.destaques-titulo { font-family: var(--font-display); font-size: 1.1rem; margin: 0 0 1rem; color: var(--text-secondary); }
.loading-state, .destaques-empty { color: var(--text-muted); font-size: 0.875rem; padding: 0.5rem 0; }

.destaques-lista { display: flex; flex-direction: column; gap: 0.6rem; }

.destaque-card {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 0.75rem;
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.15s;
}
.destaque-card:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); text-decoration: none; }

.destaque-img-wrap { width: 56px; height: 56px; border-radius: 8px; overflow: hidden; flex-shrink: 0; background: var(--bg-hover); }
.destaque-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.destaque-img-default { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--text-muted); }

.destaque-info { display: flex; flex-direction: column; gap: 0.2rem; }
.destaque-nome { font-size: 0.9rem; font-weight: 600; color: var(--text-primary); }
.destaque-data { font-size: 0.78rem; color: var(--text-muted); text-transform: capitalize; }
</style>
