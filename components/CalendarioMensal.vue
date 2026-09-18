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
        :title="dadosDia(dia.dataStr)?.nome || undefined"
        :class="[
          classeCor(dadosDia(dia.dataStr)),
          { 'hoje': dia.dataStr === dataHoje },
          { 'selecionado': diaSelecionado === dia.dataStr },
        ]"
        @click="selecionarDia(dia.dataStr)"
      >
        <span class="dia-numero" :class="{ 'dia-destaque-num': dadosDia(dia.dataStr)?.isDestaque }">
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
const dadosMes = ref<Record<string, { tempo: string; nome: string | null; ordemDestaque: number; cor: string | null; isDestaque: boolean }>>({})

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

// Cor do dia: usa a cor litúrgica cadastrada; senão, a cor do tempo.
function classeCor(d?: { cor: string | null; tempo: string }): string {
  if (!d) return ''
  if (d.cor) return `cor-${d.cor}`
  return d.tempo ? `tempo-${d.tempo}` : ''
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

.dia-btn.tempo-advento { background: var(--color-advento-soft); color: var(--color-advento); }
.dia-btn.tempo-natal { background: var(--color-natal-soft); color: #555; border: 1px solid #ddd; }
.dia-btn.tempo-quaresma { background: var(--color-quaresma-soft); color: var(--color-quaresma); }
.dia-btn.tempo-semana_santa { background: var(--color-semana-santa-soft); color: var(--color-semana-santa); }
.dia-btn.tempo-pascal { background: var(--color-pascal-soft); color: #555; border: 1px solid #ddd; }
.dia-btn.tempo-tempo_comum { background: var(--color-tempo-comum-soft); color: var(--color-tempo-comum); }

/* Cor litúrgica cadastrada no dia (sobrepõe a cor do tempo) */
.dia-btn.cor-branco { background: var(--cor-branco-soft); color: var(--cor-branco); }
.dia-btn.cor-vermelho { background: var(--cor-vermelho-soft); color: var(--cor-vermelho); }
.dia-btn.cor-verde { background: var(--cor-verde-soft); color: var(--cor-verde); }
.dia-btn.cor-roxo { background: var(--cor-roxo-soft); color: var(--cor-roxo); }
.dia-btn.cor-rosa { background: var(--cor-rosa-soft); color: var(--cor-rosa); }
.dia-btn.cor-preto { background: var(--cor-preto-soft); color: var(--cor-preto); }
.dia-btn.cor-dourado { background: var(--cor-dourado-soft); color: var(--cor-dourado); }

.dia-btn.hoje { outline: 2px solid var(--color-primary); outline-offset: 1px; font-weight: 700; }
.dia-btn.selecionado { outline: 2px solid var(--text-primary); outline-offset: 1px; }

.dia-numero { line-height: 1; }
.dia-destaque-num { color: var(--color-destaque-num) !important; font-weight: 700; }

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
