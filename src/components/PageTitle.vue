<script setup lang="ts">
// The library's SectionHeading renders an h2; every page needs its own h1.
defineProps<{ title: string }>()
</script>

<template>
  <h1 class="page-title">{{ title }}</h1>
</template>

<style scoped>
.page-title {
  margin: 0 0 var(--space-12);
  font: 700 var(--text-2xl) / 1.2 var(--font-display);
  letter-spacing: -0.02em;
  color: var(--color-text);
}
</style>
