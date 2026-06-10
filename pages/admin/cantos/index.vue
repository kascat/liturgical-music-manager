<template>
  <div class="cantos-list-page">
    <div class="page-header">
      <h1>Cantos</h1>
      <NuxtLink to="/admin/cantos/novo" class="btn btn-primary">+ Novo canto</NuxtLink>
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
        <!-- Dia litúrgico (remoto) -->
        <div class="filtro campo-dia">
          <label class="filtro-label">Dia litúrgico</label>
          <input
            v-model="buscaDia"
            type="search"
            class="form-input"
            placeholder="Digite para buscar..."
            @input="buscarDias"
          />
          <div v-if="resultadosDias.length > 0" class="select-remote-list">
            <button
              v-for="d in resultadosDias"
              :key="d.id"
              class="select-remote-item"
              :class="{ active: d.id === filtroDiaId }"
              @click="selecionarDia(d)"
            >{{ d.nome }}</button>
          </div>
          <div v-if="filtroDiaId && diaSelecionadoNome" class="select-remote-selected">
            Selecionado: <strong>{{ diaSelecionadoNome }}</strong>
            <button class="link-clear" @click="limparDia">limpar</button>
          </div>
        </div>

        <!-- Tempo litúrgico -->
        <div class="filtro">
          <label class="filtro-label">Tempo litúrgico</label>
          <select v-model="filtroTempo" class="form-select" @change="pagina = 1; carregar()">
            <option value="">Todos</option>
            <option v-for="t in tempos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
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
            <span>Somente pendentes</span>
          </label>
          <label class="checkbox-label">
            <input v-model="soSugestoes" type="checkbox" @change="pagina = 1; carregar()" />
            <span>Somente sugestões</span>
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

    <div v-else class="cantos-tabela card">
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
              <div v-if="parseArray(canto.artistas).length" class="td-info">
                {{ parseArray(canto.artistas).join(', ') }}
                <span v-if="parseArray(canto.artistas).length && canto.fonteBiblica?.length"> | </span>
                {{ canto.fonteBiblica }}
              </div>
            </td>
            <td class="td-meta">
              <span v-for="m in parseArray(canto.momentos)" :key="m" class="tag tag-momento">{{ m }}</span>
              <span v-if="!parseArray(canto.momentos).length">—</span>
            </td>
            <td>
              <span v-if="canto.sugestao" class="badge-sugestao">Sugestão</span>
              <span v-else-if="canto.rascunho" class="badge-pendente">Pendente</span>
              <span v-else class="badge-ok">OK</span>
            </td>
            <td>
              <div class="td-acoes">
                <NuxtLink :to="`/cantos/${canto.id}`" class="btn-icon" title="Visualizar">👁️</NuxtLink>
                <NuxtLink :to="`/admin/cantos/${canto.id}`" class="btn-icon" title="Editar">✏️</NuxtLink>
                <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(canto)">🗑️</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Paginação -->
      <div v-if="totalPaginas > 1" class="paginacao">
        <button class="pag-btn" :disabled="pagina === 1" @click="irPara(pagina - 1)">‹</button>
        <span class="pag-info">{{ pagina }} / {{ totalPaginas }}</span>
        <button class="pag-btn" :disabled="pagina === totalPaginas" @click="irPara(pagina + 1)">›</button>
      </div>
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
definePageMeta({ layout: 'admin' })

const route = useRoute()
const busca = ref('')
const soRascunhos = ref(route.query.rascunho === 'true')
const soSugestoes = ref(false)
const loading = ref(true)
const pagina = ref(1)
const porPagina = 20
const total = ref(0)
const totalPaginas = ref(1)
const cantos = ref<any[]>([])
const cantoParaExcluir = ref<{ id: number; nome: string } | null>(null)

// Filtros adicionais
const filtroDiaId = ref<number | null>(null)
const filtroTempo = ref<string>('')
const filtroMomento = ref<string>('')
const buscaDia = ref('')
const resultadosDias = ref<{ id: number; nome: string }[]>([])
const diaSelecionadoNome = computed(() => {
  if (!filtroDiaId.value) return ''
  return resultadosDias.value.find((d) => d.id === filtroDiaId.value)?.nome || ''
})

const tempos = [
  { valor: 'advento', label: 'Advento' },
  { valor: 'natal', label: 'Natal' },
  { valor: 'quaresma', label: 'Quaresma' },
  { valor: 'semana_santa', label: 'Semana Santa' },
  { valor: 'pascal', label: 'Páscoa' },
  { valor: 'tempo_comum', label: 'Tempo Comum' },
]
const momentos = ['Refrão orante','Abertura','Aspersão','Perdão','Glória','Salmo','Aclam. ao Evangelho','Sequência','Creio','Oração dos Fiéis','Ofertório','Santo','Doxologia Final (Amém)','Pai-Nosso','Cordeiro','Comunhão','Pós-Comunhão','Final','Adoração','Canto Mariano','Batismo','Crisma','Velas']

let buscaTimeout: ReturnType<typeof setTimeout>

async function carregar() {
  loading.value = true
  const res = await $fetch<any>('/api/cantos', {
    query: {
      busca: busca.value || undefined,
      rascunho: soRascunhos.value ? 'true' : undefined,
      sugestao: soSugestoes.value ? 'true' : undefined,
      diaId: filtroDiaId.value || undefined,
      tempo: filtroTempo.value || undefined,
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

function irPara(p: number) { pagina.value = p; carregar() }

function parseArray(json: string): string[] {
  try { return JSON.parse(json) } catch { return [] }
}

function confirmarExcluir(canto: { id: number; nome: string }) { cantoParaExcluir.value = canto }

async function excluir() {
  if (!cantoParaExcluir.value) return
  await $fetch(`/api/cantos/${cantoParaExcluir.value.id}`, { method: 'DELETE' })
  cantoParaExcluir.value = null
  await carregar()
}

// Buscar dias remotos (para filtro)
async function buscarDias() {
  if (!buscaDia.value.trim()) { resultadosDias.value = []; return }
  resultadosDias.value = await $fetch('/api/admin/dias/select', { query: { busca: buscaDia.value, limit: 50 } })
}
function selecionarDia(d: { id: number; nome: string }) {
  filtroDiaId.value = d.id
  pagina.value = 1
  carregar()
}
function limparDia() {
  filtroDiaId.value = null
  pagina.value = 1
  carregar()
}

function limparFiltros() {
  busca.value = ''
  soRascunhos.value = false
  soSugestoes.value = false
  filtroDiaId.value = null
  filtroTempo.value = ''
  filtroMomento.value = ''
  buscaDia.value = ''
  resultadosDias.value = []
  pagina.value = 1
  carregar()
}

onMounted(carregar)
useHead({ title: 'Cantos' })
</script>

<style scoped>
.cantos-list-page { max-width: 1000px; }
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0; }
.filtros { margin-bottom: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; }
.filtros-grid { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 0.5rem; }
.filtro-label { display: block; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.2rem; }
.filtros-row { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.filtros-toggles { display: flex; align-items: center; gap: 0.75rem; }
.filtros-acoes { display: flex; align-items: center; gap: 0.75rem; }
.checkbox-label { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: var(--text-secondary); cursor: pointer; }
.total-label { font-size: 0.8rem; color: var(--text-muted); }

/* Select remoto (dia) */
.select-remote-list { border: 1px solid var(--border-color); border-radius: var(--radius-sm); max-height: 200px; overflow-y: auto; margin-top: 0.25rem; }
.select-remote-item { display: block; width: 100%; text-align: left; padding: 0.4rem 0.6rem; background: none; border: none; border-bottom: 1px solid var(--border-color); cursor: pointer; font-size: 0.85rem; }
.select-remote-item:last-child { border-bottom: none; }
.select-remote-item:hover, .select-remote-item.active { background: var(--bg-hover); }
.select-remote-selected { margin-top: 0.25rem; font-size: 0.8rem; color: var(--text-secondary); display: flex; align-items: center; gap: 0.5rem; }
.link-clear { background: none; border: none; color: var(--color-primary); cursor: pointer; font-size: 0.8rem; padding: 0; }

.cantos-tabela { padding: 0; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 500px; }
th { text-align: left; padding: 0.5rem 0.75rem; font-size: 0.68rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); border-bottom: 1px solid var(--border-color); background: var(--bg-secondary); white-space: nowrap; }
td { padding: 0.5rem 0.75rem; border-bottom: 1px solid var(--border-color); font-size: 0.85rem; vertical-align: middle; }
tr:last-child td { border-bottom: none; }
tr.rascunho { background: #fffbf0; }
tr:hover td { background: var(--bg-hover); }
.td-nome a { font-weight: 500; color: var(--text-primary); }
.td-nome a:hover { color: var(--color-primary); }
.td-info { font-size: 0.72rem; color: var(--text-muted); margin-top: 0.15rem; }
.td-meta { color: var(--text-secondary); font-size: 0.8rem; }
.td-acoes { display: flex; gap: 0.25rem; align-items: center; white-space: nowrap; }
.btn-icon { background: none; border: 1px solid var(--border-color); border-radius: var(--radius-sm); width: 1.875rem; height: 1.875rem; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 0.875rem; transition: all 0.15s; text-decoration: none; }
.btn-icon:hover { background: var(--bg-hover); }
.btn-icon-danger:hover { background: #fdf0f0; border-color: var(--color-danger); }
.tag { padding: 0.1rem 0.4rem; border-radius: 4px; font-size: 0.65rem; font-weight: 600; }
.tag-momento { background: var(--color-primary-soft); color: var(--color-primary); margin-right: 0.2rem; }
.badge-pendente { padding: 0.2rem 0.5rem; background: #fff4e0; color: #b45309; border-radius: 4px; font-size: 0.7rem; font-weight: 600; }
.badge-ok { padding: 0.2rem 0.5rem; background: #f0faf4; color: #166534; border-radius: 4px; font-size: 0.7rem; font-weight: 600; }
.badge-sugestao { padding: 0.2rem 0.5rem; background: #eff6ff; color: #1d4ed8; border-radius: 4px; font-size: 0.7rem; font-weight: 600; }

/* Paginação */
.paginacao { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 1rem; border-top: 1px solid var(--border-color); }
.pag-btn { background: none; border: 1px solid var(--border-color); border-radius: var(--radius-sm); width: 2rem; height: 2rem; cursor: pointer; font-size: 1rem; display: flex; align-items: center; justify-content: center; }
.pag-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.pag-btn:not(:disabled):hover { background: var(--bg-hover); }
.pag-info { font-size: 0.875rem; color: var(--text-secondary); }

.loading-state, .empty-state { text-align: center; padding: 3rem; color: var(--text-muted); }
</style>
