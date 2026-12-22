<script setup lang="ts">
import type { StatusTone } from '@/data/status'

defineProps<{ label: string; value: string; tone?: StatusTone }>()
</script>

<template>
  <div class="stat-card" data-testid="stat-card" :data-tone="tone">
    <p class="stat-card__label">{{ label }}</p>
    <strong class="stat-card__value">{{ value }}</strong>
  </div>
</template>

<style scoped>
.stat-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.stat-card__label {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.stat-card__value {
  font: 600 var(--text-xl) var(--font-sans);
  color: var(--color-text);
}

.stat-card[data-tone='success'] .stat-card__value {
  color: var(--color-success);
}

.stat-card[data-tone='attention'] .stat-card__value {
  color: var(--color-attention);
}
</style>
