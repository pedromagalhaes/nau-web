<script setup lang="ts">
defineProps<{ steps: string[]; label: string }>()
</script>

<template>
  <ol class="diagram" data-testid="pipeline-diagram" :aria-label="label">
    <li v-for="step in steps" :key="step" class="diagram__step">{{ step }}</li>
  </ol>
</template>

<style scoped>
.diagram {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: var(--space-6) 0 0;
  padding: 0;
  list-style: none;
}

.diagram__step {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  color: var(--color-text);
  font-size: var(--text-sm);
}
</style>
