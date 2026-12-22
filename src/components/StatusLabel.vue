<script setup lang="ts">
import type { StatusTone } from '@/data/status'

defineProps<{ tone: StatusTone; text: string }>()
</script>

<template>
  <span class="status-label" :data-tone="tone" data-testid="status-label">{{ text }}</span>
</template>

<style scoped>
.status-label {
  display: inline-block;
  padding: 0 var(--space-2);
  border-radius: var(--radius-pill);
  font-size: var(--text-sm);
  font-weight: 500;
  white-space: nowrap;
}

.status-label[data-tone='success'] {
  background: var(--color-success-subtle);
  color: var(--color-success);
}

.status-label[data-tone='accent'] {
  background: var(--color-accent-wash);
  color: var(--color-accent);
}

.status-label[data-tone='attention'] {
  background: var(--color-attention-subtle);
  color: var(--color-attention);
}

.status-label[data-tone='severe'] {
  background: var(--color-severe-subtle);
  color: var(--color-severe);
}

.status-label[data-tone='danger'] {
  background: var(--color-danger-subtle);
  color: var(--color-danger);
}

.status-label[data-tone='neutral'] {
  background: var(--color-neutral-subtle);
  color: var(--color-neutral);
}
</style>
