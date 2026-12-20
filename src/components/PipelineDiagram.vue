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
  gap: var(--space-3);
  margin: 0 0 var(--space-12);
  padding: 0;
  list-style: none;
}

.diagram__step {
  padding: var(--space-3) var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-weight: 600;
}
</style>
