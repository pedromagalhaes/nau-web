<script setup lang="ts">
import type { StatusTone } from '@/data/status'

defineProps<{ label: string; value: string; tone?: StatusTone }>()
</script>

<template>
  <div class="stat-card" data-testid="stat-card" :data-tone="tone">
    <slot />
    <div>
      <p class="stat-card__label">{{ label }}</p>
      <strong class="stat-card__value">{{ value }}</strong>
    </div>
  </div>
</template>

<style scoped>
.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  font-variant-numeric: tabular-nums;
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
.stat-card :slotted(svg) {
  box-sizing: content-box;
  padding: var(--space-2);
  color: var(--color-attention);
  background: var(--color-attention-subtle);
  border-radius: var(--radius-md);
}
@media (max-width: 760px) {
  .stat-card {
    padding: var(--space-3);
  }
  .stat-card div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    flex: 1;
  }
  .stat-card__value {
    font-size: var(--text-lg);
    white-space: nowrap;
  }
}
</style>
