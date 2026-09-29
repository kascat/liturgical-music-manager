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
            <div v-for="d in diasLista" :key="d.dataStr" class="dia-lista-item">
              <span class="dia-lista-data" :class="{ domingo: d.isDomingo }">{{ d.label }}</span>
              <span class="dia-lista-nomes">
                <NuxtLink
                  v-for="(dia, i) in d.dias"
                  :key="i"
                  :to="`/dia/${d.dataStr}`"
                  class="dia-lista-nome"
                  :class="{ destaque: dia.ordemDestaque >= 45 }"
                >
                  <span class="ponto-dia" :class="classeCorDia(dia.cor, d.tempo)"></span>
                  <span class="dia-lista-nome-txt">
                    {{ dia.nome }}<span v-if="dia.grau" class="dia-lista-grau"> — {{ dia.grau }}</span>
                  </span>
                </NuxtLink>
                <span v-if="!d.dias.length" class="dia-lista-nome">—</span>
                <span v-if="d.restantes > 0" class="dia-lista-mais">+{{ d.restantes }}</span>
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { classeCorDia } from '~/constants/liturgia'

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

const LIMITE_DIAS = 3

const diasLista = computed(() => {
  const p = mesDados.value
  if (!p) return []
  const total = new Date(p.ano, p.mes, 0).getDate()
  return Array.from({ length: total }, (_, i) => {
    const n = i + 1
    const dataStr = `${p.ano}-${String(p.mes).padStart(2, '0')}-${String(n).padStart(2, '0')}`
    const info = p.dados[dataStr] || {}
    const d = new Date(p.ano, p.mes - 1, n)
    const todos = info.dias || []
    return {
      dataStr,
      label: d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }),
      isDomingo: info.isDomingo || false,
      tempo: info.tempo || '',
      dias: todos.slice(0, LIMITE_DIAS),
      restantes: Math.max(0, todos.length - LIMITE_DIAS),
    }
  })
})
</script>

<style scoped>
.calendario-page { max-width: 1100px; margin: 0 auto; padding: 1.5rem 1rem 3rem; }
.calendario-desc { font-size: 0.85rem; color: var(--text-muted); margin: 0 0 1rem; }

.calendario-layout { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: 1.5rem; align-items: start; }
/* Calendário fixa no topo (sticky) enquanto a lista rola com a página. */
.calendario-wrap { width: 100%; position: sticky; top: calc(var(--app-topbar-h, 65px) + 1rem); }

.calendario-side { min-width: 0; }
.side-card { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1rem; }
.side-titulo { font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.6rem; color: var(--text-secondary); text-transform: capitalize; }

.dias-lista { display: flex; flex-direction: column; }
.dia-lista-item { display: flex; align-items: flex-start; gap: 0.6rem; padding: 0.4rem 0.5rem; }
.dia-lista-item + .dia-lista-item { border-top: 1px solid var(--border-color); }
.dia-lista-data { flex-shrink: 0; min-width: 4.2rem; font-size: 0.72rem; color: var(--text-muted); text-transform: capitalize; padding-top: 0.1rem; }
.dia-lista-data.domingo { font-weight: 700; color: var(--text-secondary); }
.dia-lista-nomes { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 0.1rem; }
.dia-lista-nome { display: flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: var(--text-secondary); line-height: 1.3; text-decoration: none; }
a.dia-lista-nome:hover { color: var(--text-primary); text-decoration: underline; }
.dia-lista-nome.destaque { color: var(--text-primary); font-weight: 600; }
.dia-lista-nome-txt { min-width: 0; }
.dia-lista-grau { color: var(--text-muted); font-weight: 400; font-size: 0.72rem; }
.dia-lista-mais { font-size: 0.7rem; color: var(--text-muted); padding-left: 1rem; }

@media (max-width: 900px) {
  .calendario-layout { display: block; }
  .calendario-wrap { position: static; }
  .calendario-side { margin-top: 1rem; }
}
</style>
