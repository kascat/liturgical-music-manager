<template>
  <div class="dia-page">
    <header>
      <div class="dia-header">
        <NuxtLink to="/" class="btn btn-ghost icon-btn" aria-label="Voltar" title="Voltar"><Icon name="mdi:chevron-left" /></NuxtLink>
        <div class="data-display"><Icon name="mdi:calendar-blank-outline" /> {{ dataFormatada }}</div>
      </div>
    </header>

    <div v-if="pending" class="loading-state">Carregando cantos...</div>

    <div v-else-if="dados" class="dia-content">
      <div class="dia-layout">
        <!-- ── CONTEÚDO PRINCIPAL ── -->
        <div class="dia-main">
          <!-- CABEÇALHO LITÚRGICO ÚNICO -->
          <div class="cabecalho-liturgico">
            <div class="cabecalho-topo">
              <img v-if="imagemPrincipal" :src="imagemPrincipal" :alt="tituloPrincipal" class="cab-imagem" />
              <div v-else class="cab-imagem cab-imagem-padrao">
                <ImagemCruz :size="64" />
              </div>
              <div class="cab-textos">
              <span class="tempo-badge" :class="classeTempo">{{ tempoLabel(dados.tempo) }}</span>
                <h1 class="cab-titulo">
                  {{ tituloPrincipal }}<span v-if="grauPrincipal" class="cab-titulo-grau"> — {{ grauPrincipal }}</span>
                </h1>
                <div v-if="subtitulosLiturgicos.length" class="cab-subtitulos">
                  <span v-for="sub in subtitulosLiturgicos" :key="sub.id" class="cab-subtitulo">
                    <span class="ponto-dia" :class="classeCorDia(sub.cor, dados.tempo)"></span>
                    <span>{{ sub.nome }}<span v-if="sub.grau" class="cab-subtitulo-grau"> — {{ sub.grau }}</span></span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- ── CANTOS ── -->
          <div v-if="todosPorMomento.length" class="secao-cantos">
            <div class="cantos-header separador">
              <div class="secao-label">Cantos</div>
            </div>

            <div v-for="momento in todosPorMomento" :key="momento.nome" class="momento-grupo">
              <h4 class="momento-titulo">{{ momento.nome }}</h4>
              <div class="cantos-lista">
                <div
                  v-for="item in momento.cantos"
                  :key="`${item.prioridade}-${item.canto.id}`"
                  class="canto-item"
                  :class="{ selecionado: selecionados.includes(item.canto.id) }"
                >
                  <NuxtLink :to="`/canto/${item.canto.id}`" class="canto-link">
                    <div class="canto-info">
                      <span class="canto-nome">{{ item.canto.nome }}</span>
                      <div class="canto-meta">
                        <span v-if="parseArray(item.canto.artistas).length" class="canto-artistas">{{ parseArray(item.canto.artistas).join(', ') }}</span>
                        <span v-if="item.canto.fonteBiblica" class="canto-biblica"><Icon name="mdi:book-open-variant" /> {{ item.canto.fonteBiblica }}</span>
                        <span v-for="tag in item.tags" :key="tag" class="canto-origem">{{ tag }}</span>
                        <span v-if="item.canto.sugestao" class="badge-sugestao">Sem cifra</span>
                      </div>
                    </div>
                    <span class="canto-seta"><Icon name="mdi:chevron-right" /></span>
                  </NuxtLink>
                  <div class="canto-actions no-print">
                    <button
                      v-if="temMidia(item.canto)"
                      type="button"
                      class="btn btn-ghost btn-ghost-info btn-sm canto-ouvir"
                      title="Ouvir áudios e vídeos"
                      @click="abrirMidia(item.canto)"
                    >
                      <Icon name="mdi:play-box-multiple-outline" /> Ouvir
                    </button>
                    <label class="canto-checkbox" title="Selecionar canto">
                      <input type="checkbox" :value="item.canto.id" v-model="selecionados" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="sem-cantos">Nenhum canto cadastrado para este dia.</div>
        </div>

        <!-- ── COLUNA LATERAL ── -->
        <aside class="dia-side">
          <!-- Liturgia do dia (conteúdo do BD) -->
          <div class="side-card">
            <h3 class="side-titulo">Liturgia do dia</h3>
            <template v-if="exibirLiturgia">
              <div class="liturgia-badges">
                <span class="tempo-badge" :class="classeTempo">{{ tempoLabel(dados.tempo) }}</span>
                <span v-if="liturgia?.dimensoes?.ciclo" class="badge-ano">Ano {{ anoLiturgico(data) }}</span>
                <span v-if="liturgia?.dimensoes?.ferial" class="badge-ano">Ano {{ anoParImpar(data) }}</span>
              </div>

              <div v-if="liturgia?.dias?.length > 1" class="liturgia-seletor">
                <label class="liturgia-seletor-label">Celebração</label>
                <select :value="diaSelecionado" @change="trocarDia(($event.target as HTMLSelectElement).value)">
                  <option value="">Liturgia do dia (Missa)</option>
                  <option v-for="d in diasSeletor" :key="d.slug" :value="d.slug">{{ d.nome }}</option>
                </select>
                <p v-if="!diaSelecionado && liturgia?.mistura" class="liturgia-hint">
                  Missa do dia: antífonas/orações de {{ liturgia.principalNome }} + leituras da féria
                  {{ liturgia.mistura.leiturasNome }}.
                </p>
              </div>

              <div v-if="comunsDisponiveis.length" class="liturgia-seletor">
                <label class="liturgia-seletor-label">Comum</label>
                <select :value="comumSelecionado" @change="trocarComum(($event.target as HTMLSelectElement).value)">
                  <option value="">Padrão{{ diaAtual?.comumPadrao ? `: ${rotuloComum(diaAtual.comumPadrao)}` : '' }}</option>
                  <option v-for="c in comunsDisponiveis" :key="c" :value="c">{{ rotuloComum(c) }}</option>
                </select>
              </div>

              <div v-if="liturgia?.mesclado?.length" class="liturgia-conteudo">
                <details v-for="(item, i) in liturgia.mesclado" :key="`${item.slot}-${i}`" class="liturgia-item">
                  <summary>
                    <span class="liturgia-slot">{{ rotuloLiturgia(item) }}</span>
                    <span v-if="item.referencia" class="liturgia-ref">{{ item.referencia }}</span>
                    <span v-if="item.origem !== 'proprio'" class="liturgia-origem">{{ item.origem }}</span>
                    <button
                      v-if="item.textoLatim"
                      type="button"
                      class="btn-latim"
                      :title="mostrarLatim[i] ? 'Mostrar vernáculo' : 'Mostrar latim'"
                      @click.stop.prevent="alternarLatim(i)"
                    >
                      {{ mostrarLatim[i] ? 'Vernáculo' : 'Latim' }}
                    </button>
                  </summary>
                  <div v-if="item.refrao && !mostrarLatim[i]" class="liturgia-refrao">{{ item.refrao }}</div>
                  <div v-if="mostrarLatim[i] && item.textoLatim" class="liturgia-texto liturgia-latim">{{ item.textoLatim }}</div>
                  <div v-else-if="item.texto" class="liturgia-texto">{{ item.texto }}</div>
                  <div v-else-if="item.textoLatim" class="liturgia-texto liturgia-latim">{{ item.textoLatim }}</div>
                </details>
              </div>
              <p v-else class="side-vazio">Conteúdo litúrgico ainda não importado para este dia.</p>
            </template>
            <a :href="linkPocketTerco" target="_blank" rel="noopener" class="btn btn-ghost btn-ghost-primary btn-sm btn-lista">
              <Icon name="mdi:book-open-variant" /> Conferir no Pocket Terço
            </a>
          </div>

          <!-- Cantos selecionados -->
          <div class="side-card">
            <h3 class="side-titulo">Cantos selecionados</h3>
            <p class="side-instrucao">Selecione os cantos ao lado e clique em "Gerar lista".</p>
            <div class="selecionados-lista">
              <div v-for="(canto, i) in cantosSelecionados" :key="canto.id" class="selecionado-item">
                <span class="selecionado-nome" :title="canto.nome">{{ canto.nome }}</span>
                <div class="selecionado-btns">
                  <button type="button" class="side-btn" :disabled="i === 0" title="Mover para cima" @click="moverSelecionado(i, -1)"><Icon name="mdi:chevron-up" /></button>
                  <button type="button" class="side-btn" :disabled="i === cantosSelecionados.length - 1" title="Mover para baixo" @click="moverSelecionado(i, 1)"><Icon name="mdi:chevron-down" /></button>
                  <button type="button" class="side-btn remover" title="Remover" @click="removerSelecionado(canto.id)"><Icon name="mdi:close" /></button>
                </div>
              </div>
              <div v-if="!cantosSelecionados.length" class="side-vazio">Nenhum canto selecionado.</div>
            </div>
            <div class="side-acoes">
              <button class="btn btn-primary btn-lista" :disabled="selecionados.length === 0" @click="irParaImpressao">
                <Icon name="mdi:clipboard-text-outline" /> Gerar lista{{ selecionados.length ? ` (${selecionados.length})` : '' }}
              </button>
              <button v-if="selecionados.length" type="button" class="btn btn-ghost btn-ghost-danger btn-lista" @click="limparSelecionados">
                <Icon name="mdi:broom" /> Limpar lista
              </button>
            </div>
          </div>

          <!-- Calendário -->
          <div class="side-card">
            <h3 class="side-titulo">Calendário</h3>
            <CalendarioMensal size="compact" :data-inicial="data" @selecionar="irParaDia" />
          </div>
        </aside>
      </div>
    </div>

    <CantoMidiaModal v-if="midiaCanto" :canto="midiaCanto" @close="fecharMidia" />
  </div>
</template>

<script setup lang="ts">
import { tempoLabel, classeCorDia } from '~/constants/liturgia'
import { parseJsonArray } from '~/utils/json'
import { anoLiturgico, anoParImpar } from '~/utils/liturgia'
import CantoMidiaModal from '~/components/CantoMidiaModal.vue'

definePageMeta({ key: (route) => route.fullPath })

const route = useRoute()
const data = route.params.data as string
const selecionados = ref<number[]>([])
const STORAGE_KEY = 'canto-sacro:cantos-selecionados'
const nomesSelecionados = ref<Record<number, string>>({})

// Rota unificada otimizada para a tela do dia
const { data: dados, pending } = await useFetch<any>(`/api/dia/cantos`, { query: { data } })
const { data: liturgia } = await useFetch<any>(`/api/dia/conteudo`, { query: { data } })
const diaSelecionado = ref('')
const comumSelecionado = ref('')
const mostrarLatim = ref<Record<number, boolean>>({})
// Configuração global: quando desativada, a tela mostra só o link do Pocket Terço.
const exibirLiturgia = computed(() => liturgia.value?.config?.exibirLiturgiaDia !== false)

const COMUM_LABELS: Record<string, string> = {
  'comum-nossa-senhora': 'Comum de Nossa Senhora',
  'comum-martires': 'Comum dos Mártires',
  'comum-pastores': 'Comum dos Pastores',
  'comum-doutores': 'Comum dos Doutores',
  'comum-virgens': 'Comum das Virgens',
  'comum-santos-santas': 'Comum dos Santos e Santas',
  'comum-geral-tempo-comum': 'Comum Geral do Tempo Comum',
}
function rotuloComum(slug: string): string {
  return COMUM_LABELS[slug] || slug
}
const diaAtual = computed<any>(() => {
  const lista = liturgia.value?.dias || []
  const slug = diaSelecionado.value || liturgia.value?.diaPrincipal
  return lista.find((d: any) => d.slug === slug) || lista[0] || null
})
const comunsDisponiveis = computed<string[]>(() => diaAtual.value?.categorias || [])
const diasSeletor = computed<any[]>(() => liturgia.value?.dias || [])
const diaLiturgiaSelecionada = computed<any>(() => {
  const l = liturgia.value
  if (!l) return null
  const slug = diaSelecionado.value || l.principal
  return (l.dias || []).find((d: any) => d.slug === slug) || null
})

async function recarregarLiturgia() {
  const query: any = { data }
  if (diaSelecionado.value) query.dia = diaSelecionado.value
  if (comumSelecionado.value) query.usarComum = comumSelecionado.value
  liturgia.value = await $fetch('/api/dia/conteudo', { query })
  mostrarLatim.value = {}
}
function trocarDia(slug: string) {
  diaSelecionado.value = slug
  comumSelecionado.value = ''
  recarregarLiturgia()
}
function trocarComum(slug: string) {
  comumSelecionado.value = slug
  recarregarLiturgia()
}
function alternarLatim(i: number) {
  mostrarLatim.value = { ...mostrarLatim.value, [i]: !mostrarLatim.value[i] }
}

const ROTULOS_LITURGIA: Record<string, string> = {
  antifona_entrada: 'Antífona de entrada',
  coleta: 'Oração coleta',
  primeira_leitura: '1ª leitura',
  segunda_leitura: '2ª leitura',
  terceira_leitura: '3ª leitura',
  quarta_leitura: '4ª leitura',
  quinta_leitura: '5ª leitura',
  sexta_leitura: '6ª leitura',
  setima_leitura: '7ª leitura',
  epistola: 'Epístola',
  sequencia: 'Sequência',
  aclamacao: 'Aclamação ao Evangelho',
  evangelho: 'Evangelho',
  antifona_ofertorio: 'Antífona de ofertório',
  sobre_oferendas: 'Sobre as oferendas',
  antifona_comunhao: 'Antífona de comunhão',
  apos_comunhao: 'Depois da comunhão',
}
function rotuloLiturgia(item: any): string {
  if (item?.titulo) return item.titulo
  const m = String(item?.slot || '').match(/^(salmo|canto|oracao)_(\d+)$/)
  if (m) {
    if (m[1] === 'salmo') return `Salmo ${m[2]}`
    if (m[1] === 'canto') return `Cântico ${m[2]}`
    return `Oração ${m[2]}`
  }
  if (item?.slot === 'extra_exulte') return 'Exulte'
  if (item?.slot === 'extra_bencao_do_fogo') return 'Bênção do fogo'
  return ROTULOS_LITURGIA[item?.slot] || item?.slot || 'Liturgia'
}

const dataFormatada = computed(() => {
  if (!data) return ''
  return new Date(data + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
})

const linkPocketTerco = computed(() => {
  if (!data) return 'https://pocketterco.com.br'
  const [ano, mes, dia] = data.split('-')
  return `https://pocketterco.com.br/liturgia/${dia}/${mes}/${ano}`
})

function parseArray(json: string): string[] {
  return parseJsonArray<string>(json)
}

// Áudios/vídeos: abrir o mesmo modal reutilizado da tela de impressão.
const midiaCanto = ref<any | null>(null)
function temMidia(canto: any): boolean {
  return (canto?.links || []).some((l: any) => ['Audio', 'Video'].includes(l.tipo))
}
function abrirMidia(canto: any) { midiaCanto.value = canto }
function fecharMidia() { midiaCanto.value = null }

// ── Prioridade litúrgica ──
function diaPrioritario(dias: any[]): any | null {
  if (!dias?.length) return null
  // 1) Se existir um ou mais com prioridade (>0), escolher o de MAIOR valor
  const maxPrioridade = Math.max(...dias.map(d => Number(d.ordemDestaque) || 0))
  if (maxPrioridade > 0) {
    const candidatos = dias.filter(d => (Number(d.ordemDestaque) || 0) === maxPrioridade)
    // Em caso de empate, retorna o primeiro na ordem recebida
    if (candidatos.length) return candidatos[0]
  }
  const feria = dias.find(d => d.diaSemana !== null && d.diaSemana !== undefined)
  if (feria) return feria
  return dias[0]
}

const diaPrincipal = computed(() => diaPrioritario(dados.value?.dias || []))
const tituloPrincipal = computed(() => diaPrincipal.value?.nome || '')
const grauPrincipal = computed(() => diaPrincipal.value?.grau || '')

const subtitulosLiturgicos = computed(() => {
  const dias = dados.value?.dias || []
  if (dias.length <= 1) return []
  const principal = diaPrioritario(dias)
  return dias
    .filter((d: any) => d.id !== principal?.id)
    .sort((a: any, b: any) => (Number(b.ordemDestaque) || 0) - (Number(a.ordemDestaque) || 0))
    .map((d: any) => ({ id: d.id, nome: d.nome, cor: d.cor, grau: d.grau }))
})

const imagemPrincipal = computed(() => {
  const dias = dados.value?.dias || []
  if (!dias.length) return null
  const principal = diaPrioritario(dias)
  if (principal?.imagemUrl) return principal.imagemUrl
  return dias.find((d: any) => d.imagemUrl)?.imagemUrl || null
})

// Cor do dia: a do dia litúrgico selecionado; no primeiro item (Missa do dia), a do principal.
const classeTempo = computed(() => {
  if (diaSelecionado.value) {
    const d = diaLiturgiaSelecionada.value
    return d?.cor ? `cor-${d.cor}` : `tempo-${dados.value?.tempo}`
  }
  const cor = diaPrioritario(dados.value?.dias || [])?.cor
  return cor ? `cor-${cor}` : `tempo-${dados.value?.tempo}`
})

const todosPorMomento = computed(() => {
  const gruposApi = dados.value?.grupos
  if (Array.isArray(gruposApi) && gruposApi.length) return gruposApi
})

const todosCantos = computed(() => {
  const mapa = new Map<number, any>()
  for (const grupo of todosPorMomento.value || []) {
    for (const item of grupo.cantos) {
      if (!mapa.has(item.canto.id)) mapa.set(item.canto.id, item.canto)
    }
  }
  return mapa
})

const cantosSelecionados = computed(() =>
  selecionados.value.map((id) => ({
    id,
    nome: nomesSelecionados.value[id] || todosCantos.value.get(id)?.nome || `Canto #${id}`,
  }))
)

function persistirSelecionados() {
  if (!import.meta.client) return
  try {
    const arr = selecionados.value.map((id) => ({
      id,
      nome: nomesSelecionados.value[id] || todosCantos.value.get(id)?.nome || '',
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr))
  } catch {}
}

function carregarSelecionados() {
  if (!import.meta.client) return
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const arr = JSON.parse(raw)
    if (!Array.isArray(arr)) return
    const nomes: Record<number, string> = {}
    const ids: number[] = []
    for (const item of arr) {
      const id = Number(item?.id)
      if (!id) continue
      ids.push(id)
      nomes[id] = String(item?.nome || '')
    }
    nomesSelecionados.value = nomes
    selecionados.value = ids
  } catch {}
}

function limparSelecionados() {
  selecionados.value = []
  nomesSelecionados.value = {}
  if (import.meta.client) {
    try { localStorage.removeItem(STORAGE_KEY) } catch {}
  }
}

watch(selecionados, (ids) => {
  const next = { ...nomesSelecionados.value }
  for (const id of ids) {
    if (!next[id]) {
      const canto = todosCantos.value.get(id)
      if (canto) next[id] = canto.nome
    }
  }
  for (const key of Object.keys(next)) {
    if (!ids.includes(Number(key))) delete next[key]
  }
  nomesSelecionados.value = next
  persistirSelecionados()
}, { deep: true })

onMounted(carregarSelecionados)

function moverSelecionado(i: number, dir: number) {
  const j = i + dir
  const arr = [...selecionados.value]
  if (j < 0 || j >= arr.length) return
  ;[arr[i], arr[j]] = [arr[j], arr[i]]
  selecionados.value = arr
}

function removerSelecionado(id: number) {
  selecionados.value = selecionados.value.filter((x) => x !== id)
}

function irParaDia(dataStr: string) { navigateTo(`/dia/${dataStr}`) }

function irParaImpressao() {
  const ids = selecionados.value.join(',')
  limparSelecionados()
  navigateTo(`/lista?cantos=${ids}`)
}

useHead({ title: `${dataFormatada.value} — Cantos Litúrgicos` })
</script>

<style scoped>
.dia-page { max-width: 1100px; margin: 0 auto; padding: 1.5rem 1rem; }

.dia-header { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
.data-display { font-size: 0.8rem; color: var(--text-muted); text-transform: capitalize; }

/* ── Layout (conteúdo + coluna lateral) ── */
.dia-layout { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 1.5rem; align-items: start; }
.dia-main { min-width: 0; }
.dia-side {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  position: sticky;
  top: calc(var(--app-topbar-h, 65px) + 0.5rem);
  max-height: calc(100vh - var(--app-topbar-h, 65px) - 1rem);
  overflow-y: auto;
  align-self: start;
}
.side-card { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1rem; }
.side-titulo { font-family: var(--font-display); font-size: 1rem; margin: 0 0 0.5rem; color: var(--text-secondary); }
.side-instrucao { font-size: 0.76rem; color: var(--text-muted); margin: 0 0 0.75rem; line-height: 1.4; }
.liturgia-badges { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 0.75rem; }
.liturgia-seletor { display: flex; flex-direction: column; gap: 0.2rem; margin-bottom: 0.6rem; }
.liturgia-seletor-label { font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
.liturgia-seletor select { width: 100%; padding: 0.35rem 0.45rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-card); color: var(--text); font-size: 0.8rem; }
.liturgia-hint { margin: 0.15rem 0 0; color: var(--text-muted); font-size: 0.72rem; line-height: 1.3; }
.btn-latim { margin-left: auto; font-size: 0.65rem; padding: 0.1rem 0.4rem; border: 1px solid var(--border-color); border-radius: 999px; background: transparent; color: var(--text-muted); cursor: pointer; }
.liturgia-latim { font-style: italic; }
.liturgia-conteudo { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 0.75rem; }
.liturgia-item { border-bottom: 1px solid var(--border-color); padding: 0.25rem 0; }
.liturgia-item summary { cursor: pointer; display: flex; flex-wrap: wrap; gap: 0.35rem; align-items: baseline; }
.liturgia-slot { font-weight: 600; font-size: 0.8rem; }
.liturgia-ref { color: var(--text-muted); font-size: 0.75rem; }
.liturgia-origem { font-size: 0.65rem; text-transform: uppercase; color: var(--text-muted); border: 1px solid var(--border-color); border-radius: 999px; padding: 0 0.35rem; }
.liturgia-refrao { font-weight: 600; font-size: 0.8rem; margin-top: 0.35rem; }
.liturgia-texto { white-space: pre-wrap; font-size: 0.78rem; line-height: 1.45; margin-top: 0.25rem; }
.badge-ano { display: inline-flex; align-items: center; padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.68rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; background: var(--bg-hover); color: var(--text-secondary); }
.selecionados-lista { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 0.75rem; }
.selecionado-item { display: flex; align-items: center; gap: 0.4rem; padding: 0.3rem 0.4rem 0.3rem 0.55rem; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: var(--radius-sm); }
.selecionado-nome { flex: 1; min-width: 0; font-size: 0.8rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.selecionado-btns { display: flex; align-items: center; gap: 0.05rem; flex-shrink: 0; }
.side-btn { background: none; border: none; cursor: pointer; color: var(--text-muted); width: 1.5rem; height: 1.5rem; display: inline-flex; align-items: center; justify-content: center; border-radius: 4px; }
.side-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.side-btn:not(:disabled):hover { background: var(--bg-hover); color: var(--text-primary); }
.side-btn.remover:not(:disabled):hover { background: var(--color-danger-soft); color: var(--color-danger); }
.side-vazio { font-size: 0.76rem; color: var(--text-muted); font-style: italic; padding: 0.25rem 0; }
.side-acoes { display: flex; flex-direction: column; gap: 0.4rem; }
.btn-lista { width: 100%; justify-content: center; }
.btn-lista:disabled { opacity: 0.6; cursor: not-allowed; }

.cantos-header { margin-bottom: 1rem; }

@media (max-width: 900px) {
  .dia-layout { display: block; }
  .dia-side { position: static; max-height: none; overflow: visible; margin-top: 1rem; }
}

/* Cabeçalho único */
.cabecalho-liturgico { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1.25rem; }
.cabecalho-topo { display: flex; gap: 1rem; align-items: flex-start; }
.cab-imagem { width: 140px; height: 140px; object-fit: cover; border-radius: var(--radius-md); flex-shrink: 0; }
.cab-imagem-padrao { display: flex; align-items: center; justify-content: center; background: var(--bg-secondary); color: var(--text-muted); }
.cab-textos { flex: 1; display: flex; flex-direction: column; gap: 0.4rem; align-self: stretch; background: var(--bg-secondary); border-radius: var(--radius-md); padding: 0.75rem; min-height: 80px; }
.cab-titulo { font-family: var(--font-display); font-size: 1.25rem; margin: 0; line-height: 1.3; }
.cab-titulo-grau { color: var(--text-muted); font-family: var(--font-body); font-size: 0.75rem; font-weight: 400; }
.cab-subtitulos { display: flex; flex-direction: column; gap: 0.2rem; margin-top: 0.25rem; }
.cab-subtitulo { display: flex; align-items: center; gap: 0.4rem; font-size: 0.78rem; color: var(--text-muted); font-style: italic; }
.cab-subtitulo-grau { color: var(--text-muted); font-size: 0.72rem; }

@media (max-width: 480px) {
  .cabecalho-topo { flex-direction: column; align-items: center; }
  .cab-textos { width: 100%; min-height: unset; }
}

/* Seções */
.secao-cantos { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1rem 1.25rem 1.25rem; margin-bottom: 1rem; }
.secao-label { font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-primary); }

/* Momentos */
.momento-grupo { margin-bottom: 0.875rem; }
.momento-grupo:last-child { margin-bottom: 0; }
.momento-titulo { font-size: 0.68rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin: 0 0 0.35rem; padding-bottom: 0.25rem; border-bottom: 1px solid var(--border-color); }

/* Itens */
.cantos-lista { display: flex; flex-direction: column; gap: 0.2rem; }
.canto-item { display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: var(--radius-sm); overflow: hidden; background: var(--bg-secondary); transition: all 0.12s; }

.canto-item.selecionado { border-color: var(--color-primary); background: var(--color-primary-soft); }
.canto-item:hover { box-shadow: var(--shadow-sm); }
.canto-checkbox { padding: 0; display: flex; align-items: center; cursor: pointer; }
.canto-actions { display: flex; align-items: center; gap: 0.35rem; padding: 0.45rem 0.6rem 0.45rem 0; flex-shrink: 0; }
.canto-ouvir { white-space: nowrap; }
.canto-link { flex: 1; min-width: 0; display: flex; align-items: center; justify-content: space-between; padding: 0.45rem 0.65rem; text-decoration: none; color: var(--text-primary); gap: 0.5rem; }
.canto-link:hover { text-decoration: none; }
.canto-info { display: flex; flex-direction: column; gap: 0.1rem; }
.canto-nome { font-size: 0.875rem; font-weight: 600; }
.canto-meta { display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center; }
.canto-artistas, .canto-biblica { font-size: 0.68rem; color: var(--text-muted); }
.canto-origem { font-size: 0.62rem; color: var(--color-primary); background: var(--color-primary-soft); padding: 0.1rem 0.4rem; border-radius: 999px; font-weight: 500; white-space: nowrap; }
.canto-seta { font-size: 1rem; color: var(--text-muted); flex-shrink: 0; }
.badge-sugestao { padding: 0.1rem 0.35rem; background: #eff6ff; color: #1d4ed8; border-radius: 999px; font-size: 0.62rem; font-weight: 500; }



.sem-cantos { color: var(--text-muted); font-size: 0.875rem; font-style: italic; padding: 0.5rem 0; }
.loading-state { text-align: center; padding: 3rem; color: var(--text-muted); }
</style>
