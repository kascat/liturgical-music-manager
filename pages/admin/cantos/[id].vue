<template>
  <div class="canto-form-page">
    <div class="page-header">
      <NuxtLink to="/admin/cantos" class="back-btn">‹ Cantos</NuxtLink>
      <h1>{{ isNovo ? 'Novo canto' : 'Editar canto' }}</h1>
      <div class="header-actions">
        <label class="rascunho-toggle">
          <input v-model="form.rascunho" type="checkbox" />
          <span>Pendente</span>
        </label>
        <label class="rascunho-toggle">
          <input v-model="form.sugestao" type="checkbox" />
          <span>Sugestão</span>
        </label>
        <NuxtLink v-if="!isNovo" :to="`/canto/${id}`" class="btn btn-secondary btn-sm">
          👁️ Ver canto
        </NuxtLink>
        <button class="btn btn-primary" :disabled="salvando" @click="salvar">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
      </div>
    </div>

    <div v-if="erro" class="erro-banner">{{ erro }}</div>

    <form class="canto-form" @submit.prevent="salvar">
      <!-- INFORMAÇÕES BÁSICAS -->
      <section class="form-section card">
        <h2 class="section-title">Informações básicas</h2>

        <div class="form-group">
          <label class="form-label">Nome do canto *</label>
          <input v-model="form.nome" type="text" class="form-input" placeholder="Ex: Tanto Deus Amou o Mundo" required />
        </div>

        <!-- Artistas como inputs múltiplos -->
        <div class="form-group">
          <label class="form-label">Artistas / Compositores</label>
          <div class="artistas-lista">
            <div v-for="(_, i) in form.artistas" :key="i" class="artista-row">
              <input
                v-model="form.artistas[i]"
                type="text"
                class="form-input"
                placeholder="Nome do artista..."
                list="artistas-sugestoes"
              />
              <button v-if="i > 0" type="button" class="artista-remove" @click="removerArtista(i)">✕</button>
            </div>
            <datalist id="artistas-sugestoes">
              <option v-for="s in sugestoesArtistas" :key="s" :value="s" />
            </datalist>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" style="margin-top: 0.5rem" @click="adicionarArtista">
            + Artista
          </button>
        </div>

        <div class="form-group">
          <label class="form-label">Fonte bíblica</label>
          <input v-model="form.fonteBiblica" type="text" class="form-input" placeholder="Ex: Jo 3,16" />
        </div>

        <div class="form-group">
          <label class="form-label">Ritmo / Compasso</label>
          <input v-model="form.ritmo" type="text" class="form-input" placeholder="Ex: 4/4, Valsa, Marcha..." />
        </div>

        <div class="form-group">
          <label class="form-label">Outras informações</label>
          <textarea v-model="form.observacoes" class="form-input" rows="2" placeholder="Notas gerais..." style="resize: vertical; font-family: var(--font-body); font-size: 0.875rem;" />
        </div>
      </section>

      <!-- CIFRA -->
      <section v-if="!form.sugestao" class="form-section card">
        <h2 class="section-title">Cifra</h2>
        <p class="section-hint">Cole o texto em formato monoespaçado. Linhas com apenas acordes serão destacadas automaticamente na visualização.</p>
        <div class="form-group">
          <textarea v-model="form.cifra" class="form-textarea" style="font-size: 0.875rem;" placeholder="C       G7      C&#10;Texto da cifra aqui..." />
        </div>
      </section>

      <!-- LINKS -->
      <section class="form-section card">
        <h2 class="section-title">Links</h2>
        <LinksInput v-model="form.links" />
      </section>

      <!-- TAGS INFORMATIVAS -->
      <section class="form-section card">
        <h2 class="section-title">Tags informativas</h2>
        <p class="section-hint">Estas tags são descritivas — para organização e busca futura.</p>

        <div class="form-group">
          <label class="form-label">Anos litúrgicos</label>
          <div class="checkboxes-row">
            <label v-for="ano in ['A','B','C']" :key="ano" class="checkbox-label">
              <input v-model="form.anos" type="checkbox" :value="ano" />
              <span>Ano {{ ano }}</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Tempos litúrgicos</label>
          <div class="checkboxes-grid">
            <label v-for="t in tempos" :key="t.valor" class="checkbox-label">
              <input v-model="form.tempos" type="checkbox" :value="t.valor" />
              <span>{{ t.label }}</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Momentos da missa</label>
          <div class="checkboxes-grid">
            <label v-for="m in momentos" :key="m" class="checkbox-label">
              <input v-model="form.momentos" type="checkbox" :value="m" />
              <span>{{ m }}</span>
            </label>
          </div>
        </div>
      </section>

      <!-- USO LITÚRGICO -->
      <section class="form-section card">
        <h2 class="section-title">Uso litúrgico <small>(Usado para exibir no calendário)</small></h2>
        <p class="section-hint">Define quando este canto aparece no calendário. Todos os campos são opcionais.</p>

        <div class="form-group">
          <label class="form-label">Genérico para os tempos</label>
          <p class="field-hint">Aparece em todos os dias do(s) tempo(s) selecionado(s).</p>
          <div class="checkboxes-grid">
            <label v-for="t in tempos" :key="t.valor" class="checkbox-label">
              <input v-model="form.genericoTempos" type="checkbox" :value="t.valor" />
              <span>{{ t.label }}</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Semanas litúrgicas específicas</label>
          <p class="field-hint">Aparece em todos os dias da(s) semana(s) selecionada(s).</p>
          <div class="multi-select-search">
            <input v-model="buscaSemana" type="text" class="form-input" placeholder="Buscar semana..." />
            <div class="multi-select-list">
              <!-- Selecionados sempre no topo -->
              <template v-if="semanasSelcionadas.length">
                <label
                  v-for="s in semanasSelcionadas"
                  :key="`sel-${s.id}`"
                  class="multi-select-item checked"
                >
                  <input v-model="form.semanasIds" type="checkbox" :value="s.id" />
                  <span>{{ s.nome }}</span>
                </label>
                <div class="multi-select-divider" />
              </template>
              <label
                v-for="s in semanasFiltradas"
                :key="s.id"
                class="multi-select-item"
                :class="{ checked: form.semanasIds.includes(s.id) }"
              >
                <input v-model="form.semanasIds" type="checkbox" :value="s.id" />
                <span>{{ s.nome }}</span>
              </label>
              <div v-if="semanasFiltradas.length === 0 && !semanasSelcionadas.length" class="empty-select">Nenhuma semana encontrada.</div>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Dias litúrgicos específicos</label>
          <p class="field-hint">Aparece apenas no(s) dia(s) selecionado(s).</p>
          <div class="multi-select-search">
            <input v-model="buscaDia" type="text" class="form-input" placeholder="Buscar dia..." @input="buscarDias" />
            <div class="multi-select-list">
              <!-- Selecionados sempre no topo -->
              <template v-if="diasSelecionados.length">
                <label
                  v-for="d in diasSelecionados"
                  :key="`sel-${d.id}`"
                  class="multi-select-item checked"
                >
                  <input v-model="form.diasIds" type="checkbox" :value="d.id" @change="onAlternarDia(d, ($event.target as HTMLInputElement).checked)" />
                  <span>{{ d.nome }}</span>
                </label>
                <div class="multi-select-divider" />
              </template>
              <label
                v-for="d in diasFiltrados"
                :key="d.id"
                class="multi-select-item"
                :class="{ checked: form.diasIds.includes(d.id) }"
              >
                <input v-model="form.diasIds" type="checkbox" :value="d.id" @change="onAlternarDia(d, ($event.target as HTMLInputElement).checked)" />
                <span>{{ d.nome }}</span>
              </label>
              <div v-if="diasFiltrados.length === 0 && !diasSelecionados.length" class="empty-select">
                Nenhum dia encontrado.
              </div>
            </div>
          </div>
        </div>
      </section>
    </form>

    <!-- Botões rodapé -->
    <div class="form-footer">
      <NuxtLink to="/admin/cantos" class="btn btn-secondary">‹ Cantos</NuxtLink>
      <button class="btn btn-primary" :disabled="salvando" @click="salvar">
        {{ salvando ? 'Salvando...' : 'Salvar' }}
      </button>
    </div>

    <!-- Toast -->
    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import Toast from '~/components/Toast.vue'
import { TEMPOS as tempos, MOMENTOS as momentos } from '~/constants/liturgia'
definePageMeta({ layout: 'admin' })

const route = useRoute()
const id = route.params.id as string
const isNovo = id === 'novo'

const salvando = ref(false)
const erro = ref('')
const toast = ref({ msg: '', tipo: '' })
const buscaSemana = ref('')
const buscaDia = ref('')
const sugestoesArtistas = ref<string[]>([])

const form = ref({
  nome: '',
  artistas: [''] as string[],
  cifra: '',
  fonteBiblica: '',
  rascunho: false,
  sugestao: false,
  ritmo: '',
  observacoes: '',
  anos: [] as string[],
  tempos: [] as string[],
  momentos: [] as string[],
  genericoTempos: [] as string[],
  links: [] as { url: string; tipo: string; descricao: string; exibirVisualizacao: boolean }[],
  diasIds: [] as number[],
  semanasIds: [] as number[],
})

const { data: todasSemanas } = await useFetch<{ id: number; nome: string; tempo: string }[]>('/api/admin/semanas')

// Dias litúrgicos: busca no backend ao digitar + selecionados sempre visíveis
const diasBusca = ref<{ id: number; nome: string }[]>([])
const diasSelecionadosObj = ref<{ id: number; nome: string }[]>([])
let timerBuscaDia: ReturnType<typeof setTimeout> | null = null

// Selecionados sempre visíveis
const semanasSelcionadas = computed(() =>
  (todasSemanas.value || []).filter((s) => form.value.semanasIds.includes(s.id))
)
const diasSelecionados = computed(() =>
  diasSelecionadosObj.value.filter((d) => form.value.diasIds.includes(d.id))
)

const semanasFiltradas = computed(() => {
  if (!todasSemanas.value) return []
  const q = buscaSemana.value.toLowerCase()
  return todasSemanas.value
    .filter((s) => !form.value.semanasIds.includes(s.id) && s.nome.toLowerCase().includes(q))
})

const diasFiltrados = computed(() =>
  diasBusca.value.filter((d) => !form.value.diasIds.includes(d.id))
)

function onAlternarDia(d: { id: number; nome: string }, checked: boolean) {
  if (checked && !diasSelecionadosObj.value.some((x) => x.id === d.id)) {
    diasSelecionadosObj.value.push(d)
  }
  if (!checked) {
    diasSelecionadosObj.value = diasSelecionadosObj.value.filter((x) => x.id !== d.id)
  }
}

function buscarDias() {
  if (timerBuscaDia) clearTimeout(timerBuscaDia)
  timerBuscaDia = setTimeout(async () => {
    const q = buscaDia.value.trim()
    try {
      diasBusca.value = await $fetch<{ id: number; nome: string }[]>('/api/admin/dias/select', {
        query: { busca: q, limit: 50 },
      })
    } catch {
      diasBusca.value = []
    }
  }, 250)
}

async function carregarDiasSelecionados() {
  if (!form.value.diasIds.length) {
    diasSelecionadosObj.value = []
    return
  }
  try {
    diasSelecionadosObj.value = await $fetch<{ id: number; nome: string }[]>('/api/admin/dias/select', {
      query: { ids: form.value.diasIds.join(','), limit: 200 },
    })
  } catch {
    diasSelecionadosObj.value = []
  }
}

// Artistas
function adicionarArtista() { form.value.artistas.push('') }
function removerArtista(i: number) { form.value.artistas.splice(i, 1) }

// Carregar sugestões de artistas + dias do select
onMounted(async () => {
  try {
    sugestoesArtistas.value = await $fetch<string[]>('/api/cantos/artistas')
  } catch {}
  buscarDias()
  await carregarDiasSelecionados()
})

onBeforeUnmount(() => {
  if (timerBuscaDia) clearTimeout(timerBuscaDia)
})

// Carregar canto existente
if (!isNovo) {
  const canto = await $fetch<any>(`/api/cantos/${id}`)
  const artistasArr = (() => { try { return JSON.parse(canto.artistas) } catch { return [] } })()

  form.value = {
    nome: canto.nome,
    sugestao: canto.sugestao ?? false,
    artistas: artistasArr.length ? artistasArr : [''],
    cifra: canto.cifra || '',
    fonteBiblica: canto.fonteBiblica || '',
    rascunho: canto.rascunho,
    ritmo: canto.ritmo || '',
    observacoes: canto.observacoes || '',
    anos: JSON.parse(canto.anos) || [],
    tempos: JSON.parse(canto.tempos) || [],
    momentos: JSON.parse(canto.momentos) || [],
    genericoTempos: JSON.parse(canto.genericoTempos) || [],
    links: canto.links.map((l: any) => ({
      url: l.url,
      tipo: l.tipo,
      descricao: l.descricao || '',
      exibirVisualizacao: l.exibirVisualizacao ?? false,
    })),
    diasIds: canto.dias.map((d: any) => d.diaId),
    semanasIds: canto.semanas.map((s: any) => s.semanaId),
  }
}

function mostrarToast(msg: string, tipo: 'ok' | 'erro' | 'info' = 'ok') {
  toast.value = { msg, tipo }
  setTimeout(() => { toast.value = { msg: '', tipo: '' } }, 3000)
}

async function salvar() {
  if (!form.value.nome.trim()) { erro.value = 'O nome é obrigatório.'; return }
  salvando.value = true
  erro.value = ''
  try {
    const payload = {
      ...form.value,
      artistas: form.value.artistas.filter((a) => a.trim()),
    }
    if (isNovo) {
      const novo = await $fetch<{ id: number }>('/api/admin/cantos', { method: 'POST', body: payload })
      mostrarToast('✓ Canto criado com sucesso!', 'ok')
      await navigateTo(`/admin/cantos/${novo.id}`)
    } else {
      await $fetch(`/api/admin/cantos/${id}`, { method: 'PUT', body: payload })
      mostrarToast('✓ Salvo com sucesso!', 'ok')
    }
  } catch (e: any) {
    mostrarToast('✗ Erro ao salvar', 'erro')
    erro.value = e?.data?.statusMessage || 'Erro ao salvar.'
  } finally {
    salvando.value = false
  }
}

useHead({ title: isNovo ? 'Novo canto' : 'Editar canto' })
</script>

<style scoped>
.canto-form-page { max-width: 800px; }
.page-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.75rem; flex-wrap: wrap; }
.page-header h1 { font-family: var(--font-display); font-size: 1.5rem; margin: 0; flex: 1; }
.back-btn { font-size: 0.875rem; color: var(--text-muted); padding: 0.35rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); white-space: nowrap; }
.back-btn:hover { background: var(--bg-hover); }
.header-actions { display: flex; align-items: center; gap: 0.75rem; }
.rascunho-toggle { display: flex; align-items: center; gap: 0.4rem; font-size: 0.8rem; color: var(--text-secondary); cursor: pointer; }
.canto-form { display: flex; flex-direction: column; gap: 1.25rem; }
.section-title { font-family: var(--font-display); font-size: 1.05rem; margin: 0 0 0.35rem; }
.section-title small { font-size: 0.7rem; font-weight: 400; color: var(--text-muted); text-transform: none; letter-spacing: 0; }
.section-hint, .field-hint { font-size: 0.78rem; color: var(--text-muted); margin: 0 0 1rem; }
.field-hint { margin: 0.2rem 0 0.5rem; }

/* Artistas */
.artistas-lista { display: flex; flex-direction: column; gap: 0.4rem; }
.artista-row { display: flex; gap: 0.4rem; align-items: center; }
.artista-row .form-input { flex: 1; }
.artista-remove { background: none; border: 1px solid var(--border-color); border-radius: var(--radius-sm); width: 1.875rem; height: 1.875rem; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-muted); font-size: 0.75rem; flex-shrink: 0; }
.artista-remove:hover { background: #fdf0f0; color: var(--color-danger); border-color: var(--color-danger); }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.checkboxes-row { display: flex; gap: 1rem; flex-wrap: wrap; }
.checkboxes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.4rem; }
.checkbox-label { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: var(--text-secondary); cursor: pointer; padding: 0.25rem 0; }

.multi-select-search { display: flex; flex-direction: column; gap: 0.5rem; }
.multi-select-list { border: 1px solid var(--border-color); border-radius: var(--radius-sm); max-height: 200px; overflow-y: auto; background: var(--bg-primary); }
.multi-select-item { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.75rem; font-size: 0.8rem; cursor: pointer; border-bottom: 1px solid var(--border-color); }
.multi-select-item:last-child { border-bottom: none; }
.multi-select-item:hover { background: var(--bg-hover); }
.multi-select-item.checked { background: var(--color-primary-soft); color: var(--color-primary); font-weight: 500; }
.multi-select-divider { height: 2px; background: var(--border-color); margin: 0; }
.empty-select { padding: 0.75rem; font-size: 0.8rem; color: var(--text-muted); text-align: center; }

.form-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 0.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border-color); }
.erro-banner { background: #fdf0f0; color: var(--color-danger); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.875rem; margin-bottom: 1rem; }
</style>
