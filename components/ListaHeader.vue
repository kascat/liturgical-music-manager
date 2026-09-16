<template>
  <header class="print-header no-print">
    <div class="print-head">
      <button class="btn btn-ghost icon-btn" type="button" @click="$emit('voltar')" aria-label="Voltar" title="Voltar">
        <Icon name="mdi:arrow-left" />
      </button>
      <div class="print-title">
        <input
          v-if="modoEdicao"
          :value="nome"
          type="text"
          class="form-input print-title-input"
          placeholder="Nome da lista"
          aria-label="Nome da lista"
          @input="$emit('update:nome', ($event.target as HTMLInputElement).value)"
        />
        <h1 v-else>{{ nome }}</h1>

        <div class="print-subrow">
          <span v-if="totalCantos" class="print-sub">
            {{ totalCantos }} canto{{ totalCantos > 1 ? 's' : '' }}
          </span>
          <SalvarLista
            v-if="isLoggedIn && modoEdicao"
            :nome="nome"
            :cantos-query="cantosQuery"
            @update:nome="$emit('update:nome', $event)"
          />
        </div>
      </div>
    </div>
    <div class="print-actions">
      <button
        class="btn btn-ghost btn-ghost-warning icon-btn"
        type="button"
        :aria-label="modoEdicao ? 'Fechar modo edição' : 'Editar cantos da lista'"
        :title="modoEdicao ? 'Fechar modo edição' : 'Editar cantos da lista'"
        @click="$emit('toggle-edicao')"
      >
        <Icon :name="modoEdicao ? 'mdi:check' : 'mdi:pencil-outline'" />
      </button>
      <button
        class="btn btn-ghost btn-ghost-success icon-btn"
        type="button"
        aria-label="Compartilhar lista"
        title="Compartilhar lista"
        @click="$emit('compartilhar')"
      >
        <Icon name="mdi:share-variant-outline" />
      </button>
      <button
        class="btn btn-ghost btn-ghost-primary icon-btn"
        type="button"
        :aria-label="modoVisualizacao === 'partitura' ? 'Imprimir cantos sem partitura' : 'Imprimir'"
        :title="modoVisualizacao === 'partitura' ? 'Imprimir cantos sem partitura' : 'Imprimir'"
        @click="$emit('imprimir')"
      >
        <Icon name="mdi:printer-outline" />
      </button>
      <button
        v-if="modoVisualizacao !== 'partitura'"
        class="btn btn-ghost btn-ghost-info icon-btn"
        type="button"
        aria-label="Baixar Word (.docx)"
        title="Baixar Word (.docx)"
        :disabled="exportando"
        @click="$emit('exportar')"
      >
        <Icon v-if="exportando" name="mdi:progress-clock" />
        <Icon v-else name="mdi:file-document-outline" />
      </button>
      <button
        v-else
        class="btn btn-ghost btn-ghost-info icon-btn"
        type="button"
        aria-label="Como imprimir as partituras"
        title="As partituras são impressas PDF a PDF: use o botão Imprimir (ou Abrir) em cada partitura. O botão Imprimir do topo imprime apenas os cantos sem partitura."
        @click="$emit('ajuda-partitura')"
      >
        <Icon name="mdi:help-circle-outline" />
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import SalvarLista from '~/components/SalvarLista.vue'
import type { ModoVisualizacao } from '~/types/lista'

withDefaults(defineProps<{
  nome: string
  modoEdicao: boolean
  exportando: boolean
  isLoggedIn: boolean
  cantosQuery: string
  totalCantos: number
  modoVisualizacao: ModoVisualizacao
}>(), {
  totalCantos: 0,
})

defineEmits<{
  'voltar': []
  'update:nome': [v: string]
  'toggle-edicao': []
  'compartilhar': []
  'imprimir': []
  'exportar': []
  'ajuda-partitura': []
}>()
</script>

<style scoped>
.print-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; padding: 1rem 0; }
.print-head { display: flex; align-items: center; gap: 0.5rem; min-width: 0; flex: 1; }
.print-title { min-width: 0; flex: 1; }
.print-title h1 { font-family: var(--font-display); font-size: 1.4rem; line-height: 1.2; margin: 0; overflow-wrap: anywhere; }
.print-title-input { font-family: var(--font-display); font-size: 1.3rem; padding: 0.35rem 0.6rem; }
.print-subrow { display: flex; align-items: center; flex-wrap: wrap; gap: 0.25rem 0.75rem; margin-top: 0.2rem; }
.print-sub { font-size: 0.78rem; color: var(--text-muted); white-space: nowrap; }
.print-actions { display: flex; gap: 0.25rem; flex-shrink: 0; }
.print-actions .icon-btn { font-size: 1.35rem; }

@media (max-width: 640px) {
  .print-actions { gap: 0; }
  .print-actions .icon-btn { width: 2.25rem; height: 2.25rem; font-size: 1.25rem; }
  .print-title h1 { font-size: 1.2rem; }
}
</style>
