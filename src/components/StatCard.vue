<script setup lang="ts">
defineProps<{ label: string; value: string }>()
</script>

<template>
  <div class="stat-card" data-testid="stat-card">
    <p class="stat-card__label">{{ label }}</p>
    <strong class="stat-card__value">{{ value }}</strong>
  </div>
</template>

<style scoped>
.stat-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-6);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.stat-card__label {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.stat-card__value {
  font: 700 var(--text-xl) var(--font-display);
  color: var(--color-text);
}
</style>
