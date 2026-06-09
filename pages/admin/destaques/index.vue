<template>
  <div class="destaques-page">
    <div class="page-header">
      <h1>Destaques</h1>
      <button class="btn btn-primary" @click="abrirAdicionar">+ Adicionar</button>
    </div>

    <p class="page-hint">
      Os dias em destaque aparecem no menu lateral da home. Arraste para reordenar.
    </p>

    <!-- Lista drag & drop -->
    <div v-if="loading" class="loading-state">Carregando...</div>

    <div v-else-if="destaques.length === 0" class="empty-state card">
      <p>Nenhum dia em destaque ainda.</p>
      <button class="btn btn-primary" @click="abrirAdicionar">Adicionar primeiro destaque</button>
    </div>

    <div v-else class="destaques-lista card">
      <div
        v-for="(dia, i) in destaques"
        :key="dia.id"
        class="destaque-row"
        draggable="true"
        :class="{ dragging: draggingIndex === i, dragover: dragoverIndex === i }"
        @dragstart="onDragStart(i)"
        @dragover.prevent="onDragOver(i)"
        @drop="onDrop(i)"
        @dragend="onDragEnd"
      >
        <span class="drag-handle">⠿</span>
        <span class="destaque-ordem">{{ i + 1 }}</span>
        <div class="destaque-info">
          <span class="destaque-nome">{{ dia.nome }}</span>
          <span v-if="dia.semana?.tempo || dia.tempo" :class="`tempo-badge tempo-${dia.semana?.tempo || dia.tempo}`">
            {{ tempoLabel(dia.semana?.tempo || dia.tempo || '') }}
          </span>
        </div>
        <button class="btn btn-danger btn-sm" @click="remover(dia)">Remover</button>
      </div>

      <div class="destaques-footer">
        <button class="btn btn-primary" :disabled="salvando" @click="salvarOrdem">
          {{ salvando ? 'Salvando...' : '💾 Salvar ordem' }}
        </button>
        <span v-if="salvoOk" class="salvo-ok">✓ Salvo!</span>
      </div>
    </div>

    <!-- Modal adicionar -->
    <div v-if="modalAberto" class="modal-overlay" @click.self="modalAberto = false">
      <div class="modal-box">
        <h3>Adicionar destaque</h3>
        <div class="form-group">
          <label class="form-label">Buscar dia litúrgico</label>
          <input
            v-model="buscaAdicionar"
            type="text"
            class="form-input"
            placeholder="Ex: Assunção, Natal..."
            @input="buscarDias"
          />
        </div>
        <div class="dias-resultados">
          <button
            v-for="d in resultadosBusca"
            :key="d.id"
            class="dia-resultado"
            :disabled="destaques.some((x) => x.id === d.id)"
            @click="adicionar(d)"
          >
            <span>{{ d.nome }}</span>
            <span v-if="destaques.some((x) => x.id === d.id)" class="ja-adicionado">já adicionado</span>
          </button>
          <div v-if="resultadosBusca.length === 0 && buscaAdicionar" class="empty-busca">
            Nenhum resultado.
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" @click="modalAberto = false">Fechar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const loading = ref(true)
const salvando = ref(false)
const salvoOk = ref(false)
const modalAberto = ref(false)
const buscaAdicionar = ref('')
const resultadosBusca = ref<{ id: number; nome: string; semana?: { tempo: string } | null; tempo?: string | null }[]>([])

const destaques = ref<{ id: number; nome: string; semana?: { nome: string; tempo: string } | null; tempo?: string | null; ordemDestaque: number }[]>([])

const draggingIndex = ref<number | null>(null)
const dragoverIndex = ref<number | null>(null)

const tempos: Record<string, string> = {
  advento: 'Advento', natal: 'Natal', quaresma: 'Quaresma',
  pascal: 'Páscoa', tempo_comum: 'Tempo Comum',
}
function tempoLabel(t: string) { return tempos[t] || t }

async function carregar() {
  loading.value = true
  destaques.value = await $fetch('/api/destaques')
  loading.value = false
}

function abrirAdicionar() {
  buscaAdicionar.value = ''
  resultadosBusca.value = []
  modalAberto.value = true
}

async function buscarDias() {
  if (!buscaAdicionar.value.trim()) { resultadosBusca.value = []; return }
  resultadosBusca.value = await $fetch('/api/admin/dias/select', { query: { busca: buscaAdicionar.value, limit: 50 } })
}

async function adicionar(dia: { id: number; nome: string }) {
  await $fetch('/api/destaques', { method: 'POST', body: { id: dia.id } })
  modalAberto.value = false
  await carregar()
}

async function remover(dia: { id: number; nome: string }) {
  await $fetch('/api/destaques', { method: 'DELETE', body: { id: dia.id } })
  await carregar()
}

async function salvarOrdem() {
  salvando.value = true
  const ordem = destaques.value.map((d, i) => ({ id: d.id, ordemDestaque: i + 1 }))
  await $fetch('/api/destaques', { method: 'PUT', body: { ordem } })
  salvando.value = false
  salvoOk.value = true
  setTimeout(() => { salvoOk.value = false }, 2000)
}

// Drag & drop
function onDragStart(i: number) { draggingIndex.value = i }
function onDragOver(i: number) { dragoverIndex.value = i }
function onDrop(targetIndex: number) {
  if (draggingIndex.value === null || draggingIndex.value === targetIndex) return
  const item = destaques.value.splice(draggingIndex.value, 1)[0]
  destaques.value.splice(targetIndex, 0, item)
  draggingIndex.value = null
  dragoverIndex.value = null
}
function onDragEnd() { draggingIndex.value = null; dragoverIndex.value = null }

onMounted(carregar)
useHead({ title: 'Destaques' })
</script>

<style scoped>
.destaques-page { max-width: 700px; }
.page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem; }
.page-header h1 { font-family: var(--font-display); font-size: 1.75rem; margin: 0; }
.page-hint { font-size: 0.875rem; color: var(--text-muted); margin-bottom: 1.5rem; }

.destaques-lista { padding: 0; overflow: hidden; }

.destaque-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-bottom: 1px solid var(--border-color);
  transition: background 0.1s;
  cursor: grab;
}
.destaque-row:last-of-type { border-bottom: none; }
.destaque-row:hover { background: var(--bg-hover); }
.destaque-row.dragging { opacity: 0.4; }
.destaque-row.dragover { background: var(--color-primary-soft); border-color: var(--color-primary); }

.drag-handle { font-size: 1.1rem; color: var(--text-muted); cursor: grab; user-select: none; }
.destaque-ordem { font-size: 0.8rem; font-weight: 700; color: var(--text-muted); min-width: 1.5rem; }
.destaque-info { flex: 1; display: flex; flex-direction: column; gap: 0.25rem; }
.destaque-nome { font-size: 0.9rem; font-weight: 500; }

.destaques-footer {
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
}
.salvo-ok { font-size: 0.875rem; color: var(--color-success); font-weight: 500; }

.loading-state, .empty-state { text-align: center; padding: 3rem; color: var(--text-muted); }
.empty-state p { margin-bottom: 1rem; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 500; display: flex; align-items: center; justify-content: center; }
.modal-box { background: var(--bg-primary); border-radius: var(--radius-lg); padding: 2rem; max-width: 480px; width: 90%; box-shadow: var(--shadow-lg); }
.modal-box h3 { margin: 0 0 1.25rem; font-family: var(--font-display); font-size: 1.2rem; }
.modal-actions { display: flex; justify-content: flex-end; margin-top: 1rem; }

.dias-resultados {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  max-height: 240px;
  overflow-y: auto;
  margin-bottom: 0.5rem;
}
.dia-resultado {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  text-align: left;
  padding: 0.65rem 0.875rem;
  background: none;
  border: none;
  border-bottom: 1px solid var(--border-color);
  font-size: 0.875rem;
  cursor: pointer;
  color: var(--text-primary);
}
.dia-resultado:last-child { border-bottom: none; }
.dia-resultado:hover:not(:disabled) { background: var(--bg-hover); }
.dia-resultado:disabled { opacity: 0.5; cursor: not-allowed; }
.ja-adicionado { font-size: 0.7rem; color: var(--text-muted); }
.empty-busca { padding: 0.875rem; text-align: center; color: var(--text-muted); font-size: 0.875rem; }
</style>
