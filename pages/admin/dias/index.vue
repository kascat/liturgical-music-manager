<template>
  <div class="dias-page">
    <div class="page-header">
      <h1>Dias Litúrgicos</h1>
      <div class="page-actions">
        <button class="btn btn-ghost btn-ghost-success icon-btn" aria-label="Novo dia" title="Novo dia" @click="abrirForm()"><Icon name="mdi:plus" /></button>
      </div>
    </div>

    <div class="filtros card">
      <input v-model="busca" type="search" class="form-input" placeholder="Buscar por nome, slug ou nome curto..." />
      <select v-model="filtroTempo" class="form-select">
        <option value="">Todos os tempos</option>
        <option v-for="t in tempos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
      </select>
      <select v-model="filtroTipo" class="form-select">
        <option value="">Todos os tipos</option>
        <option v-for="t in tiposDia" :key="t.valor" :value="t.valor">{{ t.label }}</option>
      </select>
      <select v-model="filtroCategoria" class="form-select">
        <option value="">Todos os Comuns</option>
        <option v-for="c in comuns" :key="c.slug" :value="c.slug">{{ c.nome }}</option>
      </select>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>
    <div v-else class="dias-lista card">
      <div v-for="dia in diasFiltrados" :key="dia.id" class="dia-item">
        <div class="dia-item-main">
          <div class="dia-item-top">
            <span class="dia-item-nome">{{ dia.nome }}</span>
            <span v-if="dia.nomeLiturgicoCurto" class="dia-item-curto">{{ dia.nomeLiturgicoCurto }}</span>
            <span class="dia-item-slug">{{ dia.slug }}</span>
          </div>

          <div class="dia-item-badges">
            <span v-if="dia.tipo" class="badge-tipo">{{ tipoDiaLabel(dia.tipo) }}</span>
            <span v-if="dia.grau" class="badge-grau">{{ dia.grau }}</span>
            <span
              v-if="tempoExibicao(dia)"
              :class="`tempo-badge tempo-${tempoExibicao(dia)}`"
            >
              {{ tempoLabel(tempoExibicao(dia)) }}
            </span>
            <span v-if="dia.semanaSlug" class="badge-info">{{ semanaLabel(dia.semanaSlug) }}</span>
            <span v-if="dia.dataFixa" class="badge-info">Data fixa: {{ formatarDataFixa(dia.dataFixa) }}</span>
            <span v-if="dia.ordemDestaque > 0" class="badge-destaque">{{ prioridadeLabel(dia.ordemDestaque) }}</span>
            <span v-if="dia.cor" class="badge-cor" :class="`cor-${dia.cor}`">{{ corLabel(dia.cor) }}</span>
          </div>

          <div v-if="dia.regra" class="dia-item-regra">{{ dia.regra }}</div>

          <div class="dia-item-info">
            <span v-if="categoriasLabel(dia.categorias)" class="dia-info">
              <Icon name="mdi:shape-outline" /> {{ categoriasLabel(dia.categorias) }}
            </span>
            <span class="dia-info"><Icon name="mdi:book-open-variant" /> {{ dia._count?.conteudos ?? 0 }} itens de liturgia</span>
            <span class="dia-info"><Icon name="mdi:music-note" /> {{ dia._count?.cantos ?? 0 }} cantos</span>
            <span class="dia-info"><Icon name="mdi:calendar-month" /> {{ dia._count?.calendario ?? 0 }} datas</span>
          </div>
        </div>

        <div class="dia-item-actions">
          <button class="btn-icon" title="Editar" @click="abrirForm(dia)"><Icon name="mdi:pencil-outline" /></button>
          <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(dia)"><Icon name="mdi:delete-outline" /></button>
        </div>
      </div>
      <div v-if="diasFiltrados.length === 0" class="empty-table">Nenhum dia encontrado.</div>
    </div>

    <!-- Modal form -->
    <BaseModal
      v-if="formAberto"
      :title="editando ? 'Editar dia' : 'Novo dia litúrgico'"
      large
      @close="fecharForm"
    >
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Nome *</label>
          <input v-model="form.nome" type="text" class="form-input" placeholder="Ex: Assunção de Nossa Senhora" @input="onNomeInput" />
        </div>
        <div class="form-group">
          <label class="form-label">
            Nome litúrgico curto
            <span class="label-help" title="Nome curto exibido em seletores e badges (ex.: 'Assunção'). Deixe vazio para usar o nome completo."><Icon name="mdi:help-circle-outline" /></span>
          </label>
          <input v-model="form.nomeLiturgicoCurto" type="text" class="form-input" placeholder="Ex: Assunção" />
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">
            Slug *
            <span class="label-help" title="Código estável do dia (kebab-case, sem acento). É a chave de resolução das datas móveis e dos vínculos de cantos — não renomeie sem migrar."><Icon name="mdi:help-circle-outline" /></span>
          </label>
          <input v-model="form.slug" type="text" class="form-input" placeholder="ex: assuncao" @input="slugTocado = true" />
        </div>
        <div class="form-group">
          <label class="form-label">Tipo</label>
          <select v-model="form.tipo" class="form-select">
            <option :value="null">—</option>
            <option v-for="t in tiposDia" :key="t.valor" :value="t.valor">{{ t.label }}</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">
          Regra
          <span class="label-help" title="Documentação livre da regra do dia (ex.: 'domingo após o Batismo do Senhor')."><Icon name="mdi:help-circle-outline" /></span>
        </label>
        <AutoGrowTextarea v-model="form.regra" :rows="2" placeholder="Ex: domingo após o Batismo do Senhor" />
        <p class="field-hint">Documentação da regra. O cálculo do calendário usa o slug, tipo, semana, dia da semana, tempo e data fixa — não este campo.</p>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Semana litúrgica</label>
          <select v-model="form.semanaSlug" class="form-select" @change="onSemanaChange">
            <option :value="null">Nenhuma (dia avulso)</option>
            <option v-for="s in semanas" :key="s.slug" :value="s.slug">{{ s.nome }}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Dia da semana</label>
          <select v-model="form.diaSemana" class="form-select">
            <option :value="null">—</option>
            <option v-for="d in diasSemana" :key="d.valor" :value="d.valor">{{ d.label }}</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Tempo litúrgico</label>
          <p class="field-hint">Preencha o tempo do dia. Em dias com semana, os dois campos são usados: a semana para localização/herança e o tempo para classificação, filtros e dias avulsos.</p>
          <select v-model="form.tempo" class="form-select">
            <option :value="null">—</option>
            <option v-for="t in tempos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
          </select>
        </div>
          <div class="form-group">
            <label class="form-label">Data fixa (DD/MM)</label>
            <input
              :value="dataFixaTexto"
              type="text"
              class="form-input"
              placeholder="Ex: 15/08"
              maxlength="5"
              inputmode="numeric"
              @input="onDataFixaInput"
            />
          </div>
      </div>

      <div class="form-row">
        <!-- Grau litúrgico -->
        <div class="form-group">
          <label class="form-label">
            Grau litúrgico
            <span class="label-help" title="Grau do dia (Solenidade, Festa, Memória...). Usado, por exemplo, para decidir se o Glória e o Creio entram na lista de cantos do dia."><Icon name="mdi:help-circle-outline" /></span>
          </label>
          <select v-model="form.grau" class="form-select">
            <option :value="null">—</option>
            <option v-for="g in graus" :key="g.valor" :value="g.valor">{{ g.label }}</option>
          </select>
        </div>
        <!-- Cor litúrgica -->
        <div class="form-group">
          <label class="form-label">
            Cor litúrgica
            <span class="label-help" title="Cor do dia. Quando vazia, o sistema usa a cor do tempo litúrgico."><Icon name="mdi:help-circle-outline" /></span>
          </label>
          <select v-model="form.cor" class="form-select">
            <option :value="null">— (cor do tempo)</option>
            <option v-for="c in coresLiturgicas" :key="c.valor" :value="c.valor">{{ c.label }}</option>
          </select>
        </div>
      </div>

      <!-- Prioridade litúrgica -->
      <div class="form-group">
        <label class="form-label">
          Prioridade litúrgica
          <span class="label-help" title="Define qual dia prevalece quando dois dias litúrgicos caem na mesma data. Ex.: se um domingo do Tempo Comum coincidir com uma solenidade, a solenidade (maior prioridade) é o dia principal."><Icon name="mdi:help-circle-outline" /></span>
        </label>
        <select v-model="form.ordemDestaque" class="form-select">
          <option :value="0">—</option>
          <option v-for="p in prioridadesLiturgicas" :key="p.valor" :value="p.valor">{{ p.label }}</option>
        </select>
      </div>

      <!-- Imagem -->
      <div class="form-group">
        <label class="form-label">URL da imagem</label>
        <input v-model="form.imagemUrl" type="url" class="form-input" placeholder="https://..." />
        <div v-if="form.imagemUrl" class="imagem-preview">
          <img :src="form.imagemUrl" alt="Preview" class="preview-img" @error="previewErro = true" />
          <span v-if="previewErro" class="preview-erro">Não foi possível carregar a imagem.</span>
        </div>
      </div>

      <!-- Comuns (categorias) -->
      <div class="form-group">
        <label class="form-label">
          Comuns (categorias)
          <span class="label-help" title="Comuns usados quando o dia é santo/memória e não tem antífonas/orações próprias. O motor resolve o Comum por esta lista."><Icon name="mdi:help-circle-outline" /></span>
        </label>
        <p class="field-hint">Marque os Comuns aplicáveis. Vazio = nenhum Comum.</p>
        <div class="checkboxes-grid">
          <label v-for="c in comuns" :key="c.slug" class="checkbox-label">
            <input v-model="form.categorias" type="checkbox" :value="c.slug" />
            <span>{{ c.nome }}</span>
          </label>
        </div>
      </div>

      <!-- Liturgia vinculada (DiaConteudo) -->
      <div class="form-group">
        <label class="form-label">
          Liturgia vinculada
          <span class="label-help" title="Itens de DiaConteudo importados para este dia (antífonas, leituras, salmo, aclamação, evangelho, orações...). É a liturgia usada na tela do dia."><Icon name="mdi:help-circle-outline" /></span>
        </label>
        <p class="field-hint">Visualize e edite os itens da liturgia importada vinculados a este dia.</p>

        <div v-if="editando" class="dia-conteudos-acoes">
          <button type="button" class="btn btn-secondary btn-sm" :disabled="conteudoNovo" @click="novoConteudoDia">
            <Icon name="mdi:plus" /> Adicionar item de liturgia
          </button>
        </div>

        <DiaConteudoEditor
          v-if="conteudoNovo"
          key="novo-conteudo"
          novo
          :valor="novoConteudoValor"
          :salvando="salvandoConteudo"
          @salvar="criarConteudoDia"
          @cancelar="cancelarNovoConteudoDia"
        />

        <div v-if="!editando" class="empty-select">Salve o dia primeiro para ver e editar a liturgia vinculada.</div>
        <div v-else-if="conteudosCarregando" class="empty-select">Carregando liturgia...</div>
        <div v-else-if="conteudosDia.length" class="dia-conteudos">
          <div v-for="c in conteudosDia" :key="c.id" class="dia-conteudo-item">
            <DiaConteudoEditor
              v-if="conteudoEditandoId === c.id"
              :key="`edit-${c.id}`"
              :valor="c"
              :salvando="salvandoConteudo"
              @salvar="salvarConteudoDia"
              @cancelar="cancelarConteudoDia"
            />

            <div v-else class="dia-conteudo-resumo">
              <div class="dia-conteudo-topo">
                <span class="dia-conteudo-titulo">{{ c.titulo || c.slot }}</span>
                <span class="badge-info">{{ c.slot }}</span>
                <span v-if="c.variante" class="badge-info">{{ c.variante }}</span>
                <span v-if="c.ciclo && c.ciclo !== '*'" class="badge-info">Ano {{ c.ciclo }}</span>
                <span v-if="c.ferial && c.ferial !== '*'" class="badge-info">{{ c.ferial }}</span>
                <span v-if="c.opcao" class="badge-info">opção {{ c.opcao + 1 }}</span>
              </div>
              <div v-if="c.referencia" class="dia-conteudo-ref">{{ c.referencia }}</div>
              <div v-if="c.texto" class="dia-conteudo-preview">{{ resumoTexto(c.texto) }}</div>
              <div class="dia-conteudo-acoes">
                <button type="button" class="btn btn-secondary btn-sm" @click="editarConteudoDia(c)">
                  <Icon name="mdi:pencil-outline" /> Editar
                </button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="empty-select">Nenhum item de liturgia vinculado.</div>
      </div>

      <div v-if="erroForm" class="erro-banner">{{ erroForm }}</div>

      <template #actions>
        <button class="btn btn-secondary" @click="fecharForm">Cancelar</button>
        <button class="btn btn-primary" :disabled="salvando" @click="salvar">
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
      </template>
    </BaseModal>

    <!-- Confirmar exclusão -->
    <ConfirmDialog
      v-if="diaParaExcluir"
      :title="'Excluir dia?'"
      :message="`Tem certeza que deseja excluir <strong>${diaParaExcluir.nome}</strong>?`"
      :confirm-text="'Excluir'"
      :cancel-text="'Cancelar'"
      @cancel="diaParaExcluir = null"
      @confirm="excluir"
    />

    <!-- Toast -->
    <Toast v-if="toast.msg" :message="toast.msg" :type="toast.tipo as any" />
  </div>
</template>

<script setup lang="ts">
import ConfirmDialog from '~/components/ConfirmDialog.vue'
import Toast from '~/components/Toast.vue'
import { TEMPOS as tempos, tempoLabel, PRIORIDADES_LITURGICAS as prioridadesLiturgicas, prioridadeLabel, GRAUS as graus, CORES_LITURGICAS as coresLiturgicas, SEMANAS as semanas, semanaLabel, semanaTempo, TIPOS_DIA as tiposDia, tipoDiaLabel, COMUNS as comuns, comumLabel } from '~/constants/liturgia'
import { parseJsonArray } from '~/utils/json'
import { slugify } from '~/utils/slug'
definePageMeta({ layout: 'admin' })

const loading = ref(true)
const busca = ref('')
const filtroTempo = ref('')
const filtroTipo = ref('')
const filtroCategoria = ref('')
const conteudosDia = ref<any[]>([])
const conteudosCarregando = ref(false)
const conteudoEditandoId = ref<number | null>(null)
const conteudoNovo = ref(false)
const novoConteudoValor = ref<any>({})
const salvandoConteudo = ref(false)
const formAberto = ref(false)
const editando = ref<{ id: number } | null>(null)
const salvando = ref(false)
const erroForm = ref('')
const diaParaExcluir = ref<{ id: number; nome: string } | null>(null)
const { toast, mostrarToast } = useAppToast()
const previewErro = ref(false)

const diasSemana = [
  { valor: 0, label: 'Domingo' }, { valor: 1, label: 'Segunda-feira' }, { valor: 2, label: 'Terça-feira' },
  { valor: 3, label: 'Quarta-feira' }, { valor: 4, label: 'Quinta-feira' }, { valor: 5, label: 'Sexta-feira' },
  { valor: 6, label: 'Sábado' },
]

const form = ref({
  nome: '',
  nomeLiturgicoCurto: '',
  slug: '',
  tipo: null as string | null,
  regra: '',
  semanaSlug: null as string | null,
  diaSemana: null as number | null,
  tempo: null as string | null,
  dataFixa: '',
  imagemUrl: '',
  ordemDestaque: 0 as number,
  grau: null as string | null,
  cor: null as string | null,
  categorias: [] as string[],
})
// Data fixa exibida como DD/MM (gravada no banco como MM-DD)
const dataFixaTexto = ref('')
const dias = ref<any[]>([])
// Quando o usuário edita o slug manualmente, para de gerar automático pelo nome.
const slugTocado = ref(false)

function onNomeInput() {
  if (!editando.value && !slugTocado.value) form.value.slug = slugify(form.value.nome)
}

const diasFiltrados = computed(() => {
  let lista = dias.value
  const q = busca.value.trim().toLowerCase()
  if (q) lista = lista.filter((d) => [d.nome, d.slug, d.nomeLiturgicoCurto].some((v) => String(v || '').toLowerCase().includes(q)))
  if (filtroTempo.value) lista = lista.filter((d) => tempoExibicao(d) === filtroTempo.value)
  if (filtroTipo.value) lista = lista.filter((d) => d.tipo === filtroTipo.value)
  if (filtroCategoria.value) lista = lista.filter((d) => parseJsonArray<string>(d.categorias).includes(filtroCategoria.value))
  return lista
})

// tempoLabel importado de constants/liturgia

async function carregar() {
  loading.value = true
  dias.value = await $fetch('/api/admin/dias')
  loading.value = false
}

function mmddParaExibicao(v: string): string {
  if (!v) return ''
  const m = v.match(/^(\d{2})-(\d{2})$/)
  return m ? `${m[2]}/${m[1]}` : v
}

function formatarDataFixa(v: string | null): string {
  return mmddParaExibicao(v || '') || '—'
}

function exibicaoParaMmdd(v: string): string {
  const m = v.match(/^(\d{2})\/(\d{2})$/)
  return m ? `${m[2]}-${m[1]}` : ''
}

function onDataFixaInput(e: Event) {
  const el = e.target as HTMLInputElement
  const digits = el.value.replace(/\D/g, '').slice(0, 4)
  const txt = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
  dataFixaTexto.value = txt
  form.value.dataFixa = exibicaoParaMmdd(txt)
}

async function abrirForm(dia?: any) {
  erroForm.value = ''; previewErro.value = false
  conteudosDia.value = []
  conteudosCarregando.value = false
  conteudoEditandoId.value = null
  conteudoNovo.value = false
  novoConteudoValor.value = {}
  if (dia) {
    editando.value = { id: dia.id }
    slugTocado.value = true
    form.value = {
      nome: dia.nome,
      nomeLiturgicoCurto: dia.nomeLiturgicoCurto || '',
      slug: dia.slug || '',
      tipo: dia.tipo || null,
      regra: dia.regra || '',
      semanaSlug: dia.semanaSlug || null,
      diaSemana: dia.diaSemana ?? null,
      tempo: dia.tempo || null,
      dataFixa: dia.dataFixa || '',
      imagemUrl: dia.imagemUrl || '',
      ordemDestaque: dia.ordemDestaque || 0,
      grau: dia.grau || null,
      cor: dia.cor || null,
      categorias: parseJsonArray<string>(dia.categorias),
    }
    formAberto.value = true
    await carregarConteudosDia(dia.id)
  } else {
    editando.value = null
    slugTocado.value = false
    form.value = {
      nome: '',
      nomeLiturgicoCurto: '',
      slug: '',
      tipo: null,
      regra: '',
      semanaSlug: null,
      diaSemana: null,
      tempo: null,
      dataFixa: '',
      imagemUrl: '',
      ordemDestaque: 0,
      grau: null,
      cor: null,
      categorias: [],
    }
    formAberto.value = true
  }
  dataFixaTexto.value = mmddParaExibicao(form.value.dataFixa || '')
}

async function carregarConteudosDia(id: number) {
  conteudosCarregando.value = true
  try {
    conteudosDia.value = await $fetch<any[]>(`/api/admin/dias/${id}/conteudos`)
  } catch {
    conteudosDia.value = []
  } finally {
    conteudosCarregando.value = false
  }
}

function tempoExibicao(d: any): string {
  if (d.semanaSlug === 'quaresma-6' || d.slug === 'domingo-de-ramos') return 'semana_santa'
  return semanaTempo(d.semanaSlug) || d.tempo || ''
}

function resumoTexto(t: string): string {
  const s = String(t || '').replace(/\s+/g, ' ').trim()
  return s.length > 180 ? `${s.slice(0, 180)}…` : s
}

function corLabel(v: string): string {
  return coresLiturgicas.find((c) => c.valor === v)?.label || v
}

function categoriasLabel(raw: string): string {
  return parseJsonArray<string>(raw).map(comumLabel).join(' · ')
}

function editarConteudoDia(c: any) {
  conteudoNovo.value = false
  conteudoEditandoId.value = c.id
}

function cancelarConteudoDia() {
  conteudoEditandoId.value = null
}

function novoConteudoDia() {
  conteudoEditandoId.value = null
  novoConteudoValor.value = {}
  conteudoNovo.value = true
}

function cancelarNovoConteudoDia() {
  conteudoNovo.value = false
  novoConteudoValor.value = {}
}

async function salvarConteudoDia(dados: any) {
  if (!editando.value || !conteudoEditandoId.value) return
  salvandoConteudo.value = true
  try {
    const atualizado = await $fetch<any>(
      `/api/admin/dias/${editando.value.id}/conteudos/${conteudoEditandoId.value}`,
      { method: 'PUT', body: dados }
    )
    const i = conteudosDia.value.findIndex((c) => c.id === atualizado.id)
    if (i >= 0) conteudosDia.value[i] = atualizado
    conteudoEditandoId.value = null
    mostrarToast('✓ Liturgia atualizada!')
  } catch (e: any) {
    mostrarToast(e?.data?.statusMessage || '✗ Erro ao salvar conteúdo', 'erro')
  } finally {
    salvandoConteudo.value = false
  }
}

async function criarConteudoDia(dados: any) {
  if (!editando.value) return
  salvandoConteudo.value = true
  try {
    const criado = await $fetch<any>(
      `/api/admin/dias/${editando.value.id}/conteudos`,
      { method: 'POST', body: dados }
    )
    conteudosDia.value.push(criado)
    conteudoNovo.value = false
    novoConteudoValor.value = {}
    mostrarToast('✓ Item de liturgia adicionado!')
  } catch (e: any) {
    mostrarToast(e?.data?.statusMessage || '✗ Erro ao adicionar conteúdo', 'erro')
  } finally {
    salvandoConteudo.value = false
  }
}

function fecharForm() { formAberto.value = false }
function onSemanaChange() {
  if (!form.value.semanaSlug) return
  const t = semanaTempo(form.value.semanaSlug)
  if (t) form.value.tempo = t
}

async function salvar() {
  if (!form.value.nome.trim()) { erroForm.value = 'O nome é obrigatório.'; return }
  if (!form.value.slug.trim()) { erroForm.value = 'O slug é obrigatório.'; return }
  salvando.value = true; erroForm.value = ''
  try {
    if (editando.value) {
      await $fetch(`/api/admin/dias/${editando.value.id}`, { method: 'PUT', body: form.value })
    } else {
      await $fetch('/api/admin/dias', { method: 'POST', body: form.value })
    }
    fecharForm()
    await carregar()
    mostrarToast('✓ Salvo com sucesso!')
  } catch (e: any) {
    mostrarToast('✗ Erro ao salvar', 'erro')
    erroForm.value = e?.data?.statusMessage || 'Erro ao salvar.'
  } finally { salvando.value = false }
}

function confirmarExcluir(dia: any) { diaParaExcluir.value = dia }

async function excluir() {
  if (!diaParaExcluir.value) return

  try {
    await $fetch(`/api/admin/dias/${diaParaExcluir.value.id}`, { method: 'DELETE' })
    diaParaExcluir.value = null
    mostrarToast('✓ Excluído com sucesso!')
  } catch (e: any) {
    mostrarToast(e?.data?.statusMessage || '✗ Erro ao excluir', 'erro')
  } finally {
    await carregar()
  }
}

onMounted(carregar)
useHead({ title: 'Dias Litúrgicos' })
</script>

<style scoped>
.page-actions { display: flex; gap: 0.5rem; align-items: center; }
.dias-page { max-width: 1000px; }
.filtros { display: flex; gap: 1rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
.filtros .form-input, .filtros .form-select { flex: 1; min-width: 180px; }
.dias-lista { display: flex; flex-direction: column; gap: 0.35rem; padding: 0.5rem; }
.dia-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
}
.dia-item-main { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 0.3rem; }
.dia-item-top { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.4rem; }
.dia-item-nome { font-size: 0.9rem; font-weight: 600; }
.dia-item-curto { font-size: 0.78rem; color: var(--text-secondary); }
.dia-item-slug { font-family: var(--font-mono, monospace); font-size: 0.68rem; color: var(--text-muted); }
.dia-item-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
.dia-item-regra { font-size: 0.74rem; color: var(--text-muted); line-height: 1.35; }
.dia-item-info { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
.dia-info { display: inline-flex; align-items: center; gap: 0.2rem; font-size: 0.68rem; color: var(--text-muted); }
.dia-item-actions { display: flex; align-items: center; gap: 0.2rem; flex-shrink: 0; }
.badge-info { display: inline-block; padding: 0.1rem 0.4rem; border-radius: 999px; background: var(--bg-hover); color: var(--text-secondary); font-size: 0.68rem; }
.badge-cor { display: inline-block; padding: 0.1rem 0.4rem; border-radius: 999px; font-size: 0.68rem; font-weight: 600; border: 1px solid var(--border-color); }
.dia-conteudos { display: flex; flex-direction: column; gap: 0.4rem; }
.dia-conteudo-item {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-secondary);
  padding: 0.5rem 0.6rem;
}
.dia-conteudo-topo { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
.dia-conteudo-titulo { font-size: 0.8rem; font-weight: 600; margin-right: 0.2rem; }
.dia-conteudo-ref { font-size: 0.72rem; color: var(--color-primary); margin-top: 0.15rem; }
.dia-conteudo-preview { font-size: 0.72rem; color: var(--text-muted); line-height: 1.35; margin-top: 0.15rem; }
.dia-conteudo-acoes { display: flex; justify-content: flex-end; margin-top: 0.35rem; }
.dia-conteudo-editor {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  border: 1px solid var(--color-primary);
  border-radius: var(--radius-sm);
  background: var(--bg-primary);
  padding: 0.6rem;
}
.dia-conteudo-editor-acoes { display: flex; justify-content: flex-end; gap: 0.4rem; margin-top: 0.2rem; }

.label-help { display: inline-flex; vertical-align: middle; margin-left: 0.3rem; color: var(--text-muted, #6b7280); cursor: help; }
.label-help :deep(svg) { width: 0.95em; height: 0.95em; }
.badge-grau { display: inline-block; padding: 0.1rem 0.45rem; border-radius: 999px; background: var(--color-primary-soft); color: var(--color-primary); font-size: 0.72rem; font-weight: 600; }
.badge-tipo { display: inline-block; padding: 0.1rem 0.45rem; border-radius: 999px; background: var(--bg-hover); color: var(--text-secondary); font-size: 0.7rem; font-weight: 600; }
.td-slug { font-family: var(--font-mono, monospace); font-size: 0.72rem; }

.imagem-preview { margin-top: 0.75rem; }
.preview-img { width: 200px; height: 200px; object-fit: cover; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: block; }
.preview-erro { font-size: 0.78rem; color: var(--color-danger); display: block; margin-top: 0.4rem; }
</style>
