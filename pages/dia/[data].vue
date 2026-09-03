<template>
  <div class="dia-page">
    <header>
      <div class="dia-header">
        <NuxtLink to="/" class="back-btn"><Icon name="mdi:chevron-left" /> Voltar</NuxtLink>
        <div class="data-display"><Icon name="mdi:calendar-blank-outline" /> {{ dataFormatada }}</div>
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
              <Icon name="mdi:book-open-variant" /> Ver liturgia do dia (Pocket Terço) <Icon name="mdi:book-open-page-variant-outline" />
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
              <Icon name="mdi:clipboard-text-outline" /> Gerar lista{{ selecionados.length ? ` (${selecionados.length})` : '' }}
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

        <div class="separador"></div>

        <div class="cantos-footer" style="margin-top: 1rem;">
          <div class="select-label">Cantos selecionados: {{ selecionados.length || '0' }}</div>
          <button class="btn btn-secondary btn-sm btn-lista" :disabled="selecionados.length === 0" @click="irParaImpressao">
            <Icon name="mdi:clipboard-text-outline" /> Gerar lista{{ selecionados.length ? ` (${selecionados.length})` : '' }}
          </button>
        </div>
      </div>

      <div v-else class="sem-cantos">Nenhum canto cadastrado para este dia.</div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { tempoLabel } from '~/constants/liturgia'
import { parseJsonArray } from '~/utils/json'
const route = useRoute()
const data = route.params.data as string
const selecionados = ref<number[]>([])

// Rota unificada otimizada para a tela do dia
const { data: dados, pending } = await useFetch<any>(`/api/dia/cantos`, { query: { data } })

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

const tituloPrincipal = computed(() => diaPrioritario(dados.value?.dias || [])?.nome || '')

const subtitulosLiturgicos = computed(() => {
  const dias = dados.value?.dias || []
  if (dias.length <= 1) return []
  const principal = diaPrioritario(dias)
  return dias
    .filter((d: any) => d.id !== principal?.id)
    .sort((a: any, b: any) => (Number(b.ordemDestaque) || 0) - (Number(a.ordemDestaque) || 0))
    .map((d: any) => d.nome)
})

const imagemPrincipal = computed(() => {
  const dias = dados.value?.dias || []
  if (!dias.length) return null
  const principal = diaPrioritario(dias)
  if (principal?.imagemUrl) return principal.imagemUrl
  return dias.find((d: any) => d.imagemUrl)?.imagemUrl || null
})

const todosPorMomento = computed(() => {
  const gruposApi = dados.value?.grupos
  if (Array.isArray(gruposApi) && gruposApi.length) return gruposApi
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
