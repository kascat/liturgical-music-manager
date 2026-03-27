<template>
  <div class="imprimir-page">
    <!-- Topbar (não imprime) -->
    <header class="imprimir-topbar no-print">
      <NuxtLink to="/" class="topbar-logo">🎵 Cantos Litúrgicos</NuxtLink>
      <div class="topbar-actions">
        <button class="back-btn" @click="$router.back()" aria-label="Voltar">
          <span class="btn-icon" aria-hidden="true">‹</span>
          <span class="btn-text">Voltar</span>
        </button>
        <button class="btn btn-share" @click="compartilharLista" aria-label="Compartilhar lista">
          <span class="btn-icon" aria-hidden="true">🔗</span>
          <span class="btn-text">Compartilhar lista</span>
        </button>
        <button class="btn btn-primary" @click="imprimir" aria-label="Imprimir">
          <span class="btn-icon" aria-hidden="true">🖨️</span>
          <span class="btn-text">Imprimir</span>
        </button>
        <button class="btn btn-export" @click="exportarDocx" :disabled="exportando" aria-label="Baixar DOCX">
          <span class="btn-icon" aria-hidden="true">📄</span>
          <span class="btn-text">{{ exportando ? 'Gerando...' : 'Baixar .docx' }}</span>
          <span class="btn-mobile-docx" aria-hidden="true">.docx</span>
        </button>
      </div>
    </header>

    <!-- Título + botão modo edição (não imprime) -->
    <div class="imprimir-titulo no-print">
      <h1>Lista de cantos</h1>
      <button class="btn btn-secondary" @click="modoEdicao = !modoEdicao">
        {{ modoEdicao ? 'Fechar modo edição' : 'Editar para impressão' }}
      </button>
    </div>

    <!-- Seções de edição — só aparecem no modo edição -->
    <template v-if="modoEdicao">
      <!-- Buscar e adicionar cantos (não imprime) -->
      <div class="opcoes-card no-print">
        <h3>Adicionar cantos:</h3>
        <div class="busca-canto">
          <input
            v-model="buscaCanto"
            type="text"
            class="form-input"
            placeholder="Buscar por nome..."
            @input="onBuscaCanto"
          />
          <div v-if="resultadosBusca.length" class="busca-resultados">
            <button
              v-for="c in resultadosBusca"
              :key="c.id"
              type="button"
              class="busca-item"
              :disabled="cantosOrdenados.some(x => x.id === c.id)"
              @click="adicionarCanto(c)"
            >
              <div>
                <div class="busca-nome">{{ c.nome }}</div>
                <div v-if="artistasStr(c)" class="busca-artistas">{{ artistasStr(c) }}</div>
              </div>
              <span v-if="cantosOrdenados.some(x => x.id === c.id)" class="ja-adicionado">já adicionado</span>
              <span v-else class="busca-add">+</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Lista de cantos para ordenar (não imprime) -->
      <div class="ordenar-card no-print">
        <h3>Ordenar cantos:</h3>
        <div class="ordenar-lista">
          <div v-for="(canto, i) in cantosOrdenados" :key="canto.id" class="ordenar-item">
            <span class="ordenar-num">{{ i + 1 }}</span>
            <span class="ordenar-nome">{{ canto.nome }}</span>
            <div class="ordenar-btns">
              <button :disabled="i === 0" @click="moverCima(i)">▲</button>
              <button :disabled="i === cantosOrdenados.length - 1" @click="moverBaixo(i)">▼</button>
              <button class="remover-btn" @click="removerCanto(i)" title="Remover este canto">✕</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Opções de impressão (não imprime) -->
      <div class="opcoes-card no-print">
        <h3>Incluir na impressão:</h3>
        <div class="opcoes-grid">
          <label class="opcao-label"><input v-model="opcoes.cifra" type="checkbox" /> Cifras</label>
          <label class="opcao-label"><input v-model="opcoes.ritmo" type="checkbox" /> Ritmo/compasso</label>
          <label class="opcao-label"><input v-model="opcoes.momento" type="checkbox" /> Momento da missa</label>
          <label class="opcao-label"><input v-model="opcoes.artista" type="checkbox" /> Artista</label>
          <label class="opcao-label"><input v-model="opcoes.fonteBiblica" type="checkbox" /> Fonte bíblica</label>
          <label class="opcao-label"><input v-model="opcoes.links" type="checkbox" /> Links</label>
        </div>
      </div>
    </template>

    <!-- Conteúdo para impressão -->
    <div class="conteudo-impressao">
      <div v-for="canto in cantosOrdenados" :key="canto.id" class="canto-impressao">
        <!-- Cabeçalho do canto -->
        <div class="canto-imp-header">
          <!-- Titulo do canto -->
          <div class="canto-imp-top">
            <h2 class="canto-imp-titulo">{{ canto.nome }}</h2>
            <div class="canto-imp-actions no-print">
              <NuxtLink :to="`/canto/${canto.id}`" target="_blank" rel="noopener" class="open-canto-btn">Abrir canto ↗</NuxtLink>
            </div>
          </div>

          <!-- Tags -->
          <div class="canto-imp-meta">
            <span v-if="opcoes.momento && momentos(canto).length">{{ momentos(canto).join(' · ') }}</span>
            <span v-if="opcoes.ritmo && canto.ritmo">🎼 {{ canto.ritmo }}</span>
            <span v-if="opcoes.artista && artistas(canto).length">{{ artistas(canto).join(', ') }}</span>
            <span v-if="opcoes.fonteBiblica && canto.fonteBiblica">📖 {{ canto.fonteBiblica }}</span>
          </div>
          <div v-if="opcoes.links && canto.links?.length" class="canto-imp-links">
            <a v-for="link in canto.links" :key="link.id" :href="link.url" target="_blank" class="canto-imp-link">
              {{ tipoIcon(link.tipo) }} {{ link.descricao || link.tipo }}: {{ link.url }}
            </a>
          </div>
        </div>

        <!-- Toolbar negrito (só no modo edição, não imprime) -->
        <div v-if="modoEdicao" class="cifra-toolbar no-print">
          <button class="toolbar-btn" title="Negrito na seleção" @click="aplicarNegrito">
            <strong>N</strong>
          </button>
          <span class="toolbar-hint">Selecione texto e clique N para negrito · Delete/Backspace para apagar</span>
        </div>

        <div v-if="modoEdicao" class="transpose-controls">
          <button class="toolbar-btn" title="Restaurar cifra original" @click="resetId(canto.id)">
            ↺ Restaurar cifra e tom
          </button>

          <button class="tp-btn" @click="decId(canto.id)" title="Descer 1 semitom">−</button>
          <span class="tp-value" :class="{ neutro: getTranspose(canto.id) === 0 }">{{ getTranspose(canto.id) > 0 ? `+${getTranspose(canto.id)}` : getTranspose(canto.id) }}</span>
          <button class="tp-btn" @click="incId(canto.id)" title="Subir 1 semitom">+</button>
          <div class="acc-toggle" role="group" aria-label="Preferência de acidente">
            <button
              class="acc-btn"
              :class="{ active: !getPreferFlats(canto.id) && getTranspose(canto.id) !== 0 }"
              :disabled="getTranspose(canto.id) === 0"
              @click="setPreferFlats(canto.id, false)"
              title="Exibir sustenidos (#)"
            >#</button>
            <button
              class="acc-btn"
              :class="{ active: getPreferFlats(canto.id) && getTranspose(canto.id) !== 0 }"
              :disabled="getTranspose(canto.id) === 0"
              @click="setPreferFlats(canto.id, true)"
              title="Exibir bemóis (b)"
            >b</button>
          </div>
        </div>

        <!-- Cifra — só exibe se opcoes.cifra -->
        <template v-if="opcoes.cifra">
          <div
            v-if="canto.cifra"
            class="cifra-editor"
            :contenteditable="modoEdicao ? 'true' : 'false'"
            @mouseup="atualizarSelecao"
            v-html="cifrasEditadas[canto.id] || renderizarCifraDo(canto)"
          />
          <div v-else class="sem-cifra-imp">Cifra não cadastrada.</div>
        </template>

        <!-- Sem cifra: mostrar só letra (remove linhas de acordes) -->
        <template v-else-if="canto.cifra">
          <div class="cifra-editor letra-apenas" v-html="apenasLetra(canto.cifra)" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { renderCifra, renderCifraTransposta } from '~/composables/useCifra'

definePageMeta({ layout: false })
useHead({ title: 'Lista de cantos' })

const route = useRoute()
const router = useRouter()
const ids = (route.query.cantos as string || '').split(',').map(Number).filter(Boolean)

const modoEdicao = ref(false)
const opcoes = reactive({ cifra: true, ritmo: true, momento: true, artista: true, fonteBiblica: true, links: false })
const buscaCanto = ref('')
const resultadosBusca = ref<any[]>([])
let buscaTimeout: ReturnType<typeof setTimeout>
const cantosOrdenados = ref<any[]>([])
const cifrasEditadas = ref<Record<number, string>>({})
const exportando = ref(false)

// Transposição individual por canto (id)
const transposeById = ref<Record<number, number>>({}) // -6..+6 por id
const preferFlatsById = ref<Record<number, boolean>>({}) // false = # (padrão); true = b

function getTranspose(id: number): number { return transposeById.value[id] ?? 0 }
function setTranspose(id: number, v: number) {
  const clamped = Math.max(-6, Math.min(6, v))
  transposeById.value = { ...transposeById.value, [id]: clamped }
}
function incId(id: number) { setTranspose(id, getTranspose(id) + 1) }
function decId(id: number) { setTranspose(id, getTranspose(id) - 1) }
function resetId(id: number) {
  const next = { ...transposeById.value }
  delete next[id]
  transposeById.value = next
  // Limpa cifra editada para re-renderizar
  const nextC = { ...cifrasEditadas.value }
  delete nextC[id]
  cifrasEditadas.value = nextC
}

function getPreferFlats(id: number): boolean { return preferFlatsById.value[id] ?? false }
function setPreferFlats(id: number, val: boolean) {
  if (getTranspose(id) === 0) return
  preferFlatsById.value = { ...preferFlatsById.value, [id]: val }
}

onMounted(async () => {
  const resultados = await Promise.all(ids.map((id) => $fetch<any>(`/api/cantos/${id}`)))
  cantosOrdenados.value = resultados.filter(Boolean)
  // Sincroniza a query string com a ordem inicial carregada (normaliza ids válidos)
  syncQueryString()
})

function artistas(canto: any): string[] { try { return JSON.parse(canto.artistas) } catch { return [] } }
function momentos(canto: any): string[] { try { return JSON.parse(canto.momentos) } catch { return [] } }
function tipoIcon(tipo: string) {
  const icons: Record<string, string> = { Cifra: '🎸', Partitura: '📄', Audio: '🔊', Video: '▶️' }
  return icons[tipo] || '🔗'
}

function renderizarCifraDo(canto: any) {
  const t = getTranspose(canto.id)
  const prefer = t !== 0 ? getPreferFlats(canto.id) : undefined
  // Quando t = 0 e sem preferência explícita, mantém a renderização original.
  return renderCifraTransposta(canto.cifra, t, prefer as any)
}

function artistasStr(canto: any): string {
  try { return JSON.parse(canto.artistas).join(', ') } catch { return '' }
}

// Remove linhas que são apenas acordes (mantém só a letra)
const CHORD_LINE_REGEX = /^[\s]*([A-G](#|b)?(m|M|maj|min|dim|aug|sus2|sus4|add9|7|9|11|13|m7|M7|maj7|6|5|4|2)?(\/(#|b)?[A-G])?(\s+|$))+$/

function apenasLetra(cifra: string): string {
  if (!cifra) return ''
  const linhas = cifra.split('\n')
  const filtradas = linhas.filter(linha => !CHORD_LINE_REGEX.test(linha))
  // Escapar HTML e retornar
  return filtradas.map(l => l.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')).join('\n')
}

function onBuscaCanto() {
  clearTimeout(buscaTimeout)
  if (!buscaCanto.value.trim()) { resultadosBusca.value = []; return }
  buscaTimeout = setTimeout(async () => {
    const res = await $fetch<any>('/api/cantos', { query: { busca: buscaCanto.value, porPagina: 10, sugestao: 'false' } })
    resultadosBusca.value = res.cantos || []
  }, 300)
}

async function adicionarCanto(canto: any) {
  if (cantosOrdenados.value.some(c => c.id === canto.id)) return
  // Buscar canto completo se necessário
  const completo = await $fetch<any>(`/api/cantos/${canto.id}`)
  cantosOrdenados.value.push(completo)
  buscaCanto.value = ''
  resultadosBusca.value = []
  syncQueryString()
}

function moverCima(i: number) {
  const arr = [...cantosOrdenados.value]
  ;[arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]
  cantosOrdenados.value = arr
  syncQueryString()
}

function moverBaixo(i: number) {
  const arr = [...cantosOrdenados.value]
  ;[arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]
  cantosOrdenados.value = arr
  syncQueryString()
}

// Remover um canto da lista (por índice)
function removerCanto(i: number) {
  const removed = cantosOrdenados.value[i]
  if (!removed) return
  const arr = [...cantosOrdenados.value]
  arr.splice(i, 1)
  cantosOrdenados.value = arr
  // Limpa estados associados opcionais
  const id = removed.id
  const nextT = { ...transposeById.value }; delete nextT[id]; transposeById.value = nextT
  const nextP = { ...preferFlatsById.value }; delete nextP[id]; preferFlatsById.value = nextP
  const nextC = { ...cifrasEditadas.value }; delete nextC[id]; cifrasEditadas.value = nextC
  syncQueryString()
}

function atualizarSelecao() { /* mantém seleção ativa */ }

function aplicarNegrito() {
  document.execCommand('bold', false)
}

function imprimir() { window.print() }

async function exportarDocx() {
  exportando.value = true
  try {
    // Coletar cifras renderizadas/formatadas como HTML do contenteditable
    // (preserva negrito de linhas de acordes e edições manuais)
    const cifrasTexto: Record<number, string> = {}
    const editors = document.querySelectorAll('.cifra-editor')
    cantosOrdenados.value.forEach((canto, i) => {
      if (editors[i]) {
        cifrasTexto[canto.id] = (editors[i] as HTMLElement).innerHTML
      }
    })

    const response = await fetch('/api/cantos/exportar-docx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cantos: cantosOrdenados.value, opcoes, cifrasEditadas: cifrasTexto }),
    })

    if (!response.ok) throw new Error('Erro ao gerar docx')

    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cantos.docx'
    a.click()
    URL.revokeObjectURL(url)
  } catch {
    alert('Erro ao gerar o arquivo .docx')
  } finally {
    exportando.value = false
  }
}

// Compartilhar/copiar URL atual
async function compartilharLista() {
  const url = window.location.href
  // Tenta Web Share API em dispositivos que suportam
  // Evita falha em contextos inseguros (require https em mobile)
  try {
    // @ts-ignore
    if (navigator.share) {
      // @ts-ignore
      await navigator.share({ title: 'Lista de cantos', url })
      return
    }
  } catch (e) {
    // Se o usuário cancelar o share, não fazer nada
  }

  // Fallback: copiar para a área de transferência
  try {
    await navigator.clipboard.writeText(url)
    alert('Link copiado!')
    return
  } catch (_) {
    // Fallback final: prompt manual
    window.prompt('Copie o link abaixo:', url)
  }
}

function syncQueryString() {
  const ids = cantosOrdenados.value.map((c) => c.id).filter(Boolean)
  const newQuery: Record<string, any> = { ...route.query }
  if (ids.length) newQuery.cantos = ids.join(',')
  else delete newQuery.cantos
  router.replace({ query: newQuery })
}
</script>

<style scoped>
.imprimir-page { max-width: 800px; margin: 0 auto; padding: 0 1rem 1.5rem; }

.imprimir-topbar {
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 1.5rem;
  margin: 0 -1rem 1.5rem;
}

.transpose-controls { display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.5rem;}
.tp-btn { width: 1.75rem; height: 1.75rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-primary); cursor: pointer; line-height: 1; font-size: 1rem; color: var(--text-secondary); }
.tp-btn:hover { background: var(--bg-hover); }
.tp-value { min-width: 2ch; text-align: center; font-weight: 600; font-size: 0.9rem; color: var(--text-secondary); }
.tp-value.neutro { color: var(--text-muted); font-weight: 500; }
.acc-toggle { display: inline-flex; gap: 0.25rem; margin-left: 0.25rem; }
.acc-btn { width: 1.75rem; height: 1.75rem; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-primary); cursor: pointer; line-height: 1; font-size: 0.9rem; color: var(--text-secondary); }
.acc-btn:hover { background: var(--bg-hover); }
.acc-btn.active { border-color: var(--color-primary); color: var(--color-primary); background: var(--color-primary-soft); font-weight: 700; }
.acc-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.topbar-logo { font-family: var(--font-display); font-size: 1.05rem; font-weight: 700; color: var(--color-primary); text-decoration: none; }
.topbar-actions { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
.topbar-actions .btn, .topbar-actions .back-btn { display: inline-flex; align-items: center; gap: 0.4rem; }
.btn-icon { line-height: 1; font-size: 1rem; }
.btn-text { display: inline; }
.btn-mobile-docx { display: none; font-weight: 700; margin-left: 0.1rem; }

.imprimir-titulo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}
.imprimir-titulo h1 { font-family: var(--font-display); font-size: 1.5rem; margin: 0; }

.back-btn { font-size: 0.875rem; color: var(--text-muted); padding: 0.4rem 0.75rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: none; cursor: pointer; }
.back-btn:hover { background: var(--bg-hover); }
.btn-export { color: white; background: #2965df; }
.btn-export:hover { background: #5a8fff; }
.btn-share { color: #555555; background: #2bed33; }
.btn-share:hover { background: #66f657; }

.opcoes-card, .ordenar-card { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1rem; }
.opcoes-card h3, .ordenar-card h3 { font-family: var(--font-display); font-size: 0.95rem; margin: 0 0 0.875rem; color: var(--text-secondary); }
.opcoes-grid { display: flex; flex-wrap: wrap; gap: 0.75rem 1.5rem; }
.opcao-label { display: flex; align-items: center; gap: 0.4rem; font-size: 0.875rem; cursor: pointer; }

.ordenar-lista { display: flex; flex-direction: column; gap: 0.4rem; }
.ordenar-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 0.875rem; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: var(--radius-sm); }
.ordenar-num { font-size: 0.75rem; font-weight: 700; color: var(--text-muted); min-width: 1.25rem; }
.ordenar-nome { flex: 1; font-size: 0.875rem; font-weight: 500; }
.ordenar-btns { display: flex; gap: 0.25rem; }
.ordenar-btns button { background: var(--bg-hover); border: 1px solid var(--border-color); border-radius: 4px; width: 1.75rem; height: 1.75rem; cursor: pointer; font-size: 0.75rem; display: flex; align-items: center; justify-content: center; }
.ordenar-btns button:disabled { opacity: 0.3; cursor: not-allowed; }
.ordenar-btns button:not(:disabled):hover { background: var(--border-color); }
.ordenar-btns .remover-btn { color: #b91c1c; }

.canto-impressao { margin-bottom: 2.5rem; padding-bottom: 2rem; border-bottom: 2px solid var(--border-color); }
.canto-impressao:last-child { border-bottom: none; }
.canto-imp-header { margin-bottom: 0.5rem; }
.canto-imp-top { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
.canto-imp-titulo { font-family: var(--font-display); font-size: 1.4rem; margin: 0 0 0.1rem; }
.canto-imp-actions { display: flex; align-items: center; gap: 0.5rem; }
.open-canto-btn { border: 1px solid var(--border-color); background: var(--bg-primary); color: var(--text-secondary); text-decoration: none; padding: 0.20rem 0.6rem; border-radius: 6px; font-size: 0.82rem; }
.open-canto-btn:hover { background: var(--bg-hover); text-decoration: none; }
.canto-imp-meta { display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.2rem; }
.canto-imp-links { display: flex; gap: 0.75rem; flex-wrap: wrap; font-size: 0.78rem; margin-top: 0.1rem; }
.canto-imp-link { color: var(--color-primary); text-decoration: none; }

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
  min-height: 4rem;
}
.cifra-editor[contenteditable="true"]:focus { border-color: var(--color-primary); }
.letra-apenas { color: var(--text-secondary); }

.cifra-toolbar { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem; }
.toolbar-btn { background: var(--bg-primary); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 4px; padding: 0.20rem 0.6rem; cursor: pointer; font-size: 0.875rem; display: flex; align-items: center; justify-content: center; }
.toolbar-btn:hover { background: var(--bg-hover); }
.toolbar-hint { font-size: 0.72rem; color: var(--text-muted); }

.sem-cifra-imp { color: var(--text-muted); font-style: italic; font-size: 0.875rem; padding: 0.5rem 0; }

.busca-canto { position: relative; }
.busca-resultados { position: absolute; top: 100%; left: 0; right: 0; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-sm); box-shadow: var(--shadow-md); z-index: 100; max-height: 240px; overflow-y: auto; }
.busca-item { display: flex; align-items: center; justify-content: space-between; width: 100%; text-align: left; padding: 0.6rem 0.875rem; background: none; border: none; border-bottom: 1px solid var(--border-color); cursor: pointer; }
.busca-item:last-child { border-bottom: none; }
.busca-item:not(:disabled):hover { background: var(--bg-hover); }
.busca-item:disabled { opacity: 0.5; cursor: not-allowed; }
.busca-nome { font-size: 0.875rem; font-weight: 500; }
.busca-artistas { font-size: 0.75rem; color: var(--text-muted); }
.busca-add { font-size: 1.1rem; color: var(--color-primary); font-weight: 600; }
.ja-adicionado { font-size: 0.7rem; color: var(--text-muted); }

/* PRINT */
@media print {
  .no-print { display: none !important; }
  body { background: white; }
  .imprimir-page { max-width: 100%; padding: 0; }
  .cifra-editor { border: none; background: white; padding: 0; white-space: pre-wrap; }
  .canto-impressao { margin-bottom: 0.5rem; padding-bottom: 0; page-break-inside: avoid; border-bottom: 1px solid #ccc; }
}

/* Responsivo: no mobile, título em uma linha e ações abaixo */
@media (max-width: 560px) {
  .canto-imp-top { flex-direction: column; align-items: stretch; gap: 0.4rem; }
  .canto-imp-titulo { margin-bottom: 0; }
  .canto-imp-actions { justify-content: space-between; }
}

/* Responsivo do header/topbar */
@media (max-width: 640px) {
  .imprimir-topbar { flex-direction: column; align-items: stretch; gap: 0.5rem; padding: 0.75rem 1rem; }
  .topbar-actions { overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: 0.25rem; gap: 0.5rem; }
  .topbar-actions .btn, .topbar-actions .back-btn { white-space: nowrap; height: 2.25rem; padding: 0 0.6rem; }
  /* Mostrar apenas ícones nos botões no mobile, exceto o .docx */
  .topbar-actions .btn-text { display: none; }
  .topbar-actions .btn-export .btn-text { display: none; }
  .topbar-actions .btn-export .btn-mobile-docx { display: inline; }
}
</style>
