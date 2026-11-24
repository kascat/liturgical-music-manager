<template>
  <div class="calendario-mensal" :class="`calendario-mensal--${size}`">
    <div class="calendario-nav">
      <button class="nav-btn" type="button" aria-label="Mês anterior" title="Mês anterior" @click="mesAnterior">
        <Icon name="mdi:chevron-left" />
      </button>
      <h2 class="mes-titulo">{{ tituloMes }}</h2>
      <button class="nav-btn" type="button" aria-label="Próximo mês" title="Próximo mês" @click="proximoMes">
        <Icon name="mdi:chevron-right" />
      </button>
    </div>

    <div class="calendario-grid">
      <div v-for="d in DIAS_SEMANA" :key="d" class="dia-semana-header">{{ d }}</div>
      <div v-for="n in offsetDias" :key="`off-${n}`" class="dia-vazio" />
      <button
        v-for="dia in diasDoMes"
        :key="dia.numero"
        class="dia-btn"
        type="button"
        :title="tituloDia(dia.dataStr)"
        :class="[
          classeTempo(dadosDia(dia.dataStr)),
          { 'hoje': dia.dataStr === dataHoje },
          { 'selecionado': diaSelecionado === dia.dataStr },
        ]"
        :style="estiloDia(dia.dataStr)"
        @click="selecionarDia(dia.dataStr)"
      >
        <span class="dia-numero" :class="{ 'dia-festa': sublinhadoDia(dia.dataStr), 'dia-branco': ehBranco(dia.dataStr) }">
          {{ dia.numero }}
        </span>
      </button>
    </div>

    <div v-if="loadingMes" class="calendario-loading">Carregando...</div>

    <div v-if="exibirLegenda" class="legenda">
      <span v-for="t in tempos" :key="t.valor" class="legenda-item" :class="`tempo-${t.valor}`">{{ t.label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TEMPOS as tempos } from '~/constants/liturgia'
import { hojeLocal } from '~/utils/date'

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const props = withDefaults(defineProps<{
  size?: 'full' | 'compact'
  dataInicial?: string | null
  showLegend?: boolean
}>(), {
  size: 'full',
  dataInicial: null,
  showLegend: undefined,
})

const emit = defineEmits<{
  selecionar: [data: string]
  carregado: [payload: { ano: number; mes: number; dados: Record<string, any> }]
}>()

const exibirLegenda = computed(() => props.showLegend ?? props.size === 'full')

const dataHoje = hojeLocal()
const base = props.dataInicial ? new Date(props.dataInicial + 'T00:00:00') : new Date(dataHoje + 'T00:00:00')

const anoAtual = ref(base.getFullYear())
const mesAtual = ref(base.getMonth() + 1)
const diaSelecionado = ref<string | null>(props.dataInicial ?? null)
const loadingMes = ref(false)

interface DiaCalendario {
  nome: string
  cor: string | null
  grau: string | null
  ordemDestaque: number
}
interface InfoDia {
  tempo: string
  isDomingo: boolean
  dias: DiaCalendario[]
}
const dadosMes = ref<Record<string, InfoDia>>({})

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
function diaPrincipal(dataStr: string): DiaCalendario | null {
  return dadosMes.value[dataStr]?.dias?.[0] || null
}

// Fundo do dia = cor do tempo litúrgico (sempre).
function classeTempo(d?: InfoDia): string {
  return d?.tempo ? `tempo-${d.tempo}` : ''
}

// Cor do número: cor própria do dia principal; senão dourado (domingo); senão a cor do tempo.
function estiloDia(dataStr: string): Record<string, string> {
  const d = dadosMes.value[dataStr]
  const top = d?.dias?.[0]
  let cor: string | undefined
  // "Branco" usa o branco de exibição (com sombra no número), não o dourado escuro do badge.
  if (top?.cor === 'branco') cor = 'var(--cor-branco-ponto)'
  else if (top?.cor) cor = `var(--cor-${top.cor})`
  else if (d?.isDomingo) cor = 'var(--color-destaque-num)'
  else if (d?.tempo) cor = `var(--color-${d.tempo})`
  return cor ? { '--cor-numero': cor } : {}
}

function ehBranco(dataStr: string): boolean {
  return diaPrincipal(dataStr)?.cor === 'branco'
}

// Alta prioridade (Festa/Solenidade e dias fortes): número sublinhado.
function sublinhadoDia(dataStr: string): boolean {
  return (diaPrincipal(dataStr)?.ordemDestaque || 0) >= 45
}

// Tooltip com todos os nomes da data.
function tituloDia(dataStr: string): string | undefined {
  const dias = dadosMes.value[dataStr]?.dias || []
  if (!dias.length) return undefined
  return dias.map((d) => d.nome).join(' · ')
}

async function carregarMes() {
  loadingMes.value = true
  try {
    dadosMes.value = await $fetch('/api/calendario/mes', { query: { ano: anoAtual.value, mes: mesAtual.value } })
    emit('carregado', { ano: anoAtual.value, mes: mesAtual.value, dados: dadosMes.value })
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
function selecionarDia(dataStr: string) {
  diaSelecionado.value = dataStr
  emit('selecionar', dataStr)
}

watch(() => props.dataInicial, (val) => {
  if (!val) return
  const d = new Date(val + 'T00:00:00')
  anoAtual.value = d.getFullYear()
  mesAtual.value = d.getMonth() + 1
  diaSelecionado.value = val
  carregarMes()
})

onMounted(carregarMes)
</script>

<style scoped>
.calendario-mensal { width: 100%; }

.calendario-nav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.25rem; }
.mes-titulo { font-family: var(--font-display); font-size: 1.2rem; margin: 0; text-transform: capitalize; }
.nav-btn { background: none; border: 1px solid var(--border-color); width: 2.25rem; height: 2.25rem; border-radius: 50%; cursor: pointer; font-size: 1.2rem; display: flex; align-items: center; justify-content: center; color: var(--text-secondary); }
.nav-btn:hover { background: var(--bg-hover); }

.calendario-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; }
.dia-semana-header { text-align: center; font-size: 0.68rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; padding: 0.4rem 0; letter-spacing: 0.04em; }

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

/* Fundo do dia = cor do tempo litúrgico (a cor do dia vai no número, abaixo) */
.dia-btn.tempo-advento { background: var(--color-advento-soft); }
.dia-btn.tempo-natal { background: var(--color-natal-soft); border: 1px solid #ddd; }
.dia-btn.tempo-quaresma { background: var(--color-quaresma-soft); }
.dia-btn.tempo-semana_santa { background: var(--color-semana-santa-soft); }
.dia-btn.tempo-pascal { background: var(--color-pascal-soft); border: 1px solid #ddd; }
.dia-btn.tempo-tempo_comum { background: var(--color-tempo-comum-soft); }

.dia-btn.hoje { outline: 2px solid var(--color-primary); outline-offset: 1px; font-weight: 700; }
.dia-btn.selecionado { outline: 2px solid var(--text-primary); outline-offset: 1px; }

.dia-numero { line-height: 1; color: var(--cor-numero, var(--text-primary)); }
.dia-numero.dia-festa { text-decoration: underline; text-underline-offset: 2px; font-weight: 700; }
/* Branco: com sombra para manter legibilidade sobre o fundo claro do tempo. */
.dia-numero.dia-branco {
  color: var(--cor-branco-ponto);
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5), 0 0 1px rgba(0, 0, 0, 0.35);
}

.calendario-loading { text-align: center; color: var(--text-muted); font-size: 0.875rem; padding: 0.75rem; }

.legenda { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.75rem; }
.legenda-item { padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.65rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }

/* ── Variante compacta ── */
.calendario-mensal--compact .calendario-nav { margin-bottom: 0.6rem; }
.calendario-mensal--compact .mes-titulo { font-size: 0.95rem; }
.calendario-mensal--compact .nav-btn { width: 1.7rem; height: 1.7rem; font-size: 1rem; }
.calendario-mensal--compact .calendario-grid { gap: 2px; }
.calendario-mensal--compact .dia-semana-header { font-size: 0.6rem; padding: 0.25rem 0; }
.calendario-mensal--compact .dia-btn { font-size: 0.72rem; border-radius: 5px; }
.calendario-mensal--compact .legenda { display: none; }
</style>
