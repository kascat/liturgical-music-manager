<template>
  <section class="acesso-rapido card">
    <div class="acesso-head">
      <h2 class="acesso-titulo"><Icon name="mdi:calendar-arrow-right" /> Acesso rápido</h2>
      <p class="acesso-desc">Toque em um dia para ver a liturgia e os cantos.</p>
    </div>

    <div v-if="pending" class="acesso-loading">Carregando dias...</div>
    <div v-else-if="!dias.length" class="acesso-loading">Não foi possível carregar os dias próximos.</div>
    <div v-else ref="trilhoEl" class="acesso-trilho" role="list">
      <NuxtLink
        v-for="d in dias"
        :key="d.data"
        :to="`/dia/${d.data}`"
        class="acesso-dia"
        :class="[classeCorDia(principal(d)?.cor, d.tempo), { hoje: d.data === dataInicial }]"
        :title="tituloDia(d)"
        :data-hoje="d.data === dataInicial ? '1' : undefined"
        role="listitem"
      >
        <span class="acesso-dia-semana">{{ diaSemanaCurto(d.data) }}</span>
        <span class="acesso-dia-data">{{ diaMesCurto(d.data) }}</span>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { classeCorDia } from '~/constants/liturgia'
import { diaMesCurto, diaSemanaCurto } from '~/utils/date'

const props = withDefaults(defineProps<{
  dataInicial: string
  diasLaterais?: number
}>(), {
  diasLaterais: 3,
})

interface DiaLiturgico {
  nome: string
  cor: string | null
  grau: string | null
  ordemDestaque: number
}
interface DiaProximo {
  data: string
  tempo: string
  isDomingo: boolean
  dias: DiaLiturgico[]
}

const { data, pending } = await useFetch<{ dias: DiaProximo[] }>('/api/calendario/proximos', {
  query: { data: props.dataInicial, dias: props.diasLaterais },
})

const dias = computed(() => data.value?.dias || [])
const trilhoEl = ref<HTMLElement | null>(null)

function principal(d: DiaProximo): DiaLiturgico | null {
  return d.dias?.[0] || null
}

function tituloDia(d: DiaProximo): string {
  const nomes = (d.dias || []).map((x) => x.nome).filter(Boolean)
  return nomes.length ? nomes.join(' · ') : `${diaSemanaCurto(d.data)} ${diaMesCurto(d.data)}`
}

function centralizarHoje() {
  const trilho = trilhoEl.value
  if (!trilho) return
  const alvo = trilho.querySelector<HTMLElement>('[data-hoje="1"]')
  if (!alvo) return
  trilho.scrollLeft = alvo.offsetLeft - trilho.clientWidth / 2 + alvo.clientWidth / 2
}

onMounted(() => nextTick(centralizarHoje))
watch(dias, () => nextTick(centralizarHoje))
</script>

<style scoped>
.acesso-rapido { margin-bottom: 1.75rem; padding: 1.25rem 1.25rem 1rem; }
.acesso-head { margin-bottom: 0.75rem; }
.acesso-titulo { display: flex; align-items: center; gap: 0.4rem; font-family: var(--font-display); font-size: 1.1rem; margin: 0; color: var(--text-secondary); }
.acesso-desc { font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0; }

.acesso-trilho {
  display: flex;
  gap: 0.55rem;
  overflow-x: auto;
  padding: 0.2rem 0.1rem 0.6rem;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
}

.acesso-dia {
  position: relative;
  flex: 0 0 auto;
  scroll-snap-align: center;
  width: 82px;
  min-height: 88px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  border-radius: 12px;
  overflow: hidden;
  text-decoration: none;
  transition: transform 0.12s, box-shadow 0.12s;
}
.acesso-dia::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: currentColor;
  opacity: 0.75;
}
.acesso-dia:hover { transform: translateY(-1px); box-shadow: var(--shadow-md); text-decoration: none; }
.acesso-dia.hoje { outline: 2px solid var(--color-primary); outline-offset: 1px; font-weight: 700; }

.acesso-dia-semana { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.06em; }
.acesso-dia-data { font-size: 0.8rem; font-weight: 700; }
.acesso-loading { font-size: 0.8rem; color: var(--text-muted); padding: 0.5rem 0; }

@media (max-width: 600px) {
  .acesso-rapido { padding: 1rem; }
  .acesso-dia { width: 70px; min-height: 80px; }
}
</style>
