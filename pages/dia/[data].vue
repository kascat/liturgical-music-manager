<template>
  <div class="dia-page">
    <header>
      <div class="dia-header">

      </div>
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
      <section v-for="dia in dados.dias" :key="dia.id" class="dia-section">
        <!-- Imagem + título lado a lado -->
        <div class="dia-topo">
          <img v-if="dia.imagemUrl" :src="dia.imagemUrl" :alt="dia.nome" class="dia-imagem" />
          <div class="dia-titulo-wrap">
            <div :class="`tempo-badge tempo-${dados.tempo}`">{{ tempoLabel(dados.tempo) }}</div>
            <h2 class="dia-titulo">{{ dia.nome }}</h2>
          </div>
        </div>

        <!-- Cantos próprios (dia + semana mesclados por momento) -->
        <div v-if="todosCantosPropriosPorMomento(dia).length" class="cantos-proprios">
          <h3 class="cantos-secao-titulo">Cantos próprios</h3>
          <div v-for="momento in todosCantosPropriosPorMomento(dia)" :key="momento.nome" class="momento-grupo">
            <h4 class="momento-titulo">{{ momento.nome }}</h4>
            <div class="cantos-lista">
              <div
                v-for="item in momento.cantos"
                :key="`${item.origem}-${item.canto.id}`"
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
                    </div>
                  </div>
                  <span class="canto-seta">›</span>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="sem-cantos">Nenhum canto cadastrado para este dia.</div>
      </section>

      <!-- Outros cantos (genéricos do tempo) em accordion por momento -->
      <section v-if="outrosPorMomento.length > 0" class="dia-section outros-cantos">
        <h2 class="dia-titulo">Outros cantos</h2>
        <div v-for="momento in outrosPorMomento" :key="momento.nome" class="accordion">
          <button class="accordion-header" @click="toggleAccordion(momento.nome)">
            <span>{{ momento.nome }}</span>
            <span class="accordion-count">{{ momento.cantos.length }}</span>
            <span class="accordion-icon">{{ accordionAbertos.has(momento.nome) ? '▲' : '▼' }}</span>
          </button>
          <div v-if="accordionAbertos.has(momento.nome)" class="accordion-body">
            <div
              v-for="item in momento.cantos"
              :key="`${item.origem}-${item.canto.id}`"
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
                    <span v-if="item.canto.sugestao" class="badge-sugestao">Sugestão (Sem cifra)</span>
                  </div>
                </div>
                <span class="canto-seta">›</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>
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

// Mescla cantos do dia e da semana agrupados por momento
function todosCantosPropriosPorMomento(dia: any) {
  const grupos: Record<string, { nome: string; cantos: { canto: any; origem: string }[] }> = {}

  const adicionar = (canto: any, origem: string) => {
    const momentos: string[] = parseArray(canto.momentos)
    const lista = momentos.length ? momentos : ['_outros']
    for (const m of lista) {
      const nome = m === '_outros' ? 'Outros' : m
      if (!grupos[nome]) grupos[nome] = { nome, cantos: [] }
      // Evitar duplicatas
      if (!grupos[nome].cantos.some(c => c.canto.id === canto.id)) {
        grupos[nome].cantos.push({ canto, origem })
      }
    }
  }

  for (const item of dia.cantos || []) adicionar(item.canto, 'dia')

  return Object.values(grupos).sort((a, b) => {
    const ia = ORDEM_MOMENTOS.indexOf(a.nome), ib = ORDEM_MOMENTOS.indexOf(b.nome)
    if (ia === -1 && ib === -1) return a.nome.localeCompare(b.nome)
    if (ia === -1) return 1; if (ib === -1) return -1
    return ia - ib
  })
}

// Outros cantos — merge semana (primeiro) + genéricos por momento
const outrosPorMomento = computed(() => {
  const grupos: Record<string, { nome: string; cantos: { canto: any; origem: string }[] }> = {}

  const adicionar = (canto: any, origem: string) => {
    const momentos: string[] = parseArray(canto.momentos)
    const lista = momentos.length ? momentos : ['_outros']
    for (const m of lista) {
      const nome = m === '_outros' ? 'Outros' : m
      if (!grupos[nome]) grupos[nome] = { nome, cantos: [] }
      if (!grupos[nome].cantos.some(c => c.canto.id === canto.id)) {
        grupos[nome].cantos.push({ canto, origem })
      }
    }
  }

  // Cantos da semana de cada dia (primeiro)
  for (const dia of dados.value?.dias || []) {
    for (const item of dia.cantosSemana || []) adicionar(item.canto, 'semana')
  }

  // Cantos genéricos do tempo (depois)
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

.dia-section { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1.25rem; }

/* Imagem + título lado a lado */
.dia-topo { display: flex; gap: 1rem; align-items: flex-start; margin-bottom: 1.25rem; }
.dia-imagem { width: 150px; height: 150px; object-fit: cover; border-radius: var(--radius-md); flex-shrink: 0; }
.dia-titulo-wrap { flex: 1; display: flex; flex-direction: column; gap: 0.4rem; align-self: stretch; background: var(--bg-secondary); border-radius: var(--radius-md); padding: 0.75rem; }

@media (max-width: 480px) {
  .dia-topo { flex-direction: column; align-items: center; }
  .dia-imagem { width: 150px; height: 150px; }
  .dia-titulo-wrap { width: 100%; }
}
.dia-titulo { font-family: var(--font-display); font-size: 1.3rem; margin: 0; }

/* Cantos próprios */
.cantos-secao-titulo { font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-primary); margin: 0 0 0.875rem; }
.momento-grupo { margin-bottom: 1rem; }
.momento-grupo:last-child { margin-bottom: 0; }
.momento-titulo { font-size: 0.7rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin: 0 0 0.4rem; padding-bottom: 0.3rem; border-bottom: 1px solid var(--border-color); }

/* Itens de canto — flat */
.cantos-lista { display: flex; flex-direction: column; gap: 0.25rem; }
.canto-item { display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: var(--radius-sm); overflow: hidden; background: var(--bg-secondary); transition: all 0.12s; }
.canto-item.selecionado { border-color: var(--color-primary); background: var(--color-primary-soft); }
.canto-item:hover { box-shadow: var(--shadow-sm); }
.canto-checkbox { padding: 0.5rem 0.4rem 0.5rem 0.75rem; display: flex; align-items: center; cursor: pointer; }
.canto-link { flex: 1; display: flex; align-items: center; justify-content: space-between; padding: 0.5rem 0.75rem; text-decoration: none; color: var(--text-primary); gap: 0.5rem; }
.canto-link:hover { text-decoration: none; }
.canto-info { display: flex; flex-direction: column; gap: 0.1rem; }
.canto-nome { font-size: 0.875rem; font-weight: 600; }
.canto-meta { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.canto-artistas { font-size: 0.7rem; color: var(--text-muted); }
.canto-biblica { font-size: 0.7rem; color: var(--text-muted); }
.canto-origem { font-size: 0.65rem; color: var(--color-primary); background: var(--color-primary-soft); padding: 0.1rem 0.35rem; border-radius: 999px; font-weight: 500; }
.canto-seta { font-size: 1rem; color: var(--text-muted); flex-shrink: 0; }
.badge-sugestao { padding: 0.1rem 0.35rem; background: #eff6ff; color: #1d4ed8; border-radius: 999px; font-size: 0.65rem; font-weight: 500; }

/* Outros cantos - accordion */
.outros-cantos { background: var(--bg-secondary); }
.outros-cantos .dia-titulo { font-size: 1rem; color: var(--text-secondary); margin-bottom: 0.875rem; }
.accordion { border: 1px solid var(--border-color); border-radius: var(--radius-sm); margin-bottom: 0.4rem; overflow: hidden; background: var(--bg-primary); }
.accordion-header { width: 100%; display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 0.875rem; background: none; border: none; cursor: pointer; font-size: 0.8rem; font-weight: 600; color: var(--text-secondary); text-align: left; }
.accordion-header:hover { background: var(--bg-hover); }
.accordion-count { font-size: 0.7rem; background: var(--bg-hover); padding: 0.1rem 0.4rem; border-radius: 999px; color: var(--text-muted); }
.accordion-icon { margin-left: auto; font-size: 0.6rem; color: var(--text-muted); }
.accordion-body { padding: 0.4rem 0.5rem 0.5rem; display: flex; flex-direction: column; gap: 0.25rem; border-top: 1px solid var(--border-color); }

.sem-cantos { color: var(--text-muted); font-size: 0.875rem; font-style: italic; }
.loading-state { text-align: center; padding: 3rem; color: var(--text-muted); }
</style>
