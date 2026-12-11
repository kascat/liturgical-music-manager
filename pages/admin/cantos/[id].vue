<template>
  <div class="canto-form-page">
    <div class="page-header">
      <NuxtLink to="/admin/cantos" class="btn btn-ghost icon-btn" aria-label="Cantos" title="Cantos"><Icon name="mdi:chevron-left" /></NuxtLink>
      <h1>{{ isNovo ? 'Novo canto' : 'Editar canto' }}</h1>
      <div class="header-actions">
        <label class="rascunho-toggle">
          <input v-model="form.rascunho" type="checkbox" />
          <span>Pendente</span>
        </label>
        <label class="rascunho-toggle" title="Sem cifra (campo interno: sugestao)">
          <input v-model="form.sugestao" type="checkbox" />
          <span>Sem cifra (SC)</span>
        </label>
        <label class="rascunho-toggle" title="Oculta o canto das listagens públicas, mas mantém o acesso direto pelo link">
          <input v-model="form.naoListar" type="checkbox" />
          <span>Não listar</span>
        </label>
        <NuxtLink v-if="!isNovo" :to="`/canto/${id}`" class="btn btn-ghost btn-ghost-info icon-btn" aria-label="Ver canto" title="Ver canto">
          <Icon name="mdi:eye-outline" />
        </NuxtLink>
        <button v-if="!isNovo" class="btn btn-ghost btn-ghost-primary" :disabled="clonando" @click="confirmarClone">
          <Icon name="mdi:content-copy" /> {{ clonando ? 'Clonando...' : 'Clonar' }}
        </button>
        <button class="btn btn-ghost btn-ghost-success" :disabled="salvando" @click="salvar">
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
              <ArtistaAutocomplete v-model="form.artistas[i]" />
              <button v-if="i > 0" type="button" class="artista-remove" @click="removerArtista(i)"><Icon name="mdi:close" /></button>
            </div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" style="margin-top: 0.5rem" @click="adicionarArtista">
            <Icon name="mdi:plus" /> Artista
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
          <label class="form-label">Outras informações <small>(visível ao usuário final)</small></label>
          <AutoGrowTextarea v-model="form.observacoes" :rows="2" placeholder="Informações auxiliares do canto para o público..." />
        </div>

        <div class="form-group">
          <label class="form-label">Nota interna <small>(IA/Admin — não exibida ao usuário final)</small></label>
          <AutoGrowTextarea v-model="form.nota" :rows="3" placeholder="Notas de importação, correções e detalhes técnicos..." />
        </div>
      </section>

      <!-- CIFRA -->
      <section class="form-section card">
        <h2 class="section-title">Cifra</h2>
        <p class="section-hint">Cole o texto em formato monoespaçado. Selecione um trecho e use o botão <strong>N</strong> (ou Ctrl+B) para negrito. Linhas com apenas acordes são destacadas automaticamente.</p>
        <div class="cifra-edit-bar">
          <button type="button" class="toolbar-btn" title="Negrito na seleção (Ctrl+B)" @click="aplicarNegritoCifra">
            <strong>N</strong>
          </button>
          <span class="toolbar-hint">Selecione o texto e clique em N</span>
        </div>
        <div
          ref="cifraEl"
          class="cifra-editor"
          contenteditable="true"
          spellcheck="false"
          @input="sincronizarCifraEditor"
          @keydown.ctrl.b.prevent="aplicarNegritoCifra"
          @keydown.meta.b.prevent="aplicarNegritoCifra"
        />
      </section>

      <!-- LINKS -->
      <section class="form-section card">
        <h2 class="section-title">Links</h2>
        <LinksInput v-model="form.links" />
      </section>

      <!-- USO LITÚRGICO -->
      <section class="form-section card">
        <h2 class="section-title">Uso litúrgico <small>(Usado para exibir no calendário)</small></h2>
        <p class="section-hint">Define quando este canto aparece no calendário. Todos os campos são opcionais.</p>

        <div class="form-group">
          <label class="form-label">Momentos da missa</label>
          <div class="checkboxes-grid">
            <label v-for="m in momentos" :key="m" class="checkbox-label">
              <input v-model="form.momentos" type="checkbox" :value="m" />
              <span>{{ m }}</span>
            </label>
          </div>
        </div>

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
                  :key="`sel-${s.slug}`"
                  class="multi-select-item checked"
                >
                  <input v-model="form.semanas" type="checkbox" :value="s.slug" />
                  <span>{{ s.nome }}</span>
                </label>
                <div class="multi-select-divider" />
              </template>
              <label
                v-for="s in semanasFiltradas"
                :key="s.slug"
                class="multi-select-item"
                :class="{ checked: form.semanas.includes(s.slug) }"
              >
                <input v-model="form.semanas" type="checkbox" :value="s.slug" />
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
              <!-- Selecionados sempre no topo (com anos A/B/C e paridade por dia) -->
              <template v-if="diasSelecionados.length">
                <div
                  v-for="d in diasSelecionados"
                  :key="`sel-${d.id}`"
                  class="multi-select-item checked dia-com-anos"
                >
                  <label class="dia-sel">
                    <input v-model="form.diasIds" type="checkbox" :value="d.id" @change="onAlternarDia(d, ($event.target as HTMLInputElement).checked)" />
                    <span class="dia-sel-nome">{{ d.nome }}</span>
                  </label>
                  <div class="dia-anos" title="Restrições de exibição neste dia (vazio = todos)">
                    <span class="dia-anos-label">Anos:</span>
                    <label v-for="ano in ANOS" :key="ano" class="ano-toggle">
                      <input type="checkbox" :checked="temAno(d.id, ano)" @change="toggleAno(d.id, ano)" />
                      <span>{{ ano }}</span>
                    </label>
                    <span class="dia-anos-label dia-anos-label-sec">Paridade:</span>
                    <label v-for="p in PARIDADES" :key="p" class="ano-toggle">
                      <input type="checkbox" :checked="temParidade(d.id, p)" @change="toggleParidade(d.id, p)" />
                      <span>{{ p }}</span>
                    </label>
                    <span v-if="!anosPorDia[d.id]?.length && !paridadesPorDia[d.id]?.length" class="dia-anos-vazio">todos</span>
                  </div>
                </div>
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

      <!-- CONTEÚDO LITÚRGICO -->
      <section class="form-section card">
        <h2 class="section-title">Conteúdo litúrgico <small>(antífonas, salmos, evangelho...)</small></h2>
        <p class="section-hint">Vincula o canto ao item específico da liturgia importada (ex.: Antífona de entrada — Gradual do 2º Domingo do Advento). É uma relação com o conteúdo da liturgia, não um texto livre.</p>

        <div v-if="form.conteudos.length" class="conteudos-vinculados">
          <div v-for="(c, i) in form.conteudos" :key="`cont-${i}-${c.diaConteudoId}`">
            <div v-if="edicaoConteudo?.idx === i" class="conteudo-edicao">
              <div class="conteudo-edicao-titulo">
                Editando conteúdo de <strong>{{ c.diaNome || c.diaSlug }}</strong>
              </div>
              <ConteudoPicker v-model="edicaoConteudo.selecionadoId" :opcoes="edicaoConteudo.opcoes" />
              <div class="form-group">
                <label class="form-label">Observação do vínculo <small>(opcional)</small></label>
                <AutoGrowTextarea v-model="edicaoConteudo.observacao" :rows="2" placeholder="Observação do vínculo..." />
              </div>
              <div class="conteudo-edicao-acoes">
                <button type="button" class="btn btn-secondary btn-sm" @click="cancelarEdicaoConteudo">Cancelar</button>
                <button type="button" class="btn btn-primary btn-sm" :disabled="!edicaoConteudo.selecionadoId" @click="salvarEdicaoConteudo">
                  Salvar vínculo
                </button>
              </div>
            </div>
            <div v-else class="conteudo-vinculo">
              <div class="conteudo-vinculo-info">
                <div class="conteudo-vinculo-titulo"><strong>{{ c.diaNome || c.diaSlug }}</strong> — {{ c.titulo || c.slot }}</div>
                <div class="conteudo-vinculo-meta">
                  {{ c.slot }}
                  <span v-if="c.variante"> · {{ c.variante }}</span>
                  <span v-if="c.ciclo && c.ciclo !== '*'"> · Ano {{ c.ciclo }}</span>
                  <span v-if="c.ferial && c.ferial !== '*'"> · Ferial {{ c.ferial }}</span>
                  <span v-if="c.opcao"> · opção {{ c.opcao + 1 }}</span>
                </div>
                <div v-if="c.observacao" class="conteudo-vinculo-obs">{{ c.observacao }}</div>
              </div>
              <div class="conteudo-vinculo-acoes">
                <button type="button" class="btn-icon" title="Editar vínculo" @click="editarConteudo(i)">
                  <Icon name="mdi:pencil-outline" />
                </button>
                <button type="button" class="btn-icon btn-icon-danger" title="Remover vínculo" @click="removerConteudo(i)">
                  <Icon name="mdi:close" />
                </button>
              </div>
            </div>
          </div>
        </div>
        <p v-else class="empty-select">Nenhum conteúdo vinculado.</p>

        <div class="conteudo-add">
          <div class="form-group">
            <label class="form-label">Dia litúrgico</label>
            <RemoteSelect
              v-model="conteudoDiaId"
              fetch-url="/api/admin/dias/select"
              placeholder="Buscar dia..."
              :selecionado-nome="conteudoDiaNome"
              @selecionar="carregarConteudosDia"
              @limpar="limparConteudosDia"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Item de conteúdo</label>
            <ConteudoPicker
              v-if="conteudosDia.length"
              v-model="conteudoSelecionadoId"
              :opcoes="conteudosDia"
            />
            <p v-else class="field-hint">Escolha um dia para carregar os conteúdos.</p>
          </div>
          <div class="form-group">
            <label class="form-label">Observação do vínculo <small>(opcional)</small></label>
            <AutoGrowTextarea v-model="conteudoObservacao" :rows="2" placeholder="Ex.: proveniência/observação da importação" />
          </div>
          <div class="conteudo-add-actions">
            <button type="button" class="btn btn-secondary btn-sm" :disabled="!conteudoSelecionadoId" @click="adicionarConteudo">
              <Icon name="mdi:plus" /> Adicionar vínculo
            </button>
          </div>
        </div>
      </section>
    </form>

    <!-- Botões rodapé -->
    <div class="form-footer">
      <NuxtLink to="/admin/cantos" class="btn btn-secondary"><Icon name="mdi:chevron-left" /> Cantos</NuxtLink>
      <button class="btn btn-primary" :disabled="salvando" @click="salvar">
        {{ salvando ? 'Salvando...' : 'Salvar' }}
      </button>
    </div>

    <ConfirmDialog
      v-if="confirmarCloneAberto"
      title="Clonar canto?"
      :message="`Será criada uma cópia de <strong>${form.nome}</strong> com todos os dados e vínculos, com o sufixo <strong>(Cópia)</strong> no título.`"
      confirm-text="Clonar"
      cancel-text="Cancelar"
      @cancel="confirmarCloneAberto = false"
      @confirm="clonar"
    />

    <!-- Toast -->
    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import Toast from '~/components/Toast.vue'
import ConfirmDialog from '~/components/ConfirmDialog.vue'
import ArtistaAutocomplete from '~/components/ArtistaAutocomplete.vue'
import { TEMPOS as tempos, MOMENTOS as momentos, SEMANAS as todasSemanas } from '~/constants/liturgia'
import { parseJsonArray } from '~/utils/json'
import { renderCifra } from '~/composables/useCifra'
import { normalizarCifraHtml, extrairCanonicoDoEditor } from '~/utils/cifra-html'
definePageMeta({ layout: 'admin' })

const route = useRoute()
const id = route.params.id as string
const isNovo = id === 'novo'

const salvando = ref(false)
const clonando = ref(false)
const confirmarCloneAberto = ref(false)
const erro = ref('')
const { toast, mostrarToast } = useAppToast()
const buscaSemana = ref('')
const buscaDia = ref('')
const cifraEl = ref<HTMLElement | null>(null)

// Vínculo com itens de conteúdo da liturgia importada (CantoConteudo)
const conteudoDiaId = ref<number | null>(null)
const conteudoDiaNome = ref('')
const conteudosDia = ref<any[]>([])
const conteudoSelecionadoId = ref<number | null>(null)
const conteudoObservacao = ref('')
const edicaoConteudo = ref<null | {
  idx: number
  diaId: number
  diaNome: string
  opcoes: any[]
  selecionadoId: number | null
  observacao: string
}>(null)

// Renderiza o conteúdo canônico no editor quando ele monta
watch(cifraEl, (el) => {
  if (!el || el.dataset.carregado === '1') return
  el.innerHTML = renderCifra(form.value.cifra || '')
  el.dataset.carregado = '1'
})

function aplicarNegritoCifra() {
  cifraEl.value?.focus()
  document.execCommand('bold', false)
  sincronizarCifraEditor()
}

function sincronizarCifraEditor() {
  if (!cifraEl.value) return
  form.value.cifra = normalizarCifraHtml(extrairCanonicoDoEditor(cifraEl.value))
}

const form = ref({
  nome: '',
  artistas: [''] as string[],
  cifra: '',
  fonteBiblica: '',
  rascunho: false,
  sugestao: false,
  naoListar: false,
  ritmo: '',
  observacoes: '',
  nota: '',
  // DEPRECADO: campo mantido apenas para não apagar dados legados. A UI usa genericoTempos.
  tempos: [] as string[],
  momentos: [] as string[],
  genericoTempos: [] as string[],
  links: [] as { url: string; tipo: string; descricao: string; exibirVisualizacao: boolean; exibirPartitura: boolean }[],
  diasIds: [] as number[],
  semanas: [] as string[],
  conteudos: [] as {
    diaConteudoId: number
    diaId: number
    diaSlug: string
    diaNome: string
    slot: string
    titulo: string
    variante: string
    ciclo: string
    ferial: string
    opcao: number
    observacao: string
  }[],
})

// Restrições por dia vinculado (vazio = todos)
const ANOS = ['A', 'B', 'C'] as const
const PARIDADES = ['Par', 'Ímpar'] as const
const anosPorDia = ref<Record<number, string[]>>({})
const paridadesPorDia = ref<Record<number, string[]>>({})

function temAno(diaId: number, ano: string): boolean {
  return (anosPorDia.value[diaId] || []).includes(ano)
}
function toggleAno(diaId: number, ano: string) {
  const atual = anosPorDia.value[diaId] || []
  const novo = atual.includes(ano) ? atual.filter((a) => a !== ano) : [...atual, ano]
  anosPorDia.value = { ...anosPorDia.value, [diaId]: novo }
}
function temParidade(diaId: number, paridade: string): boolean {
  return (paridadesPorDia.value[diaId] || []).includes(paridade)
}
function toggleParidade(diaId: number, paridade: string) {
  const atual = paridadesPorDia.value[diaId] || []
  const novo = atual.includes(paridade) ? atual.filter((p) => p !== paridade) : [...atual, paridade]
  paridadesPorDia.value = { ...paridadesPorDia.value, [diaId]: novo }
}

// Dias litúrgicos: busca no backend ao digitar + selecionados sempre visíveis
const diasBusca = ref<{ id: number; nome: string }[]>([])
const diasSelecionadosObj = ref<{ id: number; nome: string }[]>([])
let timerBuscaDia: ReturnType<typeof setTimeout> | null = null

// Selecionados sempre visíveis
const semanasSelcionadas = computed(() =>
  todasSemanas.filter((s) => form.value.semanas.includes(s.slug))
)
const diasSelecionados = computed(() =>
  diasSelecionadosObj.value.filter((d) => form.value.diasIds.includes(d.id))
)

const semanasFiltradas = computed(() => {
  const q = buscaSemana.value.toLowerCase()
  return todasSemanas
    .filter((s) => !form.value.semanas.includes(s.slug) && s.nome.toLowerCase().includes(q))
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
    const nextAnos = { ...anosPorDia.value }
    delete nextAnos[d.id]
    anosPorDia.value = nextAnos
    const nextParidades = { ...paridadesPorDia.value }
    delete nextParidades[d.id]
    paridadesPorDia.value = nextParidades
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

// Conteúdo litúrgico (CantoConteudo)
async function carregarOpcoesConteudo(diaId: number): Promise<any[]> {
  try {
    return await $fetch<any[]>(`/api/admin/dias/${diaId}/conteudos`, { query: { preview: 1 } })
  } catch {
    return []
  }
}

async function carregarConteudosDia(d: { id: number; nome: string }) {
  conteudoDiaNome.value = d.nome
  conteudoSelecionadoId.value = null
  conteudosDia.value = await carregarOpcoesConteudo(d.id)
}

function limparConteudosDia() {
  conteudoDiaId.value = null
  conteudoDiaNome.value = ''
  conteudosDia.value = []
  conteudoSelecionadoId.value = null
}

function rotuloDiaConteudo(dc: any): string {
  const base = dc?.titulo || dc?.slot || 'Conteúdo'
  const extras: string[] = []
  const variante = String(dc?.variante || '').toLowerCase()
  if (variante && !base.toLowerCase().includes(variante)) extras.push(dc.variante)
  if (dc?.ciclo && dc.ciclo !== '*') extras.push(`Ano ${dc.ciclo}`)
  if (dc?.ferial && dc.ferial !== '*') extras.push(`Ferial ${dc.ferial}`)
  if (dc?.opcao) extras.push(`opção ${dc.opcao + 1}`)
  return extras.length ? `${base} (${extras.join(' · ')})` : base
}

function adicionarConteudo() {
  const dc = conteudosDia.value.find((x) => x.id === conteudoSelecionadoId.value)
  if (!dc) return
  if (form.value.conteudos.some((c) => c.diaConteudoId === dc.id)) {
    mostrarToast('Este conteúdo já está vinculado.', 'info')
    return
  }
  form.value.conteudos.push({
    diaConteudoId: dc.id,
    diaId: dc.diaId,
    diaSlug: dc.diaSlug,
    diaNome: conteudoDiaNome.value,
    slot: dc.slot,
    titulo: dc.titulo || '',
    variante: dc.variante || '',
    ciclo: dc.ciclo || '*',
    ferial: dc.ferial || '*',
    opcao: dc.opcao ?? 0,
    observacao: conteudoObservacao.value.trim(),
  })
  conteudoSelecionadoId.value = null
  conteudoObservacao.value = ''
  mostrarToast('✓ Conteúdo vinculado.', 'ok')
}

async function editarConteudo(i: number) {
  const c = form.value.conteudos[i]
  if (!c) return
  edicaoConteudo.value = {
    idx: i,
    diaId: c.diaId,
    diaNome: c.diaNome,
    opcoes: [],
    selecionadoId: c.diaConteudoId,
    observacao: c.observacao,
  }
  if (c.diaId) {
    const opcoes = await carregarOpcoesConteudo(c.diaId)
    if (edicaoConteudo.value?.idx === i) edicaoConteudo.value.opcoes = opcoes
  }
}

function cancelarEdicaoConteudo() {
  edicaoConteudo.value = null
}

function salvarEdicaoConteudo() {
  const ed = edicaoConteudo.value
  if (!ed) return
  const op = ed.opcoes.find((o) => o.id === ed.selecionadoId)
  if (!op) {
    mostrarToast('Selecione o item de conteúdo.', 'info')
    return
  }
  const atual = form.value.conteudos[ed.idx]
  if (!atual) return
  Object.assign(atual, {
    diaConteudoId: op.id,
    diaId: op.diaId,
    diaSlug: op.diaSlug,
    diaNome: ed.diaNome,
    slot: op.slot,
    titulo: op.titulo || '',
    variante: op.variante || '',
    ciclo: op.ciclo || '*',
    ferial: op.ferial || '*',
    opcao: op.opcao ?? 0,
    observacao: ed.observacao.trim(),
  })
  edicaoConteudo.value = null
  mostrarToast('✓ Vínculo atualizado.', 'ok')
}

function removerConteudo(i: number) {
  if (edicaoConteudo.value) {
    if (edicaoConteudo.value.idx === i) edicaoConteudo.value = null
    else if (edicaoConteudo.value.idx > i) edicaoConteudo.value.idx--
  }
  form.value.conteudos.splice(i, 1)
}

// Artistas
function adicionarArtista() { form.value.artistas.push('') }
function removerArtista(i: number) { form.value.artistas.splice(i, 1) }

// Carregar dias do select
onMounted(async () => {
  buscarDias()
  await carregarDiasSelecionados()
})

onBeforeUnmount(() => {
  if (timerBuscaDia) clearTimeout(timerBuscaDia)
})

// Carregar canto existente
if (!isNovo) {
  const canto = await $fetch<any>(`/api/admin/cantos/${id}`)
  const artistasArr = parseJsonArray<string>(canto.artistas)

  form.value = {
    nome: canto.nome,
    sugestao: canto.sugestao ?? false,
    naoListar: canto.naoListar ?? false,
    artistas: artistasArr.length ? artistasArr : [''],
    cifra: canto.cifra || '',
    fonteBiblica: canto.fonteBiblica || '',
    rascunho: canto.rascunho,
    ritmo: canto.ritmo || '',
    observacoes: canto.observacoes || '',
    nota: canto.nota || '',
    tempos: parseJsonArray<string>(canto.tempos),
    momentos: parseJsonArray<string>(canto.momentos),
    genericoTempos: parseJsonArray<string>(canto.genericoTempos),
    links: canto.links.map((l: any) => ({
      url: l.url,
      tipo: l.tipo,
      descricao: l.descricao || '',
      exibirVisualizacao: l.exibirVisualizacao ?? false,
      exibirPartitura: l.exibirPartitura ?? false,
    })),
    diasIds: canto.dias.map((d: any) => d.diaId),
    semanas: parseJsonArray<string>(canto.semanas),
    conteudos: (canto.conteudos || []).map((cc: any) => ({
      diaConteudoId: cc.diaConteudoId,
      diaId: cc.diaConteudo?.diaId ?? cc.diaConteudo?.dia?.id ?? 0,
      diaSlug: cc.diaConteudo?.diaSlug || '',
      diaNome: cc.diaConteudo?.dia?.nome || cc.diaConteudo?.diaSlug || '',
      slot: cc.diaConteudo?.slot || '',
      titulo: cc.diaConteudo?.titulo || '',
      variante: cc.diaConteudo?.variante || '',
      ciclo: cc.diaConteudo?.ciclo || '*',
      ferial: cc.diaConteudo?.ferial || '*',
      opcao: cc.diaConteudo?.opcao ?? 0,
      observacao: cc.observacao || '',
    })),
  }

  // Restrições por dia (só preenche quando houver restrição)
  const mapaAnos: Record<number, string[]> = {}
  const mapaParidades: Record<number, string[]> = {}
  for (const d of canto.dias) {
    const anos = parseJsonArray<string>(d.anos)
    if (anos.length) mapaAnos[d.diaId] = anos
    const paridades = parseJsonArray<string>(d.paridades)
    if (paridades.length) mapaParidades[d.diaId] = paridades
  }
  anosPorDia.value = mapaAnos
  paridadesPorDia.value = mapaParidades
}

async function salvar() {
  if (!form.value.nome.trim()) { erro.value = 'O nome é obrigatório.'; return }
  salvando.value = true
  erro.value = ''
  try {
    // Sincroniza a cifra do editor (HTML) para o formato canônico salvo
    if (cifraEl.value) {
      form.value.cifra = normalizarCifraHtml(extrairCanonicoDoEditor(cifraEl.value))
    }
    const payload = {
      ...form.value,
      artistas: form.value.artistas.filter((a) => a.trim()),
      dias: form.value.diasIds.map((diaId) => ({
        diaId,
        anos: anosPorDia.value[diaId] || [],
        paridades: paridadesPorDia.value[diaId] || [],
      })),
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

function confirmarClone() {
  confirmarCloneAberto.value = true
}

async function clonar() {
  if (isNovo || clonando.value) return
  clonando.value = true
  try {
    const novo = await $fetch<{ id: number }>(`/api/admin/cantos/${id}/clonar`, { method: 'POST' })
    confirmarCloneAberto.value = false
    mostrarToast('✓ Canto clonado com sucesso!', 'ok')
    await navigateTo(`/admin/cantos/${novo.id}`)
  } catch (e: any) {
    mostrarToast('✗ Erro ao clonar', 'erro')
    erro.value = e?.data?.statusMessage || 'Erro ao clonar.'
  } finally {
    clonando.value = false
  }
}

useHead({ title: isNovo ? 'Novo canto' : 'Editar canto' })
</script>

<style scoped>
.canto-form-page { max-width: 800px; }
.page-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.75rem; flex-wrap: wrap; }
.page-header h1 { font-size: 1.5rem; flex: 1; }
.header-actions { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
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
.artista-remove:hover { background: var(--color-danger-soft); color: var(--color-danger); border-color: var(--color-danger); }

/* Editor de cifra com negrito */
.cifra-edit-bar { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.4rem; }
.toolbar-btn { background: var(--bg-primary); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 4px; padding: 0.2rem 0.6rem; cursor: pointer; font-size: 0.875rem; }
.toolbar-btn:hover { background: var(--bg-hover); }
.toolbar-hint { font-size: 0.72rem; color: var(--text-muted); }
.cifra-editor {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.2;
  white-space: pre;
  overflow-x: auto;
  background: var(--bg-secondary);
  padding: 1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  outline: none;
  min-height: 8rem;
}
.cifra-editor:focus { border-color: var(--color-primary); }

.checkboxes-row { display: flex; gap: 1rem; flex-wrap: wrap; }
.checkboxes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 0.4rem; }

.multi-select-search { display: flex; flex-direction: column; gap: 0.5rem; }
.multi-select-list { border: 1px solid var(--border-color); border-radius: var(--radius-sm); max-height: 200px; overflow-y: auto; background: var(--bg-primary); }
.multi-select-item { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.75rem; font-size: 0.8rem; cursor: pointer; border-bottom: 1px solid var(--border-color); }
.multi-select-item:last-child { border-bottom: none; }
.multi-select-item:hover { background: var(--bg-hover); }
.multi-select-item.checked { background: var(--color-primary-soft); color: var(--color-primary); font-weight: 500; }

/* Dias selecionados com anos A/B/C por vínculo */
.multi-select-item.dia-com-anos { flex-direction: column; align-items: stretch; gap: 0.3rem; cursor: default; }
.dia-sel { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; min-width: 0; }
.dia-sel-nome { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dia-anos { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; padding-left: 1.4rem; }
.dia-anos-label { font-size: 0.72rem; color: var(--text-muted); }
.dia-anos-label-sec { margin-left: 0.35rem; }
.ano-toggle { display: inline-flex; align-items: center; gap: 0.2rem; font-size: 0.72rem; color: var(--text-secondary); cursor: pointer; }
.ano-toggle input { margin: 0; }
.dia-anos-vazio { font-size: 0.7rem; color: var(--text-muted); font-style: italic; }
.multi-select-divider { height: 2px; background: var(--border-color); margin: 0; }
.empty-select { padding: 0.75rem; font-size: 0.8rem; color: var(--text-muted); text-align: center; }

/* Conteúdo litúrgico vinculado */
.conteudos-vinculados { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 1rem; }
.conteudo-vinculo {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
}
.conteudo-vinculo-info { min-width: 0; }
.conteudo-vinculo-titulo { font-size: 0.82rem; }
.conteudo-vinculo-meta { font-size: 0.7rem; color: var(--text-muted); margin-top: 0.1rem; }
.conteudo-vinculo-obs { font-size: 0.72rem; color: var(--text-muted); margin-top: 0.2rem; white-space: pre-wrap; }
.conteudo-vinculo-acoes { display: flex; align-items: center; gap: 0.2rem; flex-shrink: 0; }
.conteudo-edicao {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.6rem;
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  background: var(--bg-primary);
}
.conteudo-edicao-titulo { font-size: 0.82rem; }
.conteudo-edicao-acoes { display: flex; justify-content: flex-end; gap: 0.4rem; }
.conteudo-add { display: flex; flex-direction: column; gap: 0.6rem; border-top: 1px dashed var(--border-color); padding-top: 0.75rem; }
.conteudo-add-actions { display: flex; justify-content: flex-end; }

.form-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 0.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border-color); }
</style>
