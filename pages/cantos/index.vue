<template>
  <div class="busca-page">
    <div class="page-header">
      <h1>Cantos</h1>
    </div>

    <div class="filtros card">
      <input
        v-model="busca"
        type="search"
        class="form-input"
        placeholder="Buscar por nome, artistas ou fonte bíblica..."
        @input="onBusca"
      />
      <div class="filtros-grid">
        <div class="filtro filtro-dia">
          <label class="filtro-label">Dias litúrgicos</label>
          <RemoteMultiSelect
            v-model="filtroDiaIds"
            fetch-url="/api/dias/select"
            placeholder="Digite para buscar e adicionar..."
          />
        </div>
        <div class="filtro">
          <label class="filtro-label">Tempo litúrgico</label>
          <select v-model="filtroTempo" class="form-select" @change="carregar(1)">
            <option value="">Todos os tempos</option>
            <option v-for="t in tempos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
          </select>
        </div>
        <div class="filtro">
          <label class="filtro-label">Semana litúrgica</label>
          <select v-model="filtroSemana" class="form-select" @change="carregar(1)">
            <option value="">Todas as semanas</option>
            <optgroup v-for="grupo in semanasPorTempo" :key="grupo.tempo.valor" :label="grupo.tempo.label">
              <option v-for="s in grupo.semanas" :key="s.slug" :value="s.slug">{{ s.nome }}</option>
            </optgroup>
          </select>
        </div>
        <div class="filtro">
          <label class="filtro-label">Momento</label>
          <select v-model="filtroMomento" class="form-select" @change="carregar(1)">
            <option value="">Todos os momentos</option>
            <option v-for="m in momentos" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>
      </div>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>
    <div v-else-if="!cantos.length" class="empty-state">Nenhum canto encontrado.</div>
    <div v-else class="cantos-lista card">
      <NuxtLink
        v-for="canto in cantos"
        :key="canto.id"
        :to="`/canto/${canto.id}`"
        class="canto-item"
      >
        <div class="canto-info">
          <span class="canto-nome">{{ canto.nome }}</span>
          <div class="canto-meta">
            <span v-if="artistasStr(canto)" class="canto-artistas">{{ artistasStr(canto) }}</span>
            <span v-if="canto.fonteBiblica" class="canto-biblica"><Icon name="mdi:book-open-variant" /> {{ canto.fonteBiblica }}</span>
            <span v-for="m in parseJsonArray(canto.momentos)" :key="m" class="tag tag-momento">{{ m }}</span>
            <span v-if="canto.sugestao" class="badge-sugestao">Sem cifra</span>
          </div>
          <CantoVinculos :canto="canto" />
        </div>
        <span class="canto-seta"><Icon name="mdi:chevron-right" /></span>
      </NuxtLink>

      <Pagination :pagina="pagina" :total-paginas="totalPaginas" @update:pagina="carregar" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { TEMPOS as tempos, MOMENTOS as momentos, SEMANAS } from '~/constants/liturgia'
import { parseJsonArray } from '~/utils/json'

useHead({ title: 'Cantos' })

const busca = ref('')
const filtroDiaIds = ref<number[]>([])
const filtroTempo = ref('')
const filtroSemana = ref('')
const filtroMomento = ref('')
const loading = ref(true)
const pagina = ref(1)
const porPagina = 20
const total = ref(0)
const totalPaginas = ref(1)
const cantos = ref<any[]>([])

const semanasPorTempo = computed(() =>
  tempos
    .map((tempo) => ({ tempo, semanas: SEMANAS.filter((s) => s.tempo === tempo.valor) }))
    .filter((g) => g.semanas.length)
)

let buscaTimeout: ReturnType<typeof setTimeout>

function artistasStr(canto: any) {
  return parseJsonArray<string>(canto.artistas).join(', ')
}

async function carregar(p = pagina.value) {
  loading.value = true
  pagina.value = p
  try {
    const res = await $fetch<any>('/api/cantos', {
      query: {
        busca: busca.value || undefined,
        diaIds: filtroDiaIds.value.length ? filtroDiaIds.value.join(',') : undefined,
        tempo: filtroTempo.value || undefined,
        semana: filtroSemana.value || undefined,
        momento: filtroMomento.value || undefined,
        naoListar: 'false',
        pagina: p,
        porPagina,
      },
    })
    cantos.value = res.cantos || []
    total.value = res.total || 0
    totalPaginas.value = res.totalPaginas || 1
  } finally {
    loading.value = false
  }
}

function onBusca() {
  clearTimeout(buscaTimeout)
  buscaTimeout = setTimeout(() => carregar(1), 300)
}

watch(filtroDiaIds, () => { carregar(1) }, { deep: true })

onMounted(() => carregar(1))
</script>

<style scoped>
.busca-page { max-width: 780px; margin: 0 auto; padding: 1.5rem 1rem 3rem; }

.filtros { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.25rem; }
.filtros-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 0.5rem; align-items: start; }
.filtro-label { display: block; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.2rem; }

.cantos-lista { padding: 0.5rem; display: flex; flex-direction: column; gap: 0.35rem; }
.canto-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
  text-decoration: none;
  color: var(--text-primary);
  transition: all 0.12s;
}
.canto-item:hover { background: var(--bg-hover); text-decoration: none; }
.canto-info { display: flex; flex-direction: column; gap: 0.2rem; min-width: 0; }
.canto-nome { font-size: 0.9rem; font-weight: 600; }
.canto-meta { display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center; }
.canto-artistas, .canto-biblica { font-size: 0.72rem; color: var(--text-muted); }
.canto-seta { color: var(--text-muted); flex-shrink: 0; }

@media (max-width: 900px) {
  .filtros-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
  .filtros-grid { grid-template-columns: 1fr; }
}
</style>
