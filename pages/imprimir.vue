<script setup lang="ts">
// Rota antiga: redireciona para /lista preservando a query (compatibilidade de links).
const route = useRoute()
await navigateTo({ path: '/lista', query: route.query }, { redirectCode: 301 })
</script>
