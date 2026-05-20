<template>
  <div class="dia-page">
    <header>
      <div class="dia-header">
        <NuxtLink to="/" class="back-btn">‹ Voltar</NuxtLink>
        <div class="data-display">📅 {{ dataFormatada }}</div>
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
            <a :href="linkPocketTerco" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">
              📿 Ver liturgia do dia (Pocket Terço) 📕
            </a>
          </div>
        </div>
      </div>

      <!-- ── CANTOS ── -->
      <div v-if="todosPorMomento.length" class="secao-cantos">
        <div class="cantos-header separador">
          <div class="secao-label">Cantos</div>
          <div style="text-align: end">
            <button class="btn btn-secondary btn-sm btn-lista" :disabled="selecionados.length === 0" @click="irParaImpressao">
              📃 Gerar lista{{ selecionados.length ? ` (${selecionados.length})` : '' }}
            </button>
            <div class="select-label">Para criar sua lista, selecione os cantos desejados e clique em "Gerar lista"</div>
          </div>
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
                    <span v-if="item.canto.sugestao" class="badge-sugestao">Sugestão</span>
                  </div>
                </div>
                <span class="canto-seta">›</span>
              </NuxtLink>
            </div>
          </div>
        </div>

        <div class="separador"></div>

        <div class="cantos-footer" style="margin-top: 1rem;">
          <div class="select-label">Cantos selecionados: {{ selecionados.length || '0' }}</div>
          <button class="btn btn-secondary btn-sm btn-lista" :disabled="selecionados.length === 0" @click="irParaImpressao">
            📃 Gerar lista{{ selecionados.length ? ` (${selecionados.length})` : '' }}
          </button>
        </div>
      </div>

      <div v-else class="sem-cantos">Nenhum canto cadastrado para este dia.</div>

    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const data = route.params.data as string
const selecionados = ref<number[]>([])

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

// ── Todos os cantos merged por momento, com prioridade: dia > semana > genérico ──
// Cada item: { canto, prioridade: 0|1|2, tags: string[] }
const todosPorMomento = computed(() => {
  // prioridade: 0 = do dia, 1 = da semana, 2 = genérico
  const grupos: Record<string, { nome: string; cantos: { canto: any; prioridade: number; tags: string[] }[] }> = {}
  const dias = dados.value?.dias || []
  const multiDia = dias.length > 1

  const adicionar = (canto: any, prioridade: number, tag?: string) => {
    const momentos: string[] = parseArray(canto.momentos)
    const lista = momentos.length ? momentos : ['_outros']
    for (const m of lista) {
      const nome = m === '_outros' ? 'Outros' : m
      if (!grupos[nome]) grupos[nome] = { nome, cantos: [] }
      const existente = grupos[nome].cantos.find(c => c.canto.id === canto.id)
      if (existente) {
        // Manter maior prioridade (menor número)
        if (prioridade < existente.prioridade) existente.prioridade = prioridade
        if (tag && !existente.tags.includes(tag)) existente.tags.push(tag)
      } else {
        grupos[nome].cantos.push({ canto, prioridade, tags: tag ? [tag] : [] })
      }
    }
  }

  // 1. Cantos do(s) dia(s)
  for (const dia of dias) {
    const tag = multiDia ? dia.nome : undefined
    for (const item of dia.cantos || []) adicionar(item.canto, 0, tag)
  }

  // 2. Cantos da semana
  for (const dia of dias) {
    for (const item of dia.cantosSemana || []) adicionar(item.canto, 1, 'da semana')
  }

  // 3. Genéricos do tempo
  for (const canto of dados.value?.cantosGenericos || []) adicionar(canto, 2)

  // Ordenar internamente por prioridade dentro de cada momento
  const result = Object.values(grupos).map(g => ({
    ...g,
    cantos: [...g.cantos].sort((a, b) => a.prioridade - b.prioridade),
  }))

  return result.sort((a, b) => {
    const ia = ORDEM_MOMENTOS.indexOf(a.nome), ib = ORDEM_MOMENTOS.indexOf(b.nome)
    if (ia === -1 && ib === -1) return a.nome.localeCompare(b.nome)
    if (ia === -1) return 1; if (ib === -1) return -1
    return ia - ib
  })
})

function irParaImpressao() { navigateTo(`/imprimir?cantos=${selecionados.value.join(',')}`) }

useHead({ title: `${dataFormatada.value} — Cantos Litúrgicos` })
</script>

<style scoped>
.dia-page { max-width: 680px; margin: 0 auto; padding: 1.5rem 1rem; }

.dia-header { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
.back-btn { font-size: 0.875rem; color: var(--text-muted); padding: 0.4rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); white-space: nowrap; }
.back-btn:hover { background: var(--bg-hover); }
.data-display { font-size: 0.8rem; color: var(--text-muted); text-transform: capitalize; }
.cantos-header, .cantos-footer { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1rem; }
.select-label { font-size: 0.78rem; color: var(--text-muted); text-align: end; }
.btn-lista:disabled { opacity: 0.6; cursor: not-allowed; }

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
</style>
