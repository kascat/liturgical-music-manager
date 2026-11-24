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

          <!-- ── ABAS: CANTOS | LITURGIA ── -->
          <div class="dia-tabs">
            <button
              type="button"
              class="dia-tab"
              :class="{ ativa: abaAtiva === 'cantos' }"
              @click="abaAtiva = 'cantos'"
            >
              <Icon name="mdi:music-note-outline" /> Cantos
            </button>
            <button
              v-if="liturgiaMesclada.length"
              type="button"
              class="dia-tab"
              :class="{ ativa: abaAtiva === 'liturgia' }"
              @click="abaAtiva = 'liturgia'"
            >
              <Icon name="mdi:book-open-variant" /> Liturgia
            </button>
          </div>

          <!-- ── CANTOS ── -->
          <div v-show="abaAtiva === 'cantos'" class="secao-cantos">
            <div class="cantos-header separador">
              <div class="secao-label">Cantos</div>
            </div>

            <template v-if="todosPorMomento.length">
              <div v-for="momento in todosPorMomento" :key="momento.nome" class="momento-grupo">
                <h4 class="momento-titulo">{{ momento.nome }}</h4>
                <div class="cantos-lista">
                  <div
                    v-for="item in momento.cantos"
                    :key="`${item.prioridade}-${item.canto.id}`"
                    class="canto-item"
                    :class="{ selecionado: selecionados.includes(item.canto.id) }"
                  >
                    <label class="canto-checkbox">
                      <input type="checkbox" :value="item.canto.id" v-model="selecionados" />
                    </label>
                    <NuxtLink :to="`/canto/${item.canto.id}`" class="canto-link">
                      <div class="canto-info">
                        <span class="canto-nome">{{ item.canto.nome }}</span>
                        <div class="canto-meta">
                          <span v-if="parseArray(item.canto.artistas).length" class="canto-artistas">{{ parseArray(item.canto.artistas).join(', ') }}</span>
                          <span v-if="item.canto.fonteBiblica" class="canto-biblica"><Icon name="mdi:book-open-variant" /> {{ item.canto.fonteBiblica }}</span>
                          <span v-for="tag in item.tags" :key="tag" class="canto-origem">{{ tag }}</span>
                          <span v-if="item.canto.sugestao" class="badge-sugestao">Sugestão</span>
                        </div>
                      </div>
                      <span class="canto-seta"><Icon name="mdi:chevron-right" /></span>
                    </NuxtLink>
                  </div>
                </div>
              </div>
            </template>
            <div v-else class="sem-cantos">Nenhum canto cadastrado para este dia.</div>
          </div>

          <!-- ── LITURGIA (conteúdo completo) ── -->
          <div v-show="abaAtiva === 'liturgia'" class="secao-cantos">
            <div class="cantos-header separador">
              <div class="secao-label">Liturgia</div>
            </div>

            <!-- Seletor de celebração (dias litúrgicos que caem na data) -->
            <div v-if="liturgiaDias.length > 1" class="liturgia-chips">
              <button
                v-for="d in liturgiaDias"
                :key="d.slug"
                type="button"
                class="cel-chip"
                :class="{ ativa: diaAtivoSlug === d.slug }"
                @click="selecionarDia(d.slug)"
              >
                <span class="ponto-dia" :class="classeCorDia(d.cor, dados?.tempo)"></span>
                <span>{{ d.nome }}<span v-if="d.grau" class="cel-grau"> — {{ d.grau }}</span></span>
              </button>
            </div>

            <!-- Seletor de Comum (quando o dia tem mais de uma categoria) -->
            <div v-if="comunsDoDia.length > 1" class="liturgia-chips">
              <span class="chips-label"><Icon name="mdi:library-shelves" /> Comum:</span>
              <button
                v-for="c in comunsDoDia"
                :key="c"
                type="button"
                class="cel-chip chip-comum"
                :class="{ ativa: usarComum === c }"
                @click="usarComum = (usarComum === c ? '' : c)"
              >{{ comumLabel(c) }}</button>
            </div>

            <!-- Filtro de fonte/variante (Missal/Gradual/…) -->
            <div v-if="variantesDisponiveis.length > 1" class="liturgia-chips">
              <span class="chips-label"><Icon name="mdi:book-music-outline" /> Fonte:</span>
              <button type="button" class="cel-chip" :class="{ ativa: varianteFiltro === '' }" @click="varianteFiltro = ''">Todas</button>
              <button
                v-for="v in variantesDisponiveis"
                :key="v"
                type="button"
                class="cel-chip"
                :class="{ ativa: varianteFiltro === v }"
                @click="varianteFiltro = v"
              >{{ varianteLabel(v) }}</button>
            </div>

            <div v-if="liturgiaExibida.length" class="liturgia-full-lista">
              <div v-for="item in liturgiaExibida" :key="`${item.slot}-${item.variante}-${item.ordem}-${item.id}`" class="liturgia-full-item">
                <div class="liturgia-item-cab">
                  <span class="liturgia-item-rotulo">{{ rotuloConteudo(item) }}</span>
                  <span v-if="item.referencia" class="liturgia-item-ref">{{ item.referencia }}</span>
                </div>
                <div v-if="origemInfo(item)" class="liturgia-item-tags">
                  <span class="liturgia-tag" :class="`tag-${item.origem || 'proprio'}`">
                    <Icon :name="origemInfo(item)!.icone" />
                    {{ origemInfo(item)!.label }}<template v-if="origemInfo(item)!.detalhe"> · {{ origemInfo(item)!.detalhe }}</template>
                  </span>
                </div>
                <div v-if="item.titulo" class="liturgia-item-titulo">{{ item.titulo }}</div>
                <p v-if="item.refrao" class="liturgia-refrao">R. {{ item.refrao }}</p>
                <p v-if="item.texto" class="liturgia-texto">{{ item.texto }}</p>
              </div>
            </div>
            <div v-else class="sem-cantos">Sem liturgia cadastrada para este dia.</div>

            <!-- Opções alternativas (ad libitum + outros Comuns) -->
            <div v-if="liturgiaAlternativas.length" class="liturgia-alternativas">
              <button type="button" class="btn btn-ghost btn-sm" @click="mostrarAlternativas = !mostrarAlternativas">
                <Icon :name="mostrarAlternativas ? 'mdi:chevron-up' : 'mdi:chevron-down'" />
                Opções alternativas ({{ liturgiaAlternativas.length }})
              </button>
              <div v-show="mostrarAlternativas" class="alt-lista">
                <div v-for="(alt, i) in liturgiaAlternativas" :key="i" class="alt-item">
                  <div class="liturgia-item-cab">
                    <span class="liturgia-item-rotulo">{{ alt.titulo || rotuloConteudo(alt) }}</span>
                    <span v-if="alt.referencia" class="liturgia-item-ref">{{ alt.referencia }}</span>
                  </div>
                  <div class="liturgia-item-tags">
                    <span class="liturgia-tag" :class="`tag-${alt.origem}`">
                      {{ alt.origem === 'ad_libitum' ? 'Ad libitum' : 'Comum' }}<template v-if="alt.fonte_reaproveitada_slug"> · {{ alt.fonte_reaproveitada_slug }}</template>
                    </span>
                  </div>
                  <p v-if="alt.texto" class="liturgia-texto">{{ alt.texto }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ── COLUNA LATERAL ── -->
        <aside class="dia-side">
          <!-- Liturgia do dia -->
          <div class="side-card">
            <h3 class="side-titulo">Liturgia do dia</h3>
            <div class="liturgia-badges">
              <span class="tempo-badge" :class="classeTempo">{{ tempoLabel(dados.tempo) }}</span>
              <span class="badge-ano">Ano {{ anoLiturgico(data) }}</span>
              <span class="badge-ano">Ano {{ anoParImpar(data) }}</span>
            </div>

            <div v-if="liturgiaResumo.length" class="liturgia-lista">
              <div v-for="item in liturgiaResumo" :key="item.id" class="liturgia-item">
                <div class="liturgia-item-cab">
                  <span class="liturgia-item-rotulo">{{ rotuloConteudo(item) }}</span>
                  <span v-if="item.referencia" class="liturgia-item-ref">{{ item.referencia }}</span>
                </div>
                <template v-if="item.tipo === 'salmo' || item.tipo === 'canto'">
                  <p v-if="item.refrao" class="liturgia-refrao">R. {{ item.refrao }}</p>
                </template>
                <p v-else-if="textoResumo(item)" class="liturgia-texto">{{ textoResumo(item) }}</p>
              </div>
            </div>
            <p v-else class="side-vazio">Sem liturgia cadastrada para este dia.</p>

            <a :href="linkPocketTerco" target="_blank" rel="noopener" class="btn btn-ghost btn-ghost-primary btn-sm btn-lista">
              <Icon name="mdi:book-open-variant" /> Ver no Pocket Terço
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
  </div>
</template>

<script setup lang="ts">
import { tempoLabel, classeCorDia } from '~/constants/liturgia'
import { parseJsonArray } from '~/utils/json'
import { anoLiturgico, anoParImpar } from '~/utils/liturgia'

definePageMeta({ key: (route) => route.fullPath })

const route = useRoute()
const data = route.params.data as string
const selecionados = ref<number[]>([])
const abaAtiva = ref<'cantos' | 'liturgia'>('cantos')
const STORAGE_KEY = 'canto-sacro:cantos-selecionados'
const nomesSelecionados = ref<Record<number, string>>({})

// Rota unificada otimizada para a tela do dia
const { data: dados, pending } = await useFetch<any>(`/api/dia/cantos`, { query: { data } })

// Conteúdo litúrgico do dia. `dia` e `usarComum` permitem trocar a celebração exibida
// (memórias/Comuns que caem na mesma data) — ver módulo de liturgia (Fase 3).
const diaSelecionado = ref('')
const usarComum = ref('')
const varianteFiltro = ref('')
const mostrarAlternativas = ref(false)
const { data: liturgia } = await useFetch<any>('/api/dia/conteudo', {
  query: { data, dia: diaSelecionado, usarComum },
})
const liturgiaMesclada = computed<any[]>(() => liturgia.value?.mesclado || [])
const liturgiaDias = computed<any[]>(() => liturgia.value?.dias || [])
const liturgiaAlternativas = computed<any[]>(() => liturgia.value?.alternativas || [])

const principalSlug = computed(() => {
  const ds = liturgiaDias.value
  if (!ds.length) return ''
  return ds.reduce((a, b) => (Number(b.ordemDestaque) || 0) > (Number(a.ordemDestaque) || 0) ? b : a, ds[0]).slug
})
const diaAtivoSlug = computed(() => diaSelecionado.value || principalSlug.value)
const comunsDoDia = computed<string[]>(() => {
  const d = liturgiaDias.value.find((x) => x.slug === diaAtivoSlug.value)
  return Array.isArray(d?.categorias) ? d.categorias : []
})
const variantesDisponiveis = computed<string[]>(() => {
  const s = new Set<string>()
  for (const it of liturgiaMesclada.value) {
    if (String(it.tipo || '').startsWith('antifona')) s.add(it.variante || '')
  }
  return [...s].sort()
})
const liturgiaExibida = computed(() => {
  if (!varianteFiltro.value) return liturgiaMesclada.value
  return liturgiaMesclada.value.filter((it: any) =>
    !String(it.tipo || '').startsWith('antifona') || (it.variante || '') === varianteFiltro.value
  )
})

function selecionarDia(slug: string) {
  diaSelecionado.value = slug === principalSlug.value ? '' : slug
  usarComum.value = ''
  varianteFiltro.value = ''
}
function varianteLabel(v: string): string {
  return ({ missal: 'Missal', gradual: 'Gradual', gradual_simplex: 'Gradual Simples', '': 'Sem fonte' } as Record<string, string>)[v] || v
}
function comumLabel(slug: string): string {
  return slug.replace(/^comum-/, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
function origemInfo(item: any): { label: string; detalhe: string; icone: string } | null {
  if (item.origem === 'comum') return { label: 'Comum', detalhe: item.fonte_reaproveitada_slug || '', icone: 'mdi:library-shelves' }
  if (item.origem === 'domingo') return { label: 'Do Domingo', detalhe: item.fonte_reaproveitada_slug || '', icone: 'mdi:arrow-up-bold-hexagon-outline' }
  if (item.origem === 'ad_libitum' || item.uso === 'ad_libitum') return { label: 'Ad libitum', detalhe: '', icone: 'mdi:star-outline' }
  return null
}

const ROTULOS_CONTEUDO: Record<string, string> = {
  salmo: 'Salmo Responsorial',
  evangelho: 'Evangelho',
  aclamacao: 'Aclamação ao Evangelho',
  sequencia: 'Sequência',
  antifona_entrada: 'Antífona de entrada',
  antifona_ofertorio: 'Antífona do ofertório',
  antifona_comunhao: 'Antífona da comunhão',
  coleta: 'Oração coleta',
  sobre_oferendas: 'Sobre as oferendas',
  apos_comunhao: 'Depois da comunhão',
  canto: 'Cântico',
  oracao: 'Oração',
  extra: 'Extra',
}
// Número da leitura vem do `slot` (não da `ordem`, que agora é o índice da opção).
const LEITURA_LABEL: Record<string, string> = {
  primeira_leitura: '1ª Leitura', segunda_leitura: '2ª Leitura', terceira_leitura: '3ª Leitura',
  quarta_leitura: '4ª Leitura', quinta_leitura: '5ª Leitura', sexta_leitura: '6ª Leitura',
  setima_leitura: '7ª Leitura', epistola: 'Epístola',
}

function rotuloConteudo(item: any): string {
  // Itens `extra` usam o próprio título (ex.: "Adoração da Cruz", "Proclamação da Páscoa").
  if (item.tipo === 'extra' && item.titulo) return item.titulo
  let rotulo = item.tipo === 'leitura'
    ? (LEITURA_LABEL[item.slot] || (item.ordem >= 2 ? `${item.ordem}ª Leitura` : '1ª Leitura'))
    : (ROTULOS_CONTEUDO[item.tipo] || item.tipo)
  if (item.variante) rotulo += ` (${item.variante})`
  return rotulo
}

// Resumo lateral (roteiro da Missa): texto COMPLETO só para antífonas e aclamação.
const TIPOS_TEXTO_RESUMO = new Set([
  'antifona_entrada', 'antifona_ofertorio', 'antifona_comunhao', 'aclamacao',
])
// Só a referência: leituras e evangelho.
const TIPOS_SO_REFERENCIA = new Set(['leitura', 'evangelho'])
// Só o título (roteiro): sequência e extras (Bênção do Fogo, Exulte, Adoração da Cruz…).
const TIPOS_SO_TITULO = new Set(['sequencia', 'extra'])

// Resumo lateral: antífonas/aclamação (texto), salmo (refrão), leituras/evangelho
// (referência) e sequência/extras (título). Orações não entram aqui.
const liturgiaResumo = computed(() =>
  liturgiaMesclada.value.filter(
    (item: any) =>
      item.tipo === 'salmo' || item.tipo === 'canto' || TIPOS_TEXTO_RESUMO.has(item.tipo) ||
      TIPOS_SO_REFERENCIA.has(item.tipo) || TIPOS_SO_TITULO.has(item.tipo)
  )
)

function textoResumo(item: any): string {
  return TIPOS_TEXTO_RESUMO.has(item.tipo) ? (item.texto || '') : ''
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

// Cor do dia: cor litúrgica cadastrada (dia principal) ou cor do tempo.
const classeTempo = computed(() => {
  const cor = diaPrioritario(dados.value?.dias || [])?.cor
  return cor ? `cor-${cor}` : `tempo-${dados.value?.tempo}`
})

const todosPorMomento = computed(() => {
  const gruposApi = dados.value?.grupos
  if (Array.isArray(gruposApi) && gruposApi.length) return gruposApi
})

// Sem cantos, abre direto a aba de Liturgia.
watch(
  () => [todosPorMomento.value?.length || 0, liturgiaMesclada.value.length],
  () => {
    if (!todosPorMomento.value?.length && liturgiaMesclada.value.length) abaAtiva.value = 'liturgia'
  },
  { immediate: true }
)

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

/* Abas Cantos | Liturgia */
.dia-tabs { display: flex; gap: 0.35rem; margin-bottom: 0.75rem; }
.dia-tab { display: inline-flex; align-items: center; gap: 0.35rem; border: 1px solid var(--border-color); background: var(--bg-secondary); color: var(--text-secondary); border-radius: 999px; padding: 0.35rem 0.9rem; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: all 0.12s; }
.dia-tab:hover { border-color: var(--color-primary); color: var(--color-primary); }
.dia-tab.ativa { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }

/* Liturgia completa (aba) */
.liturgia-full-lista { display: flex; flex-direction: column; gap: 0.75rem; }
.liturgia-full-item { border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.65rem 0.8rem; background: var(--bg-secondary); }

/* Chips de seleção (celebração / Comum / fonte) */
.liturgia-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; margin-bottom: 0.75rem; }
.chips-label { display: inline-flex; align-items: center; gap: 0.25rem; font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); }
.cel-chip { display: inline-flex; align-items: center; gap: 0.35rem; border: 1px solid var(--border-color); background: var(--bg-secondary); color: var(--text-secondary); border-radius: 999px; padding: 0.25rem 0.7rem; font-size: 0.76rem; font-weight: 500; cursor: pointer; transition: all 0.12s; text-align: left; }
.cel-chip:hover { border-color: var(--color-primary); color: var(--color-primary); }
.cel-chip.ativa { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
.cel-grau { color: inherit; opacity: 0.75; font-size: 0.7rem; }

/* Badge de proveniência */
.liturgia-item-tags { display: flex; flex-wrap: wrap; gap: 0.3rem; margin: 0.15rem 0 0.35rem; }
.liturgia-tag { display: inline-flex; align-items: center; gap: 0.25rem; font-size: 0.68rem; font-weight: 600; padding: 0.1rem 0.5rem; border-radius: 999px; background: var(--bg-hover); color: var(--text-secondary); }
.liturgia-tag.tag-comum { background: var(--color-info-soft, var(--bg-hover)); color: var(--color-info, var(--text-secondary)); }
.liturgia-tag.tag-domingo { background: var(--color-warning-soft, var(--bg-hover)); color: var(--color-warning, var(--text-secondary)); }
.liturgia-tag.tag-ad_libitum { background: var(--color-primary-soft); color: var(--color-primary-dark, var(--color-primary)); }

/* Alternativas */
.liturgia-alternativas { margin-top: 1rem; border-top: 1px solid var(--border-color); padding-top: 0.75rem; }
.alt-lista { display: flex; flex-direction: column; gap: 0.6rem; margin-top: 0.6rem; }
.alt-item { border: 1px dashed var(--border-color); border-radius: var(--radius-sm); padding: 0.55rem 0.7rem; background: var(--bg-secondary); }

/* Momentos */
.momento-grupo { margin-bottom: 0.875rem; }
.momento-grupo:last-child { margin-bottom: 0; }
.momento-titulo { font-size: 0.68rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin: 0 0 0.35rem; padding-bottom: 0.25rem; border-bottom: 1px solid var(--border-color); }

/* Itens */
.cantos-lista { display: flex; flex-direction: column; gap: 0.2rem; }
.canto-item { display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: var(--radius-sm); overflow: hidden; background: var(--bg-secondary); transition: all 0.12s; }

.canto-item.selecionado { border-color: var(--color-primary); background: var(--color-primary-soft); }
.canto-item:hover { box-shadow: var(--shadow-sm); }
.canto-checkbox { padding: 0.45rem 0.4rem 0.45rem 0.75rem; display: flex; align-items: center; cursor: pointer; }
.canto-link { flex: 1; display: flex; align-items: center; justify-content: space-between; padding: 0.45rem 0.75rem; text-decoration: none; color: var(--text-primary); gap: 0.5rem; }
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

/* Liturgia do dia */
.liturgia-lista { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.75rem; }
.liturgia-item { border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.45rem 0.55rem; background: var(--bg-secondary); }
.liturgia-item-cab { display: flex; align-items: baseline; justify-content: space-between; gap: 0.4rem; flex-wrap: wrap; }
.liturgia-item-rotulo { font-size: 0.72rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.04em; }
.liturgia-item-ref { font-size: 0.7rem; color: var(--color-primary); font-weight: 600; }
.liturgia-item-titulo { font-size: 0.72rem; color: var(--text-muted); font-style: italic; margin-top: 0.15rem; }
.liturgia-refrao { font-size: 0.78rem; font-weight: 600; margin: 0.35rem 0 0.2rem; }
.liturgia-texto { font-size: 0.78rem; line-height: 1.45; margin: 0.2rem 0 0; white-space: pre-line; color: var(--text-secondary); }
</style>
