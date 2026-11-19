<template>
  <div class="dias-page">
    <div class="page-header">
      <h1>Dias Litúrgicos</h1>
      <div class="page-actions">
        <button class="btn btn-ghost btn-ghost-success icon-btn" aria-label="Novo dia" title="Novo dia" @click="abrirForm()"><Icon name="mdi:plus" /></button>
      </div>
    </div>

    <div class="filtros card">
      <input v-model="busca" type="search" class="form-input" placeholder="Buscar por nome..." />
      <select v-model="filtroTempo" class="form-select">
        <option value="">Todos os tempos</option>
        <option v-for="t in tempos" :key="t.valor" :value="t.valor">{{ t.label }}</option>
      </select>
    </div>

    <div v-if="loading" class="loading-state">Carregando...</div>
    <div v-else class="dias-tabela card data-table">
      <table>
        <thead>
        <tr>
          <th>Nome</th><th>Tipo</th><th>Tempo</th><th>Data fixa</th><th>Prioridade</th><th>Grau</th><th>Ações</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="dia in diasFiltrados" :key="dia.id">
          <td class="td-nome">
            <div>{{ dia.nome }}</div>
            <div v-if="dia.slug" class="td-info td-slug">{{ dia.slug }}</div>
            <div v-if="dia.semanaSlug" class="td-info">{{ semanaLabel(dia.semanaSlug) }}</div>
            <div v-if="dia.regra" class="td-info">{{ dia.regra }}</div>
          </td>
          <td class="td-meta">
            <span v-if="dia.tipo" class="badge-tipo">{{ tipoDiaLabel(dia.tipo) }}</span>
            <span v-else>—</span>
          </td>
          <td>
              <span v-if="semanaTempo(dia.semanaSlug) || dia.tempo" :class="`tempo-badge tempo-${semanaTempo(dia.semanaSlug) || dia.tempo}`">
                {{ tempoLabel(semanaTempo(dia.semanaSlug) || dia.tempo || '') }}
              </span>
          </td>
          <td class="td-meta">{{ dia.dataFixa ? formatarDataFixa(dia.dataFixa) : '—' }}</td>
          <td>
            <span v-if="dia.ordemDestaque > 0" class="badge-destaque">{{ prioridadeLabel(dia.ordemDestaque) }}</span>
            <span v-else>—</span>
          </td>
          <td class="td-meta">
            <span v-if="dia.grau" class="badge-grau">{{ dia.grau }}</span>
            <span v-else>—</span>
          </td>
          <td>
            <div class="td-acoes">
              <button class="btn-icon" title="Editar" @click="abrirForm(dia)"><Icon name="mdi:pencil-outline" /></button>
              <button class="btn-icon btn-icon-danger" title="Excluir" @click="confirmarExcluir(dia)"><Icon name="mdi:delete-outline" /></button>
            </div>
          </td>
        </tr>
        </tbody>
      </table>
      <div v-if="diasFiltrados.length === 0" class="empty-table">Nenhum dia encontrado.</div>
    </div>

    <!-- Modal form -->
    <BaseModal
      v-if="formAberto"
      :title="editando ? 'Editar dia' : 'Novo dia litúrgico'"
      large
      :xlarge="!!editando"
      @close="fecharForm"
    >
      <div class="form-group">
        <label class="form-label">Nome *</label>
        <input v-model="form.nome" type="text" class="form-input" placeholder="Ex: Assunção de Nossa Senhora" @input="onNomeInput" />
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
          <span class="label-help" title="Marcador curto da regra do dia (ex.: 'data-fixa', 'pascoa-46', 'vigilia-solenidade'). É só documentação — não é usado pelo sistema em tempo de execução."><Icon name="mdi:help-circle-outline" /></span>
        </label>
        <input v-model="form.regra" type="text" class="form-input" placeholder="Ex: data-fixa, pascoa-46, vigilia-solenidade" />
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
          <p class="field-hint">Preencher apenas quando não houver semana.</p>
          <select v-model="form.tempo" class="form-select" :disabled="!!form.semanaSlug">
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

      <!-- Conteúdo litúrgico -->
      <div class="conteudo-secao">
        <div class="conteudo-cab">
          <span class="secao-label">Conteúdo litúrgico</span>
          <button v-if="editando" type="button" class="btn btn-ghost btn-ghost-primary btn-sm" @click="adicionarConteudo">
            <Icon name="mdi:plus" /> Item
          </button>
        </div>
        <p v-if="!editando" class="field-hint">Salve o dia para começar a cadastrar o conteúdo.</p>

        <template v-else>
          <div class="conteudo-abas">
            <button
              v-for="aba in abasConteudo"
              :key="aba.key"
              type="button"
              class="conteudo-aba"
              :class="{ ativa: abaConteudo === aba.key }"
              @click="abaConteudo = aba.key"
            >{{ aba.label }}</button>
          </div>

          <div v-if="conteudoCarregando" class="loading-state">Carregando conteúdo...</div>
          <template v-else>
            <div v-if="!itensDaAba.length" class="conteudo-vazio">Nenhum item nesta aba.</div>
            <div v-for="(item, idx) in itensDaAba" :key="idx" class="conteudo-item">
              <div class="conteudo-item-top">
                <select v-model="item.tipo" class="form-select">
                  <option v-for="t in tiposConteudo" :key="t.valor" :value="t.valor">{{ t.label }}</option>
                </select>
                <input v-model.number="item.ordem" type="number" min="0" class="form-input conteudo-ordem" title="Ordem (1ª/2ª leitura, nº do salmo)" />
                <input v-model="item.variante" type="text" class="form-input conteudo-variante" placeholder="variante (longa/breve)" />
                <button type="button" class="btn-icon btn-icon-danger" title="Remover" @click="removerConteudo(item)">
                  <Icon name="mdi:delete-outline" />
                </button>
              </div>
              <input v-model="item.referencia" type="text" class="form-input" placeholder="Referência (ex: Jr 20,10-13)" />
              <input v-model="item.titulo" type="text" class="form-input" placeholder="Título (ex: Leitura do Profeta Jeremias)" />
              <input v-if="item.tipo === 'salmo'" v-model="item.refrao" type="text" class="form-input" placeholder="Refrão do salmo" />
              <AutoTextarea v-model="item.texto" :rows="3" placeholder="Texto completo" />
            </div>
          </template>
        </template>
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
import { TEMPOS as tempos, tempoLabel, PRIORIDADES_LITURGICAS as prioridadesLiturgicas, prioridadeLabel, GRAUS as graus, CORES_LITURGICAS as coresLiturgicas, SEMANAS as semanas, semanaLabel, semanaTempo, TIPOS_DIA as tiposDia, tipoDiaLabel } from '~/constants/liturgia'
import { slugify } from '~/utils/slug'
definePageMeta({ layout: 'admin' })

const loading = ref(true)
const busca = ref('')
const filtroTempo = ref('')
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

const form = ref({ nome: '', slug: '', tipo: null as string | null, regra: '', semanaSlug: null as string | null, diaSemana: null as number | null, tempo: null as string | null, dataFixa: '', imagemUrl: '', ordemDestaque: 0 as number, grau: null as string | null, cor: null as string | null })
// Data fixa exibida como DD/MM (gravada no banco como MM-DD)
const dataFixaTexto = ref('')
const dias = ref<any[]>([])
// Quando o usuário edita o slug manualmente, para de gerar automático pelo nome.
const slugTocado = ref(false)

// ── Conteúdo litúrgico (tabela DiaConteudo) ──
const tiposConteudo = [
  { valor: 'leitura', label: 'Leitura' },
  { valor: 'salmo', label: 'Salmo' },
  { valor: 'evangelho', label: 'Evangelho' },
  { valor: 'aclamacao', label: 'Aclamação' },
  { valor: 'sequencia', label: 'Sequência' },
  { valor: 'antifona_entrada', label: 'Antífona de entrada' },
  { valor: 'antifona_ofertorio', label: 'Antífona do ofertório' },
  { valor: 'antifona_comunhao', label: 'Antífona da comunhão' },
  { valor: 'coleta', label: 'Oração coleta' },
  { valor: 'sobre_oferendas', label: 'Sobre as oferendas' },
  { valor: 'apos_comunhao', label: 'Depois da comunhão' },
  { valor: 'extra', label: 'Extra' },
]
const conteudoItens = ref<any[]>([])
const conteudoCarregando = ref(false)
const abaConteudo = ref('*')

const abasConteudo = computed(() => {
  const abas: { key: string; label: string }[] = [{ key: '*', label: 'Único' }]
  const temABC = conteudoItens.value.some((i) => ['A', 'B', 'C'].includes(i.ciclo))
  if ((form.value.diaSemana === 0 && !form.value.grau) || temABC) {
    abas.push({ key: 'A', label: 'Ciclo A' }, { key: 'B', label: 'Ciclo B' }, { key: 'C', label: 'Ciclo C' })
  }
  const ds = form.value.diaSemana
  const temFerial = conteudoItens.value.some((i) => ['I', 'II'].includes(i.ferial))
  if ((ds != null && ds >= 1 && ds <= 6 && !form.value.grau) || temFerial) {
    abas.push({ key: 'I', label: 'Ferial I (ímpar)' }, { key: 'II', label: 'Ferial II (par)' })
  }
  return abas
})

watch(abasConteudo, (abas) => {
  if (!abas.some((a) => a.key === abaConteudo.value)) abaConteudo.value = '*'
})

const itensDaAba = computed(() =>
  conteudoItens.value.filter((i) => {
    if (abaConteudo.value === '*') return i.ciclo === '*' && i.ferial === '*'
    if (['A', 'B', 'C'].includes(abaConteudo.value)) return i.ciclo === abaConteudo.value
    return i.ferial === abaConteudo.value
  })
)

function adicionarConteudo() {
  const item: any = { tipo: 'leitura', ordem: 1, variante: '', referencia: '', titulo: '', refrao: '', texto: '', ciclo: '*', ferial: '*' }
  if (['A', 'B', 'C'].includes(abaConteudo.value)) item.ciclo = abaConteudo.value
  else if (['I', 'II'].includes(abaConteudo.value)) item.ferial = abaConteudo.value
  conteudoItens.value.push(item)
}

function removerConteudo(item: any) {
  const i = conteudoItens.value.indexOf(item)
  if (i >= 0) conteudoItens.value.splice(i, 1)
}

async function carregarConteudo(diaId: number) {
  conteudoCarregando.value = true
  try {
    const r: any = await $fetch('/api/admin/dia-conteudo', { query: { diaId } })
    conteudoItens.value = (r.items || []).map((it: any) => ({
      tipo: it.tipo,
      ordem: it.ordem ?? 0,
      variante: it.variante || '',
      referencia: it.referencia || '',
      titulo: it.titulo || '',
      refrao: it.refrao || '',
      texto: it.texto || '',
      ciclo: it.ciclo || '*',
      ferial: it.ferial || '*',
    }))
  } catch {
    conteudoItens.value = []
  } finally {
    conteudoCarregando.value = false
  }
}

function onNomeInput() {
  if (!editando.value && !slugTocado.value) form.value.slug = slugify(form.value.nome)
}

const diasFiltrados = computed(() => {
  let lista = dias.value
  if (busca.value) lista = lista.filter((d) => d.nome.toLowerCase().includes(busca.value.toLowerCase()))
  if (filtroTempo.value) lista = lista.filter((d) => (semanaTempo(d.semanaSlug) || d.tempo) === filtroTempo.value)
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

function abrirForm(dia?: any) {
  erroForm.value = ''; previewErro.value = false
  abaConteudo.value = '*'
  conteudoItens.value = []
  if (dia) {
    editando.value = { id: dia.id }
    slugTocado.value = true
    form.value = { nome: dia.nome, slug: dia.slug || '', tipo: dia.tipo || null, regra: dia.regra || '', semanaSlug: dia.semanaSlug || null, diaSemana: dia.diaSemana ?? null, tempo: dia.tempo || null, dataFixa: dia.dataFixa || '', imagemUrl: dia.imagemUrl || '', ordemDestaque: dia.ordemDestaque || 0, grau: dia.grau || null, cor: dia.cor || null }
  } else {
    editando.value = null
    slugTocado.value = false
    form.value = { nome: '', slug: '', tipo: null, regra: '', semanaSlug: null, diaSemana: null, tempo: null, dataFixa: '', imagemUrl: '', ordemDestaque: 0, grau: null, cor: null }
  }
  dataFixaTexto.value = mmddParaExibicao(form.value.dataFixa || '')
  if (dia?.id) carregarConteudo(dia.id)
  formAberto.value = true
}

function fecharForm() { formAberto.value = false }
function onSemanaChange() { if (form.value.semanaSlug) form.value.tempo = null }

async function salvar() {
  if (!form.value.nome.trim()) { erroForm.value = 'O nome é obrigatório.'; return }
  if (!form.value.slug.trim()) { erroForm.value = 'O slug é obrigatório.'; return }
  salvando.value = true; erroForm.value = ''
  try {
    let diaId = editando.value?.id
    if (editando.value) {
      await $fetch(`/api/admin/dias/${editando.value.id}`, { method: 'PUT', body: form.value })
    } else {
      const criado: any = await $fetch('/api/admin/dias', { method: 'POST', body: form.value })
      diaId = criado?.id
    }
    if (diaId) {
      await $fetch('/api/admin/dia-conteudo', { method: 'PUT', body: { diaId, items: conteudoItens.value } })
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
.dias-tabela { min-width: 580px; }

.label-help { display: inline-flex; vertical-align: middle; margin-left: 0.3rem; color: var(--text-muted, #6b7280); cursor: help; }
.label-help :deep(svg) { width: 0.95em; height: 0.95em; }
.badge-grau { display: inline-block; padding: 0.1rem 0.45rem; border-radius: 999px; background: var(--color-primary-soft); color: var(--color-primary); font-size: 0.72rem; font-weight: 600; }
.badge-tipo { display: inline-block; padding: 0.1rem 0.45rem; border-radius: 999px; background: var(--bg-hover); color: var(--text-secondary); font-size: 0.7rem; font-weight: 600; }
.td-slug { font-family: var(--font-mono, monospace); font-size: 0.72rem; }

.imagem-preview { margin-top: 0.75rem; }
.preview-img { width: 200px; height: 200px; object-fit: cover; border-radius: var(--radius-md); border: 1px solid var(--border-color); display: block; }
.preview-erro { font-size: 0.78rem; color: var(--color-danger); display: block; margin-top: 0.4rem; }

/* Conteúdo litúrgico */
.conteudo-secao { margin-top: 1.25rem; border-top: 1px solid var(--border-color); padding-top: 1rem; }
.conteudo-cab { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.6rem; }
.conteudo-cab .secao-label { font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-primary); }
.conteudo-abas { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 0.75rem; }
.conteudo-aba { border: 1px solid var(--border-color); background: var(--bg-secondary); color: var(--text-secondary); border-radius: 999px; padding: 0.25rem 0.7rem; font-size: 0.75rem; cursor: pointer; }
.conteudo-aba.ativa { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
.conteudo-vazio { font-size: 0.8rem; color: var(--text-muted); font-style: italic; padding: 0.25rem 0; }
.conteudo-item { border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.6rem; margin-bottom: 0.6rem; background: var(--bg-secondary); display: flex; flex-direction: column; gap: 0.4rem; }
.conteudo-item-top { display: flex; gap: 0.4rem; align-items: center; }
.conteudo-item-top .form-select { flex: 1; }
.conteudo-ordem { width: 4.5rem; }
.conteudo-variante { width: 9rem; }
</style>
