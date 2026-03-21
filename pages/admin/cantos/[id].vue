<template>
  <div class="canto-form-page">
    <div class="page-header">
      <NuxtLink to="/admin/cantos" class="back-btn">‹ Cantos</NuxtLink>
      <h1>{{ isNovo ? 'Novo canto' : 'Editar canto' }}</h1>
      <div class="header-actions">
        <label class="rascunho-toggle" title="Marcar como pendente de revisão">
          <input v-model="form.rascunho" type="checkbox" />
          <span>Pendente</span>
        </label>
        <button class="btn btn-primary" :disabled="salvando" @click="salvar">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
      </div>
    </div>

    <div v-if="erro" class="erro-banner">{{ erro }}</div>

    <form class="canto-form" @submit.prevent="salvar">
      <!-- ── INFORMAÇÕES BÁSICAS ── -->
      <section class="form-section card">
        <h2 class="section-title">Informações básicas</h2>

        <div class="form-group">
          <label class="form-label">Nome do canto *</label>
          <input v-model="form.nome" type="text" class="form-input" placeholder="Ex: Tanto Deus Amou o Mundo" required />
        </div>

        <div class="form-group">
          <label class="form-label">Artistas / Compositores</label>
          <TagsInput
            v-model="form.artistas"
            placeholder="Adicionar artista..."
            fetch-url="/api/cantos/artistas"
          />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Fonte bíblica</label>
            <input
              v-model="form.fonteBiblica"
              type="text"
              class="form-input"
              placeholder="Ex: Jo 3,16"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Observações</label>
          <textarea v-model="form.observacoes" class="form-input" rows="2" placeholder="Notas gerais..." style="resize: vertical; font-family: var(--font-body); font-size: 0.875rem;" />
        </div>
      </section>

      <!-- ── CIFRA ── -->
      <section class="form-section card">
        <h2 class="section-title">Cifra</h2>
        <p class="section-hint">Cole o texto em formato monoespaçado. Linhas com apenas acordes serão destacadas automaticamente na visualização.</p>
        <div class="form-group">
          <textarea v-model="form.cifra" class="form-textarea" placeholder="C       G7      C&#10;Texto da cifra aqui..." />
        </div>
      </section>

      <!-- ── LINKS ── -->
      <section class="form-section card">
        <h2 class="section-title">Links</h2>
        <LinksInput v-model="form.links" />
      </section>

      <!-- ── TAGS INFORMATIVAS ── -->
      <section class="form-section card">
        <h2 class="section-title">Tags informativas</h2>
        <p class="section-hint">Estas tags são descritivas — para organização e busca futura.</p>

        <div class="form-group">
          <label class="form-label">Anos litúrgicos</label>
          <div class="checkboxes-row">
            <label v-for="ano in ['A','B','C']" :key="ano" class="checkbox-label">
              <input v-model="form.anos" type="checkbox" :value="ano" />
              <span>Ano {{ ano }}</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Tempos litúrgicos</label>
          <div class="checkboxes-grid">
            <label v-for="t in tempos" :key="t.valor" class="checkbox-label">
              <input v-model="form.tempos" type="checkbox" :value="t.valor" />
              <span>{{ t.label }}</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Momentos da missa</label>
          <div class="checkboxes-grid">
            <label v-for="m in momentos" :key="m" class="checkbox-label">
              <input v-model="form.momentos" type="checkbox" :value="m" />
              <span>{{ m }}</span>
            </label>
          </div>
        </div>
      </section>

      <!-- ── USO LITÚRGICO ── -->
      <section class="form-section card">
        <h2 class="section-title">Uso litúrgico <small>(Usado para exibir no calendário)</small></h2>
        <p class="section-hint">Define quando este canto aparece no calendário. Todos os campos são opcionais.</p>

        <div class="form-group">
          <label class="form-label">Genérico para os tempos</label>
          <p class="field-hint">Aparece em todos os dias do(s) tempo(s) selecionado(s).</p>
          <div class="checkboxes-grid">
            <label v-for="t in tempos" :key="t.valor" class="checkbox-label">
              <input v-model="form.genericoTempos" type="checkbox" :value="t.valor" />
              <span>{{ t.label }}</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Semanas litúrgicas específicas</label>
          <p class="field-hint">Aparece em todos os dias da(s) semana(s) selecionada(s).</p>
          <div class="multi-select-search">
            <input
              v-model="buscaSemana"
              type="text"
              class="form-input"
              placeholder="Buscar semana..."
            />
            <div class="multi-select-list">
              <label
                v-for="s in semanasFiltradas"
                :key="s.id"
                class="multi-select-item"
                :class="{ checked: form.semanasIds.includes(s.id) }"
              >
                <input v-model="form.semanasIds" type="checkbox" :value="s.id" />
                <span>{{ s.nome }}</span>
              </label>
              <div v-if="semanasFiltradas.length === 0" class="empty-select">Nenhuma semana encontrada.</div>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Dias litúrgicos específicos</label>
          <p class="field-hint">Aparece apenas no(s) dia(s) selecionado(s).</p>
          <div class="multi-select-search">
            <input
              v-model="buscaDia"
              type="text"
              class="form-input"
              placeholder="Buscar dia..."
            />
            <div class="multi-select-list">
              <label
                v-for="d in diasFiltrados"
                :key="d.id"
                class="multi-select-item"
                :class="{ checked: form.diasIds.includes(d.id) }"
              >
                <input v-model="form.diasIds" type="checkbox" :value="d.id" />
                <span>{{ d.nome }}</span>
              </label>
              <div v-if="diasFiltrados.length === 0" class="empty-select">Nenhum dia encontrado.</div>
            </div>
          </div>
        </div>
      </section>
    </form>

    <!-- Botões rodapé -->
    <div class="form-footer">
      <NuxtLink to="/admin/cantos" class="btn btn-secondary">‹ Cantos</NuxtLink>
      <button class="btn btn-primary" :disabled="salvando" @click="salvar">
        {{ salvando ? 'Salvando...' : 'Salvar' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })

const route = useRoute()
const id = route.params.id as string
const isNovo = id === 'novo'

const salvando = ref(false)
const erro = ref('')
const buscaSemana = ref('')
const buscaDia = ref('')

const tempos = [
  { valor: 'advento', label: 'Advento' },
  { valor: 'natal', label: 'Natal' },
  { valor: 'quaresma', label: 'Quaresma' },
  { valor: 'semana_santa', label: 'Semana Santa' },
  { valor: 'pascal', label: 'Páscoa' },
  { valor: 'tempo_comum', label: 'Tempo Comum' },
]

const momentos = ['Abertura','Aspersão','Perdão','Glória','Salmo','Aclam. ao Evangelho','Sequência','Creio','Oração dos Fiéis','Ofertório','Santo','Doxologia Final (Amém)','Pai-Nosso','Cordeiro','Comunhão','Pós-Comunhão','Final','Adoração','Canto Mariano']

const form = ref({
  nome: '',
  artistas: [] as string[],
  cifra: '',
  fonteBiblica: '',
  rascunho: false,
  observacoes: '',
  anos: [] as string[],
  tempos: [] as string[],
  momentos: [] as string[],
  genericoTempos: [] as string[],
  links: [] as { url: string; tipo: string; descricao: string }[],
  diasIds: [] as number[],
  semanasIds: [] as number[],
})

// Carregar listas
const { data: todasSemanas } = await useFetch<{ id: number; nome: string; tempo: string }[]>('/api/semanas')
const { data: todosDias } = await useFetch<{ id: number; nome: string }[]>('/api/dias')

const semanasFiltradas = computed(() => {
  if (!todasSemanas.value) return []
  const q = buscaSemana.value.toLowerCase()
  return todasSemanas.value.filter((s) => s.nome.toLowerCase().includes(q))
})

const diasFiltrados = computed(() => {
  if (!todosDias.value) return []
  const q = buscaDia.value.toLowerCase()
  return todosDias.value.filter((d) => d.nome.toLowerCase().includes(q)).slice(0, 50)
})

// Carregar canto existente
if (!isNovo) {
  const canto = await $fetch<{
    nome: string; artistas: string; cifra: string | null; fonteBiblica: string | null
    rascunho: boolean; observacoes: string | null; anos: string; tempos: string
    momentos: string; genericoTempos: string
    links: { url: string; tipo: string; descricao: string | null }[]
    dias: { diaId: number }[]
    semanas: { semanaId: number }[]
  }>(`/api/cantos/${id}`)

  form.value = {
    nome: canto.nome,
    artistas: JSON.parse(canto.artistas) || [],
    cifra: canto.cifra || '',
    fonteBiblica: canto.fonteBiblica || '',
    rascunho: canto.rascunho,
    observacoes: canto.observacoes || '',
    anos: JSON.parse(canto.anos) || [],
    tempos: JSON.parse(canto.tempos) || [],
    momentos: JSON.parse(canto.momentos) || [],
    genericoTempos: JSON.parse(canto.genericoTempos) || [],
    links: canto.links.map((l) => ({ url: l.url, tipo: l.tipo, descricao: l.descricao || '' })),
    diasIds: canto.dias.map((d) => d.diaId),
    semanasIds: canto.semanas.map((s) => s.semanaId),
  }
}

async function salvar() {
  if (!form.value.nome.trim()) { erro.value = 'O nome é obrigatório.'; return }
  salvando.value = true
  erro.value = ''
  try {
    const payload = { ...form.value }
    if (isNovo) {
      const novo = await $fetch<{ id: number }>('/api/cantos', { method: 'POST', body: payload })
      await navigateTo(`/admin/cantos/${novo.id}`)
    } else {
      await $fetch(`/api/cantos/${id}`, { method: 'PUT', body: payload })
    }
  } catch (e: any) {
    erro.value = e?.data?.statusMessage || 'Erro ao salvar.'
  } finally {
    salvando.value = false
  }
}

useHead({ title: `${isNovo ? 'Novo canto' : 'Editar canto'} — Admin` })
</script>

<style scoped>
.canto-form-page { max-width: 800px; }

.page-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.75rem;
  flex-wrap: wrap;
}
.page-header h1 { font-family: var(--font-display); font-size: 1.5rem; margin: 0; flex: 1; }
.back-btn {
  font-size: 0.875rem;
  color: var(--text-muted);
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  white-space: nowrap;
}
.back-btn:hover { background: var(--bg-hover); }

.header-actions { display: flex; align-items: center; gap: 0.75rem; }

.rascunho-toggle {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
  cursor: pointer;
}

.canto-form { display: flex; flex-direction: column; gap: 1.25rem; }

.form-section { }

.section-title {
  font-family: var(--font-display);
  font-size: 1.05rem;
  margin: 0 0 0.35rem;
  color: var(--text-primary);
}

.section-hint, .field-hint {
  font-size: 0.78rem;
  color: var(--text-muted);
  margin: 0 0 1rem;
}
.field-hint { margin: 0.2rem 0 0.5rem; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

.checkboxes-row {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.checkboxes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.4rem;
}
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.25rem 0;
}

.multi-select-search { display: flex; flex-direction: column; gap: 0.5rem; }
.multi-select-list {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  max-height: 200px;
  overflow-y: auto;
  background: var(--bg-primary);
}
.multi-select-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.8rem;
  cursor: pointer;
  border-bottom: 1px solid var(--border-color);
}
.multi-select-item:last-child { border-bottom: none; }
.multi-select-item:hover { background: var(--bg-hover); }
.multi-select-item.checked { background: var(--color-primary-soft); color: var(--color-primary); }
.empty-select { padding: 0.75rem; font-size: 0.8rem; color: var(--text-muted); text-align: center; }

.section-title small { font-size: 0.7rem; font-weight: 400; color: var(--text-muted); text-transform: none; letter-spacing: 0; }

.form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border-color);
}

.erro-banner {
  background: #fdf0f0;
  color: var(--color-danger);
  padding: 0.75rem 1rem;
  border-radius: var(--radius-sm);
  font-size: 0.875rem;
  margin-bottom: 1rem;
}
</style>
