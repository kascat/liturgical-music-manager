<template>
  <svg
    class="imagem-cruz"
    :width="size"
    :height="size"
    viewBox="0 0 40 40"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="18" y="4" width="4" height="32" rx="2" fill="currentColor" />
    <rect x="8" y="10" width="24" height="4" rx="2" fill="currentColor" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 48 })
</script>
