<template>
  <div v-if="temAlgo" class="canto-vinculos">
    <span
      v-for="d in diasVisiveis"
      :key="`dia-${d.id}`"
      class="badge-vinculo badge-dia"
      :title="d.nome"
    >
      <Icon name="mdi:calendar-blank-outline" /> <span class="badge-texto">{{ d.label }}</span>
    </span>
    <span v-if="diasRestantes" class="badge-vinculo badge-mais" :title="diasRestantesTitulo">+{{ diasRestantes }}</span>

    <span v-for="a in anosBadges" :key="`ano-${a}`" class="badge-vinculo badge-ano" :title="a === 'A/B/C' ? 'Sem restrição de ciclo' : `Restrito ao ano ${a}`">
      {{ a === 'A/B/C' ? 'A/B/C' : `Ano ${a}` }}
    </span>
    <span v-for="p in paridades" :key="`par-${p}`" class="badge-vinculo badge-paridade">{{ p }}</span>

    <span
      v-for="c in conteudosVisiveis"
      :key="`cont-${c.id}`"
      class="badge-vinculo badge-conteudo"
      :title="c.dia ? `${c.dia} — ${c.label}` : c.label"
    >
      <Icon name="mdi:book-open-variant" /> <span class="badge-texto">{{ c.dia ? `${c.dia} — ` : '' }}{{ c.label }}</span>
    </span>
    <span v-if="conteudosRestantes" class="badge-vinculo badge-mais" :title="conteudosRestantesTitulo">+{{ conteudosRestantes }}</span>

    <span
      v-for="s in semanasVisiveis"
      :key="`sem-${s.slug}`"
      class="badge-vinculo badge-semana"
      :title="s.nome"
    >
      <Icon name="mdi:calendar-week-outline" /> <span class="badge-texto">{{ s.nome }}</span>
    </span>
    <span v-if="semanasRestantes" class="badge-vinculo badge-mais" :title="semanasRestantesTitulo">+{{ semanasRestantes }}</span>

    <span v-for="t in tempos" :key="`tempo-${t.slug}`" class="badge-vinculo badge-tempo" :class="`tempo-${t.slug}`" :title="`Genérico do tempo: ${t.label}`">
      {{ t.label }}
    </span>

    <span v-if="mostrarData && dataCadastro" class="badge-data" title="Data de cadastro/importação">
      <Icon name="mdi:clock-outline" /> {{ dataCadastro }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { semanaLabel, tempoLabel } from '~/constants/liturgia'
import { parseJsonArray } from '~/utils/json'

const props = withDefaults(defineProps<{
  canto: any
  mostrarData?: boolean
}>(), {
  mostrarData: false,
})

const MAX_DIAS = 4
const MAX_SEMANAS = 3
const MAX_CONTEUDOS = 3

const dias = computed<any[]>(() => Array.isArray(props.canto?.dias) ? props.canto.dias : [])

const diasUnicos = computed(() => {
  const mapa = new Map<number, { id: number; nome: string; label: string }>()
  for (const cd of dias.value) {
    const d = cd?.dia
    if (!d?.id) continue
    if (!mapa.has(d.id)) {
      mapa.set(d.id, {
        id: d.id,
        nome: d.nome || '',
        label: d.nomeLiturgicoCurto || d.nome || '',
      })
    }
  }
  return [...mapa.values()]
})

const diasVisiveis = computed(() => diasUnicos.value.slice(0, MAX_DIAS))
const diasRestantes = computed(() => Math.max(0, diasUnicos.value.length - MAX_DIAS))
const diasRestantesTitulo = computed(() => diasUnicos.value.slice(MAX_DIAS).map((d) => d.nome).join('\n'))

const anosSet = computed(() => {
  const set = new Set<string>()
  for (const cd of dias.value) {
    for (const a of parseJsonArray<string>(cd?.anos)) {
      if (a) set.add(a)
    }
  }
  return set
})
const anosBadges = computed(() => {
  const arr = [...anosSet.value].sort()
  if (!arr.length && diasUnicos.value.length) return ['A/B/C']
  return arr
})

const paridades = computed(() => {
  const set = new Set<string>()
  for (const cd of dias.value) {
    for (const p of parseJsonArray<string>(cd?.paridades)) {
      if (p) set.add(p)
    }
  }
  return [...set].sort()
})

const conteudos = computed(() => {
  const arr = Array.isArray(props.canto?.conteudos) ? props.canto.conteudos : []
  const mapa = new Map<number, { id: number; label: string; dia: string }>()
  for (const cc of arr) {
    const dc = cc?.diaConteudo
    if (!dc?.id) continue
    if (!mapa.has(dc.id)) {
      mapa.set(dc.id, {
        id: dc.id,
        label: dc.titulo || dc.slot || 'Conteúdo',
        dia: dc.dia?.nome || dc.diaSlug || '',
      })
    }
  }
  return [...mapa.values()]
})
const conteudosVisiveis = computed(() => conteudos.value.slice(0, MAX_CONTEUDOS))
const conteudosRestantes = computed(() => Math.max(0, conteudos.value.length - MAX_CONTEUDOS))
const conteudosRestantesTitulo = computed(() =>
  conteudos.value.slice(MAX_CONTEUDOS).map((c) => (c.dia ? `${c.dia} — ${c.label}` : c.label)).join('\n')
)

const semanas = computed(() => {
  const set = new Set<string>()
  for (const s of parseJsonArray<string>(props.canto?.semanas)) {
    if (s) set.add(s)
  }
  return [...set].map((slug) => ({ slug, nome: semanaLabel(slug) }))
})
const semanasVisiveis = computed(() => semanas.value.slice(0, MAX_SEMANAS))
const semanasRestantes = computed(() => Math.max(0, semanas.value.length - MAX_SEMANAS))
const semanasRestantesTitulo = computed(() => semanas.value.slice(MAX_SEMANAS).map((s) => s.nome).join('\n'))

const tempos = computed(() => {
  const set = new Set<string>()
  for (const t of parseJsonArray<string>(props.canto?.genericoTempos)) {
    if (t) set.add(t)
  }
  for (const t of parseJsonArray<string>(props.canto?.tempos)) {
    if (t) set.add(t)
  }
  return [...set].map((slug) => ({ slug, label: tempoLabel(slug) }))
})

const dataCadastro = computed(() => {
  if (!props.canto?.createdAt) return ''
  const d = new Date(props.canto.createdAt)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('pt-BR')
})

const temAlgo = computed(() =>
  diasUnicos.value.length > 0 ||
  anosBadges.value.length > 0 ||
  paridades.value.length > 0 ||
  conteudos.value.length > 0 ||
  semanas.value.length > 0 ||
  tempos.value.length > 0 ||
  Boolean(props.mostrarData && dataCadastro.value)
)
</script>

<style scoped>
.canto-vinculos { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; margin-top: 0.3rem; }
.badge-vinculo {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  font-size: 0.64rem;
  font-weight: 500;
  line-height: 1.3;
  background: var(--bg-hover);
  color: var(--text-secondary);
  max-width: 260px;
}
.badge-texto { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.badge-dia { background: var(--color-primary-soft); color: var(--color-primary); }
.badge-semana { background: var(--bg-secondary); border: 1px solid var(--border-color); }
.badge-ano { background: #eef2ff; color: #3730a3; }
.badge-paridade { background: #fef3c7; color: #92400e; }
.badge-conteudo { background: #ecfdf5; color: #065f46; }
.badge-tempo { font-weight: 600; }
.badge-tempo.tempo-advento { background: var(--color-advento-soft); color: var(--color-advento); }
.badge-tempo.tempo-natal { background: var(--color-natal-soft); color: var(--color-natal); }
.badge-tempo.tempo-quaresma { background: var(--color-quaresma-soft); color: var(--color-quaresma); }
.badge-tempo.tempo-semana_santa { background: var(--color-semana-santa-soft); color: var(--color-semana-santa); }
.badge-tempo.tempo-pascal { background: var(--color-pascal-soft); color: var(--color-pascal); }
.badge-tempo.tempo-tempo_comum { background: var(--color-tempo-comum-soft); color: var(--color-tempo-comum); }
.badge-mais { background: var(--bg-hover); color: var(--text-muted); cursor: help; }
.badge-data { display: inline-flex; align-items: center; gap: 0.2rem; font-size: 0.64rem; color: var(--text-muted); }
</style>
