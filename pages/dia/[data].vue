<template>
  <div class="dia-page">
    <header>
      <div class="dia-header">
        <div>
          <NuxtLink to="/" class="back-btn">‹</NuxtLink>
          <a :href="linkPocketTerco" target="_blank" rel="noopener" style="margin-left: 0.5rem" class="btn btn-secondary btn-sm">
            📿 Ver liturgia do dia (Pocket Terço)
          </a>
        </div>
        <div class="data-display">{{ dataFormatada }}</div>
      </div>
      <div class="dia-header">
        <span class="select-tip">Para criar sua lista, selecione os cantos desejados</span>
        <button class="btn btn-secondary btn-sm btn-imprimir" :disabled="selecionados.length === 0" @click="irParaImpressao">
          📃 Gerar lista{{ selecionados.length ? ` (${selecionados.length})` : '' }}
        </button>
      </div>
    </header>

    <div v-if="pending" class="loading-state">Carregando cantos...</div>

    <div v-else-if="dados" class="dia-content">

      <!-- ── CABEÇALHO LITÚRGICO ÚNICO ── -->
      <div class="cabecalho-liturgico">
        <div class="cabecalho-topo">
          <img v-if="imagemPrincipal" :src="imagemPrincipal" :alt="tituloPrincipal" class="cab-imagem" />
          <div class="cab-textos">
            <span :class="`tempo-badge tempo-${dados.tempo}`">{{ tempoLabel(dados.tempo) }}</span>
            <h1 class="cab-titulo">{{ tituloPrincipal }}</h1>
            <div v-if="subtitulosLiturgicos.length" class="cab-subtitulos">
              <span v-for="sub in subtitulosLiturgicos" :key="sub" class="cab-subtitulo">{{ sub }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ── CANTOS PRÓPRIOS ── -->
      <div v-if="cantosPropriospPorMomento.length" class="secao-cantos">
        <div class="secao-label">Cantos próprios</div>
        <div v-for="momento in cantosPropriospPorMomento" :key="momento.nome" class="momento-grupo">
          <h4 class="momento-titulo">{{ momento.nome }}</h4>
          <div class="cantos-lista">
            <div
              v-for="item in momento.cantos"
              :key="`prop-${item.canto.id}`"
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
                    <span v-if="item.canto.fonteBiblica" class="canto-biblica">📖 {{ item.canto.fonteBiblica }}</span>
                    <span v-for="tag in item.tags" :key="tag" class="canto-origem">{{ tag }}</span>
                  </div>
                </div>
                <span class="canto-seta">›</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="sem-cantos">Nenhum canto próprio cadastrado para este dia.</div>

      <!-- ── OUTROS CANTOS ── -->
      <div v-if="outrosPorMomento.length" class="secao-cantos secao-outros">
        <div class="secao-label">Outros cantos</div>
        <div v-for="momento in outrosPorMomento" :key="momento.nome" class="accordion">
          <button class="accordion-header" @click="toggleAccordion(momento.nome)">
            <span>{{ momento.nome }}</span>
            <span class="accordion-count">{{ momento.cantos.length }}</span>
            <span class="accordion-icon">{{ accordionAbertos.has(momento.nome) ? '▲' : '▼' }}</span>
          </button>
          <div v-if="accordionAbertos.has(momento.nome)" class="accordion-body">
            <div
              v-for="item in momento.cantos"
              :key="`outro-${item.canto.id}-${item.origem}`"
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
                    <span v-if="item.canto.fonteBiblica" class="canto-biblica">📖 {{ item.canto.fonteBiblica }}</span>
                    <span v-if="item.origem === 'semana'" class="canto-origem">da semana</span>
                    <span v-if="item.canto.sugestao" class="badge-sugestao">Sugestão</span>
                  </div>
                </div>
                <span class="canto-seta">›</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const data = route.params.data as string
const selecionados = ref<number[]>([])
const accordionAbertos = ref(new Set<string>())

const { data: dados, pending } = await useFetch<any>(`/api/calendario`, { query: { data } })

const dataFormatada = computed(() => {
  if (!data) return ''
  return new Date(data + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
})

const linkPocketTerco = computed(() => {
  if (!data) return 'https://pocketterco.com.br'
  const [ano, mes, dia] = data.split('-')
  return `https://pocketterco.com.br/liturgia/${dia}/${mes}/${ano}`
})

const ORDEM_MOMENTOS = ['Refrão orante','Abertura','Aspersão','Perdão','Glória','Salmo','Aclam. ao Evangelho','Sequência','Creio','Oração dos Fiéis','Ofertório','Santo','Doxologia Final (Amém)','Pai-Nosso','Cordeiro','Comunhão','Pós-Comunhão','Final','Adoração','Canto Mariano','Batismo','Crisma','Velas']

function parseArray(json: string): string[] {
  try { return JSON.parse(json) } catch { return [] }
}

function tempoLabel(tempo: string) {
  const labels: Record<string, string> = { advento: 'Advento', natal: 'Natal', quaresma: 'Quaresma', semana_santa: 'Semana Santa', pascal: 'Páscoa', tempo_comum: 'Tempo Comum' }
  return labels[tempo] || tempo
}

// ── Prioridade litúrgica ──
function diaPrioritario(dias: any[]): any | null {
  if (!dias?.length) return null
  const comDestaque = dias.find(d => d.ordemDestaque > 0)
  if (comDestaque) return comDestaque
  const feria = dias.find(d => d.diaSemana !== null && d.diaSemana !== undefined)
  if (feria) return feria
  return dias[0]
}

const tituloPrincipal = computed(() => diaPrioritario(dados.value?.dias || [])?.nome || '')

const subtitulosLiturgicos = computed(() => {
  const dias = dados.value?.dias || []
  if (dias.length <= 1) return []
  const principal = diaPrioritario(dias)
  return dias.filter((d: any) => d.id !== principal?.id).map((d: any) => d.nome)
})

const imagemPrincipal = computed(() => {
  const dias = dados.value?.dias || []
  if (!dias.length) return null
  const principal = diaPrioritario(dias)
  if (principal?.imagemUrl) return principal.imagemUrl
  return dias.find((d: any) => d.imagemUrl)?.imagemUrl || null
})

// ── Cantos próprios unificados com tags de origem ──
const cantosPropriospPorMomento = computed(() => {
  const grupos: Record<string, { nome: string; cantos: { canto: any; tags: string[] }[] }> = {}
  const dias = dados.value?.dias || []
  const multiDia = dias.length > 1

  for (const dia of dias) {
    for (const item of dia.cantos || []) {
      const canto = item.canto
      const momentos: string[] = parseArray(canto.momentos)
      const lista = momentos.length ? momentos : ['_outros']
      for (const m of lista) {
        const nome = m === '_outros' ? 'Outros' : m
        if (!grupos[nome]) grupos[nome] = { nome, cantos: [] }
        const existente = grupos[nome].cantos.find(c => c.canto.id === canto.id)
        if (existente) {
          if (multiDia && !existente.tags.includes(dia.nome)) existente.tags.push(dia.nome)
        } else {
          grupos[nome].cantos.push({ canto, tags: multiDia ? [dia.nome] : [] })
        }
      }
    }
  }

  return Object.values(grupos).sort((a, b) => {
    const ia = ORDEM_MOMENTOS.indexOf(a.nome), ib = ORDEM_MOMENTOS.indexOf(b.nome)
    if (ia === -1 && ib === -1) return a.nome.localeCompare(b.nome)
    if (ia === -1) return 1; if (ib === -1) return -1
    return ia - ib
  })
})

// ── Outros cantos ──
const outrosPorMomento = computed(() => {
  const grupos: Record<string, { nome: string; cantos: { canto: any; origem: string }[] }> = {}
  const adicionar = (canto: any, origem: string) => {
    const momentos: string[] = parseArray(canto.momentos)
    const lista = momentos.length ? momentos : ['_outros']
    for (const m of lista) {
      const nome = m === '_outros' ? 'Outros' : m
      if (!grupos[nome]) grupos[nome] = { nome, cantos: [] }
      if (!grupos[nome].cantos.some(c => c.canto.id === canto.id)) grupos[nome].cantos.push({ canto, origem })
    }
  }
  for (const dia of dados.value?.dias || []) for (const item of dia.cantosSemana || []) adicionar(item.canto, 'semana')
  for (const canto of dados.value?.cantosGenericos || []) adicionar(canto, 'generico')
  return Object.values(grupos).sort((a, b) => {
    const ia = ORDEM_MOMENTOS.indexOf(a.nome), ib = ORDEM_MOMENTOS.indexOf(b.nome)
    if (ia === -1 && ib === -1) return a.nome.localeCompare(b.nome)
    if (ia === -1) return 1; if (ib === -1) return -1
    return ia - ib
  })
})

function toggleAccordion(nome: string) {
  if (accordionAbertos.value.has(nome)) accordionAbertos.value.delete(nome)
  else accordionAbertos.value.add(nome)
  accordionAbertos.value = new Set(accordionAbertos.value)
}

function irParaImpressao() { navigateTo(`/imprimir?cantos=${selecionados.value.join(',')}`) }

useHead({ title: `${dataFormatada.value} — Cantos Litúrgicos` })
</script>

<style scoped>
.dia-page { max-width: 680px; margin: 0 auto; padding: 1.5rem 1rem; }

.dia-header { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
.back-btn { font-size: 0.875rem; color: var(--text-muted); padding: 0.4rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); white-space: nowrap; }
.back-btn:hover { background: var(--bg-hover); }
.data-display { font-size: 0.8rem; color: var(--text-muted); text-transform: capitalize; }
.select-tip { font-size: 0.9rem; color: var(--text-muted); }
.btn-imprimir:disabled { opacity: 0.6; cursor: not-allowed; }

/* Cabeçalho único */
.cabecalho-liturgico { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1.25rem; }
.cabecalho-topo { display: flex; gap: 1rem; align-items: flex-start; }
.cab-imagem { width: 140px; height: 140px; object-fit: cover; border-radius: var(--radius-md); flex-shrink: 0; }
.cab-textos { flex: 1; display: flex; flex-direction: column; gap: 0.4rem; align-self: stretch; background: var(--bg-secondary); border-radius: var(--radius-md); padding: 0.75rem; min-height: 80px; }
.cab-titulo { font-family: var(--font-display); font-size: 1.25rem; margin: 0; line-height: 1.3; }
.cab-subtitulos { display: flex; flex-direction: column; gap: 0.2rem; margin-top: 0.25rem; }
.cab-subtitulo { font-size: 0.78rem; color: var(--text-muted); font-style: italic; }

@media (max-width: 480px) {
  .cabecalho-topo { flex-direction: column; align-items: center; }
  .cab-textos { width: 100%; min-height: unset; }
}

/* Seções */
.secao-cantos { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1rem 1.25rem 1.25rem; margin-bottom: 1rem; }
.secao-outros { background: var(--bg-secondary); }
.secao-label { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-primary); margin-bottom: 0.875rem; }
.secao-outros .secao-label { color: var(--text-muted); }

/* Momentos */
.momento-grupo { margin-bottom: 0.875rem; }
.momento-grupo:last-child { margin-bottom: 0; }
.momento-titulo { font-size: 0.68rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin: 0 0 0.35rem; padding-bottom: 0.25rem; border-bottom: 1px solid var(--border-color); }

/* Itens */
.cantos-lista { display: flex; flex-direction: column; gap: 0.2rem; }
.canto-item { display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: var(--radius-sm); overflow: hidden; background: var(--bg-secondary); transition: all 0.12s; }
.secao-outros .canto-item { background: var(--bg-primary); }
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

/* Accordion */
.accordion { border: 1px solid var(--border-color); border-radius: var(--radius-sm); margin-bottom: 0.35rem; overflow: hidden; background: var(--bg-primary); }
.accordion-header { width: 100%; display: flex; align-items: center; gap: 0.5rem; padding: 0.55rem 0.875rem; background: none; border: none; cursor: pointer; font-size: 0.78rem; font-weight: 600; color: var(--text-secondary); text-align: left; }
.accordion-header:hover { background: var(--bg-hover); }
.accordion-count { font-size: 0.68rem; background: var(--bg-hover); padding: 0.1rem 0.4rem; border-radius: 999px; color: var(--text-muted); }
.accordion-icon { margin-left: auto; font-size: 0.6rem; color: var(--text-muted); }
.accordion-body { padding: 0.35rem 0.5rem 0.45rem; display: flex; flex-direction: column; gap: 0.2rem; border-top: 1px solid var(--border-color); }

.sem-cantos { color: var(--text-muted); font-size: 0.875rem; font-style: italic; padding: 0.5rem 0; }
.loading-state { text-align: center; padding: 3rem; color: var(--text-muted); }
</style>
