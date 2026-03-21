<template>
  <div class="dia-page">
    <header class="dia-header">
      <NuxtLink to="/" class="back-btn">‹ Calendário</NuxtLink>
      <span class="data-display">{{ dataFormatada }}</span>
    </header>

    <div v-if="pending" class="loading-state">Carregando cantos...</div>

    <div v-else-if="dados" class="dia-content">
      <!-- Botão seleção para impressão -->
      <div class="selecao-bar">
        <button v-if="!modoSelecao" class="btn btn-secondary btn-sm" @click="modoSelecao = true">
          🖨️ Selecionar cantos para impressão
        </button>
        <template v-else>
          <button class="btn btn-secondary btn-sm" @click="cancelarSelecao">Cancelar</button>
          <button class="btn btn-primary btn-sm" :disabled="selecionados.length === 0" @click="irParaImpressao">
            Imprimir selecionados ({{ selecionados.length }})
          </button>
        </template>
      </div>

      <section v-for="dia in dados.dias" :key="dia.id" class="dia-section">
        <!-- Imagem do dia -->
        <div v-if="dia.imagemUrl" class="dia-imagem-wrap">
          <img :src="dia.imagemUrl" :alt="dia.nome" class="dia-imagem" />
        </div>

        <div class="dia-titulo-wrap">
          <div :class="`tempo-badge tempo-${dados.tempo}`">{{ tempoLabel(dados.tempo) }}</div>
          <h2 class="dia-titulo">{{ dia.nome }}</h2>
        </div>

        <div v-if="dia.cantos.length === 0" class="sem-cantos">Nenhum canto cadastrado para este dia.</div>

        <div v-for="momento in momentosComCantos(dia.cantos)" :key="momento.nome" class="momento-grupo">
          <h3 class="momento-titulo">{{ momento.nome }}</h3>
          <div class="cantos-lista">
            <div
              v-for="item in momento.cantos"
              :key="item.canto.id"
              class="canto-item"
              :class="{ selecionado: selecionados.includes(item.canto.id) }"
            >
              <label v-if="modoSelecao" class="canto-checkbox">
                <input type="checkbox" :value="item.canto.id" v-model="selecionados" />
              </label>
              <NuxtLink :to="`/canto/${item.canto.id}`" class="canto-link">
                <div class="canto-info">
                  <span class="canto-nome">{{ item.canto.nome }}</span>
                  <div class="canto-meta">
                    <span v-if="parseArray(item.canto.artistas).length" class="canto-artistas">
                      {{ parseArray(item.canto.artistas).join(', ') }}
                    </span>
                    <span v-if="item.canto.fonteBiblica" class="canto-biblica">📖 {{ item.canto.fonteBiblica }}</span>
                  </div>
                </div>
                <span class="canto-seta">›</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>

      <!-- Genéricos do tempo -->
      <section v-if="dados.cantosGenericos.length > 0" class="dia-section genericos">
        <div class="dia-titulo-wrap">
          <div :class="`tempo-badge tempo-${dados.tempo}`">Genéricos do Tempo</div>
          <h2 class="dia-titulo">Para todo o {{ tempoLabel(dados.tempo) }}</h2>
        </div>
        <div class="cantos-lista">
          <div
            v-for="canto in dados.cantosGenericos"
            :key="canto.id"
            class="canto-item"
            :class="{ selecionado: selecionados.includes(canto.id) }"
          >
            <label v-if="modoSelecao" class="canto-checkbox">
              <input type="checkbox" :value="canto.id" v-model="selecionados" />
            </label>
            <NuxtLink :to="`/canto/${canto.id}`" class="canto-link">
              <div class="canto-info">
                <span class="canto-nome">{{ canto.nome }}</span>
                <div class="canto-meta">
                  <span v-if="parseArray(canto.artistas).length" class="canto-artistas">
                    {{ parseArray(canto.artistas).join(', ') }}
                  </span>
                </div>
              </div>
              <span class="canto-seta">›</span>
            </NuxtLink>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const data = route.params.data as string
const modoSelecao = ref(false)
const selecionados = ref<number[]>([])

const { data: dados, pending } = await useFetch<any>(`/api/calendario`, { query: { data } })

const dataFormatada = computed(() => {
  if (!data) return ''
  const d = new Date(data + 'T00:00:00')
  return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
})

const ORDEM_MOMENTOS = ['Abertura','Aspersão','Perdão','Glória','Salmo','Aclam. ao Evangelho','Sequência','Creio','Oração dos Fiéis','Ofertório','Santo','Doxologia Final (Amém)','Pai-Nosso','Cordeiro','Comunhão','Pós-Comunhão','Final','Adoração','Canto Mariano']

function momentosComCantos(cantosDia: any[]) {
  const grupos: Record<string, { nome: string; cantos: any[] }> = {}
  for (const item of cantosDia) {
    try {
      const momentos: string[] = JSON.parse(item.canto.momentos) || []
      if (!momentos.length) {
        if (!grupos['_outros']) grupos['_outros'] = { nome: 'Outros', cantos: [] }
        grupos['_outros'].cantos.push(item)
      }
      for (const m of momentos) {
        if (!grupos[m]) grupos[m] = { nome: m, cantos: [] }
        grupos[m].cantos.push(item)
      }
    } catch {
      if (!grupos['_outros']) grupos['_outros'] = { nome: 'Outros', cantos: [] }
      grupos['_outros'].cantos.push(item)
    }
  }
  return Object.values(grupos).sort((a, b) => {
    const ia = ORDEM_MOMENTOS.indexOf(a.nome), ib = ORDEM_MOMENTOS.indexOf(b.nome)
    if (ia === -1 && ib === -1) return a.nome.localeCompare(b.nome)
    if (ia === -1) return 1; if (ib === -1) return -1
    return ia - ib
  })
}

function parseArray(json: string): string[] {
  try { return JSON.parse(json) } catch { return [] }
}

function tempoLabel(tempo: string) {
  const labels: Record<string, string> = { advento: 'Advento', natal: 'Natal', quaresma: 'Quaresma', semana_santa: 'Semana Santa', pascal: 'Páscoa', tempo_comum: 'Tempo Comum' }
  return labels[tempo] || tempo
}

function cancelarSelecao() { modoSelecao.value = false; selecionados.value = [] }

function irParaImpressao() {
  navigateTo(`/imprimir?cantos=${selecionados.value.join(',')}`)
}

useHead({ title: `${dataFormatada.value} — Cantos Litúrgicos` })
</script>

<style scoped>
.dia-page { max-width: 680px; margin: 0 auto; padding: 1.5rem 1rem; }
.dia-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; }
.back-btn { font-size: 0.875rem; color: var(--text-muted); padding: 0.4rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); }
.back-btn:hover { background: var(--bg-hover); }
.data-display { font-size: 0.8rem; color: var(--text-muted); text-transform: capitalize; }

.selecao-bar { display: flex; gap: 0.5rem; margin-bottom: 1.25rem; }

.dia-section { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.5rem; margin-bottom: 1.25rem; }

.dia-imagem-wrap { margin-bottom: 1rem; }
.dia-imagem { width: 200px; height: 200px; object-fit: cover; border-radius: var(--radius-md); display: block; }

.dia-titulo-wrap { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 1.25rem; }
.dia-titulo { font-family: var(--font-display); font-size: 1.4rem; margin: 0; }

.momento-grupo { margin-bottom: 1.25rem; }
.momento-grupo:last-child { margin-bottom: 0; }
.momento-titulo { font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin: 0 0 0.6rem; padding-bottom: 0.4rem; border-bottom: 1px solid var(--border-color); }

.cantos-lista { display: flex; flex-direction: column; gap: 0.4rem; }

.canto-item {
  display: flex;
  align-items: center;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--bg-secondary);
  transition: all 0.12s;
}
.canto-item.selecionado { border-color: var(--color-primary); background: var(--color-primary-soft); }
.canto-item:hover { box-shadow: var(--shadow-sm); }

.canto-checkbox { padding: 0.75rem 0.5rem 0.75rem 0.875rem; display: flex; align-items: center; cursor: pointer; }

.canto-link {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 0.875rem;
  text-decoration: none;
  color: var(--text-primary);
  gap: 0.5rem;
}
.canto-link:hover { text-decoration: none; }

.canto-info { display: flex; flex-direction: column; gap: 0.15rem; }
.canto-nome { font-size: 0.9rem; font-weight: 600; }
.canto-meta { display: flex; gap: 0.75rem; flex-wrap: wrap; }
.canto-artistas { font-size: 0.75rem; color: var(--text-muted); }
.canto-biblica { font-size: 0.75rem; color: var(--text-muted); }
.canto-seta { font-size: 1.1rem; color: var(--text-muted); flex-shrink: 0; }

.sem-cantos { color: var(--text-muted); font-size: 0.875rem; font-style: italic; }
.genericos .dia-titulo { color: var(--text-secondary); }
.loading-state { text-align: center; padding: 3rem; color: var(--text-muted); }
</style>
