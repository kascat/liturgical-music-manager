<template>
  <aside class="editor-sidebar no-print">
    <div v-if="modoVisualizacao !== 'partitura'" class="aviso-edicao">
      <Icon name="mdi:information-outline" class="aviso-icone" />
      <span>
        As edições feitas aqui na letra/cifra valem apenas para esta visualização,
        impressão e exportação. Elas <strong>não são salvas</strong> no canto nem no
        compartilhamento da lista.
      </span>
    </div>

    <!-- Opções de exibição (contextuais por modo) -->
    <details class="edicao-painel" open>
      <summary class="edicao-head">
        <span>Exibir</span>
        <Icon name="mdi:chevron-down" class="chev" />
      </summary>
      <div class="edicao-body">
        <div v-if="modoVisualizacao === 'partitura'" class="modo-nota">
          <Icon name="mdi:information-outline" class="modo-nota-icone" />
          <span>
            No modo Partitura, estas opções controlam as informações exibidas acima das
            partituras e a impressão dos cantos <strong>sem partitura</strong>. Os PDFs
            não são alterados.
          </span>
        </div>
        <div class="opcoes-grid">
          <label class="opcao-label"><input v-model="opcoes.ritmo" type="checkbox" /> Ritmo/compasso</label>
          <label class="opcao-label"><input v-model="opcoes.momento" type="checkbox" /> Momento da missa</label>
          <label class="opcao-label"><input v-model="opcoes.artista" type="checkbox" /> Artista</label>
          <label class="opcao-label"><input v-model="opcoes.fonteBiblica" type="checkbox" /> Fonte bíblica</label>
        </div>
      </div>
    </details>

    <!-- Buscar e adicionar cantos -->
    <details class="edicao-painel" open>
      <summary class="edicao-head">
        <span>Adicionar cantos</span>
        <Icon name="mdi:chevron-down" class="chev" />
      </summary>
      <div class="edicao-body">
        <div class="busca-canto">
          <input
            ref="buscaInputRef"
            v-model="buscaCanto"
            type="text"
            class="form-input"
            placeholder="Buscar por nome..."
            @input="onBuscaCanto"
            @focus="onFocusBusca"
            @blur="fecharBusca"
          />
        </div>
      </div>
    </details>

    <!-- Lista de cantos para ordenar -->
    <details class="edicao-painel" open>
      <summary class="edicao-head">
        <span>Ordenar cantos</span>
        <Icon name="mdi:chevron-down" class="chev" />
      </summary>
      <div class="edicao-body">
        <draggable
          :model-value="cantos"
          item-key="id"
          handle=".ordenar-grip"
          ghost-class="ordenar-ghost"
          :animation="150"
          class="ordenar-lista"
          @update:model-value="onReorder"
        >
          <template #item="{ element, index }">
            <div class="ordenar-item">
              <span class="ordenar-grip" title="Arrastar para reordenar"><Icon name="mdi:drag-vertical" /></span>
              <span class="ordenar-nome" :title="element.nome">{{ element.nome }}</span>
              <div class="ordenar-stepper">
                <button type="button" class="stepper-btn" :disabled="index === 0" title="Mover para cima" @click="moverCima(index)"><Icon name="mdi:chevron-up" /></button>
                <button type="button" class="stepper-btn" :disabled="index === cantos.length - 1" title="Mover para baixo" @click="moverBaixo(index)"><Icon name="mdi:chevron-down" /></button>
              </div>
              <button type="button" class="ordenar-remover" title="Remover este canto" @click="$emit('remover', element.id)"><Icon name="mdi:close" /></button>
            </div>
          </template>
        </draggable>
      </div>
    </details>

    <!-- Resultados da busca (flutuante, sobrepõe o layout) -->
    <Teleport to="body">
      <div v-if="resultadosAbertos && resultadosBusca.length" class="busca-flutuante" :style="buscaEstilo">
        <button
          v-for="c in resultadosBusca"
          :key="c.id"
          type="button"
          class="busca-item"
          :disabled="cantos.some(x => x.id === c.id)"
          @mousedown.prevent
          @click="adicionarCanto(c)"
        >
          <div>
            <div class="busca-nome">{{ c.nome }}</div>
            <div v-if="artistasStr(c)" class="busca-artistas">{{ artistasStr(c) }}</div>
          </div>
          <span v-if="cantos.some(x => x.id === c.id)" class="ja-adicionado">já adicionado</span>
          <span v-else class="busca-add"><Icon name="mdi:plus" /></span>
        </button>
      </div>
    </Teleport>
  </aside>
</template>

<script setup lang="ts">
import draggable from 'vuedraggable'
import { parseJsonArray } from '~/utils/json'
import type { CantoImpressao, OpcoesImpressao, ModoVisualizacao } from '~/types/lista'

const props = defineProps<{
  opcoes: OpcoesImpressao
  cantos: CantoImpressao[]
  modoVisualizacao: ModoVisualizacao
}>()
const emit = defineEmits<{
  'update:cantos': [v: CantoImpressao[]]
  'alterado': []
  'remover': [id: number]
}>()

const buscaCanto = ref('')
const resultadosBusca = ref<CantoImpressao[]>([])
const buscaInputRef = ref<HTMLInputElement | null>(null)
const resultadosAbertos = ref(false)
const buscaEstilo = ref<Record<string, string>>({})
let buscaTimeout: ReturnType<typeof setTimeout>

function artistasStr(canto: CantoImpressao): string {
  return parseJsonArray<string>(canto.artistas).join(', ')
}

function atualizarPosicaoBusca() {
  const el = buscaInputRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const espacoAbaixo = window.innerHeight - r.bottom - 8
  const espacoAcima = r.top - 8
  // Prefere abrir para baixo; se não couber, abre para cima (evita cortar itens)
  const abrirAbaixo = espacoAbaixo >= 220 || espacoAbaixo >= espacoAcima
  const estilo: Record<string, string> = {
    left: `${r.left}px`,
    width: `${r.width}px`,
  }
  if (abrirAbaixo) {
    estilo.top = `${r.bottom + 4}px`
    estilo.maxHeight = `${Math.max(120, Math.min(280, espacoAbaixo))}px`
  } else {
    estilo.bottom = `${window.innerHeight - r.top + 4}px`
    estilo.maxHeight = `${Math.max(120, Math.min(280, espacoAcima))}px`
  }
  buscaEstilo.value = estilo
}

function onFocusBusca() {
  if (resultadosBusca.value.length) {
    resultadosAbertos.value = true
    nextTick(atualizarPosicaoBusca)
  }
}

function fecharBusca() {
  setTimeout(() => { resultadosAbertos.value = false }, 120)
}

function onBuscaCanto() {
  clearTimeout(buscaTimeout)
  const q = buscaCanto.value.trim()
  if (!q) { resultadosBusca.value = []; resultadosAbertos.value = false; return }
  buscaTimeout = setTimeout(async () => {
    const res = await $fetch<{ cantos: CantoImpressao[] }>('/api/cantos', { query: { busca: buscaCanto.value, porPagina: 10, sugestao: 'false', naoListar: 'false' } })
    resultadosBusca.value = res.cantos || []
    resultadosAbertos.value = true
    await nextTick()
    atualizarPosicaoBusca()
  }, 300)
}

async function adicionarCanto(canto: CantoImpressao) {
  if (props.cantos.some((c) => c.id === canto.id)) return
  const completo = await $fetch<CantoImpressao>(`/api/cantos/${canto.id}`)
  emit('update:cantos', [...props.cantos, completo])
  emit('alterado')
  buscaCanto.value = ''
  resultadosBusca.value = []
  resultadosAbertos.value = false
}

function onReorder(novaLista: CantoImpressao[]) {
  emit('update:cantos', novaLista)
  emit('alterado')
}

function moverCima(i: number) {
  const arr = [...props.cantos]
  ;[arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]
  emit('update:cantos', arr)
  emit('alterado')
}

function moverBaixo(i: number) {
  const arr = [...props.cantos]
  ;[arr[i], arr[i + 1]] = [arr[i + 1], arr[i]]
  emit('update:cantos', arr)
  emit('alterado')
}

onMounted(() => {
  window.addEventListener('resize', atualizarPosicaoBusca)
  window.addEventListener('scroll', atualizarPosicaoBusca, true)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', atualizarPosicaoBusca)
  window.removeEventListener('scroll', atualizarPosicaoBusca, true)
  clearTimeout(buscaTimeout)
})
</script>

<style scoped>
/* ── Aviso de edição não persistida ── */
.aviso-edicao {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  background: var(--color-info-soft);
  color: var(--color-info-dark);
  border-radius: var(--radius-md);
  padding: 0.6rem 0.75rem;
  font-size: 0.75rem;
  line-height: 1.4;
  margin-bottom: 0.75rem;
}
.aviso-icone { flex-shrink: 0; margin-top: 0.1rem; }

/* ── Painéis de edição (colapsáveis) ── */
.edicao-painel { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-md); margin-bottom: 0.75rem; overflow: hidden; }
.edicao-painel[open] .edicao-head .chev { transform: rotate(180deg); }
.edicao-head { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; cursor: pointer; padding: 0.65rem 0.875rem; font-size: 0.85rem; font-weight: 600; color: var(--text-secondary); }
.edicao-head::-webkit-details-marker { display: none; }
.edicao-head .chev { color: var(--text-muted); transition: transform 0.15s; flex-shrink: 0; }
.edicao-body { padding: 0 0.875rem 0.875rem; }

.opcoes-grid { display: flex; flex-direction: column; gap: 0.45rem; }
.opcao-label { display: flex; align-items: center; gap: 0.45rem; font-size: 0.875rem; cursor: pointer; }

.modo-nota {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  font-size: 0.78rem;
  line-height: 1.4;
  color: var(--text-muted);
}
.modo-nota-icone { flex-shrink: 0; margin-top: 0.1rem; color: var(--color-info); }

/* Busca (resultados em camada flutuante via Teleport) */
.busca-canto { position: relative; }
.busca-flutuante { position: fixed; z-index: 1200; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: var(--radius-sm); box-shadow: var(--shadow-lg); max-height: 280px; overflow-y: auto; }
.busca-item { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; width: 100%; text-align: left; padding: 0.5rem 0.75rem; background: none; border: none; border-bottom: 1px solid var(--border-color); cursor: pointer; }
.busca-item:last-child { border-bottom: none; }
.busca-item:not(:disabled):hover { background: var(--bg-hover); }
.busca-item:disabled { opacity: 0.5; cursor: not-allowed; }
.busca-nome { font-size: 0.85rem; font-weight: 500; }
.busca-artistas { font-size: 0.72rem; color: var(--text-muted); }
.busca-add { font-size: 1rem; color: var(--color-primary); display: flex; }
.ja-adicionado { font-size: 0.7rem; color: var(--text-muted); flex-shrink: 0; }

/* Ordenação (drag & drop + stepper) */
.ordenar-lista { display: flex; flex-direction: column; gap: 0.3rem; }
.ordenar-item { display: flex; align-items: center; gap: 0.35rem; padding: 0.25rem 0.4rem; background: var(--bg-secondary); border: 1px dashed var(--border-color); border-radius: var(--radius-sm); }
.ordenar-ghost { opacity: 0.45; }
.ordenar-grip { cursor: grab; color: var(--text-muted); display: flex; align-items: center; flex-shrink: 0; }
.ordenar-grip:active { cursor: grabbing; }
.ordenar-nome { flex: 1; min-width: 0; font-size: 0.85rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ordenar-stepper { display: flex; flex-direction: column; flex-shrink: 0; }
.stepper-btn { width: 1.5rem; height: 0.95rem; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border-color); background: var(--bg-primary); color: var(--text-secondary); cursor: pointer; padding: 0; line-height: 1; }
.stepper-btn + .stepper-btn { border-top: none; }
.stepper-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.stepper-btn:not(:disabled):hover { background: var(--bg-hover); }
.ordenar-remover { flex-shrink: 0; width: 1.5rem; height: 1.9rem; display: flex; align-items: center; justify-content: center; background: transparent; border: none; border-radius: 4px; color: var(--text-muted); cursor: pointer; }
.ordenar-remover:hover { background: var(--color-danger-soft); color: var(--color-danger); }
</style>
