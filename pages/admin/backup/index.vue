<template>
  <div class="loading-state">Redirecionando para Configurações...</div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })
onMounted(() => {
  navigateTo('/admin/configuracoes?tab=backup', { replace: true })
})
useHead({ title: 'Configurações' })
</script>

<style scoped>
.loading-state { text-align: center; padding: 2rem; color: var(--text-muted); }
</style>
