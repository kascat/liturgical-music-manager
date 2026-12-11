<template>
  <div class="cantos-list-page">
    <div class="page-header">
      <h1>Cantos</h1>
      <NuxtLink to="/admin/cantos/novo" class="btn btn-ghost btn-ghost-success icon-btn" aria-label="Novo canto" title="Novo canto"><Icon name="mdi:plus" /></NuxtLink>
    </div>

    <div class="filtros card">
      <input
        v-model="busca"
        type="search"
        class="form-input"
        placeholder="Buscar por nome, artistas ou fonte bíblica..."
        @input="onBusca"
      />

      <!-- Linha de selects -->
      <div class="filtros-grid">
        <!-- Dias litúrgicos (remoto, múltiplo) -->
        <div class="filtro campo-dia">
          <label class="filtro-label">Dias litúrgicos</label>
          <RemoteMultiSelect
            v-model="filtroDiaIds"
            fetch-url="/api/dias/select"
            placeholder="Digite para buscar e adicionar..."
          />
        </div>

        <!-- Tempo litúrgico -->
        <div class="filtro">
          <label class="filtro-label">Tempo litúrgico</label>
          <select v-model="filtroTempo" class="form-select" @change="pagina = 1; carregar()">
            <option value="">Todos</option>
            <option v-for="t in tempos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
          </select>
        </div>

        <!-- Semana litúrgica -->
        <div class="filtro">
          <label class="filtro-label">Semana litúrgica</label>
          <select v-model="filtroSemana" class="form-select" @change="pagina = 1; carregar()">
            <option value="">Todas</option>
            <optgroup v-for="grupo in semanasPorTempo" :key="grupo.tempo.valor" :label="grupo.tempo.label">
              <option v-for="s in grupo.semanas" :key="s.slug" :value="s.slug">{{ s.nome }}</option>
            </optgroup>
          </select>
        </div>

        <!-- Momento da missa -->
        <div class="filtro">
          <label class="filtro-label">Momento</label>
          <select v-model="filtroMomento" class="form-select" @change="pagina = 1; carregar()">
            <option value="">Todos</option>
            <option v-for="m in momentos" :key="m" :value="m">{{ m }}</option>
          </select>
        </div>
      </div>

      <div class="filtros-row">
        <div class="filtros-toggles">
          <label class="checkbox-label">
            <input v-model="soRascunhos" type="checkbox" @change="pagina = 1; carregar()" />
            <span>Pendentes</span>
          </label>
          <label class="checkbox-label">
            <input v-model="soSugestoes" type="checkbox" @change="pagina = 1; carregar()" />
            <span>Sem cifra (SC)</span>
          </label>
          <label class="checkbox-label">
            <input v-model="soNaoListados" type="checkbox" @change="pagina = 1; carregar()" />
            <span>Não listado (NL)</span>
          </label>
        </div>
        <div class="filtros-acoes">
          <button class="btn btn-secondary btn-sm" @click="limparFiltros">Limpar filtros</button>
          <span class="total-label">{{ total }} cantos</span>
        </div>
      </div>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>

    <div v-else-if="cantos.length === 0" class="empty-state">
      <p>Nenhum canto encontrado.</p>
      <NuxtLink to="/admin/cantos/novo" class="btn btn-primary">Criar primeiro canto</NuxtLink>
    </div>

    <div v-else class="cantos-tabela card data-table">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Momentos</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="canto in cantos" :key="canto.id" :class="{ rascunho: canto.rascunho }">
            <td class="td-nome">
              <NuxtLink :to="`/admin/cantos/${canto.id}`">{{ canto.nome }}</NuxtLink>
              <div v-if="parseJsonArray(canto.artistas).length" class="td-info">
                {{ parseJsonArray(canto.artistas).join(', ') }}
                <span v-if="parseJsonArray(canto.artistas).length && canto.fonteBiblica?.length"> | </span>
                {{ canto.fonteBiblica }}
              </div>
              <CantoVinculos :canto="canto" mostrar-data />
            </td>
            <td class="td-meta">
              <span v-for="m in parseJsonArray(canto.momentos)" :key="m" class="tag tag-momento">{{ m }}</span>
              <span v-if="!parseJsonArray(canto.momentos).length">—</span>
            </td>
            <td>
              <span v-if="!canto.rascunho && !canto.sugestao && !canto.naoListar" class="badge-ok">Ok</span>
              <span v-else class="status-badges">
                <span v-if="canto.rascunho" class="badge-p" title="Pendente">P</span>
                <span v-if="canto.sugestao" class="badge-sc" title="Sem cifra">SC</span>
                <span v-if="canto.naoListar" class="badge-nl" title="Não listado">NL</span>
              </span>
            </td>
            <td>
              <div class="td-acoes">
                <NuxtLink :to="`/canto/${canto.id}`" class="btn-icon" title="Visualizar"><Icon name="mdi:eye-outline" /></NuxtLink>
                <NuxtLink :to="`/admin/cantos/${canto.id}`" class="btn-icon" title="Editar"><Icon name="mdi:pencil-outline" /></NuxtLink>
                <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(canto)"><Icon name="mdi:delete-outline" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Paginação -->
      <Pagination :pagina="pagina" :total-paginas="totalPaginas" @update:pagina="irPara" />
    </div>

    <!-- Modal confirmar exclusão -->
    <ConfirmDialog
      v-if="cantoParaExcluir"
      :title="'Excluir canto?'"
      :message="`Tem certeza que deseja excluir <strong>${cantoParaExcluir.nome}</strong>? Esta ação não pode ser desfeita.`"
      :confirm-text="'Excluir'"
      :cancel-text="'Cancelar'"
      @cancel="cantoParaExcluir = null"
      @confirm="excluir"
    />
  </div>
</template>

<script setup lang="ts">
import ConfirmDialog from '~/components/ConfirmDialog.vue'
import { TEMPOS as tempos, MOMENTOS as momentos, SEMANAS } from '~/constants/liturgia'
import { parseJsonArray } from '~/utils/json'
definePageMeta({ layout: 'admin' })

const route = useRoute()
const busca = ref('')
const soRascunhos = ref(route.query.rascunho === 'true')
const soSugestoes = ref(false)
const soNaoListados = ref(false)
const loading = ref(true)
const pagina = ref(1)
const porPagina = 20
const total = ref(0)
const totalPaginas = ref(1)
const cantos = ref<any[]>([])
const cantoParaExcluir = ref<{ id: number; nome: string } | null>(null)

// Filtros adicionais
const filtroDiaIds = ref<number[]>([])
const filtroTempo = ref<string>('')
const filtroSemana = ref<string>('')
const filtroMomento = ref<string>('')

// Semanas agrupadas por tempo (optgroup)
const semanasPorTempo = computed(() =>
  tempos
    .map((tempo) => ({ tempo, semanas: SEMANAS.filter((s) => s.tempo === tempo.valor) }))
    .filter((g) => g.semanas.length)
)

let buscaTimeout: ReturnType<typeof setTimeout>

async function carregar() {
  loading.value = true
  const res = await $fetch<any>('/api/cantos', {
    query: {
      busca: busca.value || undefined,
      rascunho: soRascunhos.value ? 'true' : undefined,
      sugestao: soSugestoes.value ? 'true' : undefined,
      naoListar: soNaoListados.value ? 'true' : undefined,
      diaIds: filtroDiaIds.value.length ? filtroDiaIds.value.join(',') : undefined,
      tempo: filtroTempo.value || undefined,
      semana: filtroSemana.value || undefined,
      momento: filtroMomento.value || undefined,
      pagina: pagina.value,
      porPagina,
    },
  })
  cantos.value = res.cantos
  total.value = res.total
  totalPaginas.value = res.totalPaginas
  loading.value = false
}

function onBusca() {
  clearTimeout(buscaTimeout)
  buscaTimeout = setTimeout(() => { pagina.value = 1; carregar() }, 350)
}

watch(filtroDiaIds, () => { pagina.value = 1; carregar() }, { deep: true })

function irPara(p: number) { pagina.value = p; carregar() }

function confirmarExcluir(canto: { id: number; nome: string }) { cantoParaExcluir.value = canto }

async function excluir() {
  if (!cantoParaExcluir.value) return
  await $fetch(`/api/admin/cantos/${cantoParaExcluir.value.id}`, { method: 'DELETE' })
  cantoParaExcluir.value = null
  await carregar()
}

function limparFiltros() {
  busca.value = ''
  soRascunhos.value = false
  soSugestoes.value = false
  soNaoListados.value = false
  filtroDiaIds.value = []
  filtroTempo.value = ''
  filtroSemana.value = ''
  filtroMomento.value = ''
  pagina.value = 1
  carregar()
}

onMounted(carregar)
useHead({ title: 'Cantos' })
</script>

<style scoped>
.cantos-list-page { max-width: 1000px; }
.filtros { margin-bottom: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; }
.filtros-grid { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 0.5rem; }
.filtro-label { display: block; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.2rem; }
.filtros-row { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; }
.filtros-toggles { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
.filtros-acoes { display: flex; align-items: center; gap: 0.75rem; }
.total-label { font-size: 0.8rem; color: var(--text-muted); }

.cantos-tabela { min-width: 760px; }
tr.rascunho { background: #fffbf0; }
.td-nome { min-width: 280px; }
.td-info { font-size: 0.72rem; color: var(--text-muted); }
.td-meta .tag { margin-right: 0.2rem; }
.status-badges { display: inline-flex; align-items: center; gap: 0.2rem; }

@media (max-width: 900px) {
  .filtros-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
  .filtros-grid { grid-template-columns: 1fr; }
}
</style>
