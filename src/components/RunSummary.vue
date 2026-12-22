<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import StatusLabel from './StatusLabel.vue'
import { useLocale } from '@/composables/useLocale'
import { formatDate, formatUsd } from '@/data/format'
import { outcomeTone } from '@/data/status'
import type { RunEntry } from '@/data/types'

const props = defineProps<{ run: RunEntry }>()
const { locale, t } = useLocale()

const outcome = computed(() => t.value.runs.outcomes[props.run.outcome])
const details = computed(
  () =>
    `${t.value.run.sources[props.run.issue.source]} · ${props.run.targetRepo} · ${props.run.model} · ${formatUsd(props.run.costUsd, locale.value)} · ${formatDate(props.run.createdAt, locale.value)}`,
)
</script>

<template>
  <RouterLink
    :to="{ name: 'run', params: { id: run.id } }"
    class="run-summary"
    data-testid="run-summary"
  >
    <span class="run-summary__outcome"
      ><StatusLabel :tone="outcomeTone(run.outcome)" :text="outcome"
    /></span>
    <strong class="run-summary__title">{{ run.issue.title }}</strong>
    <span class="run-summary__details">{{ details }}</span>
  </RouterLink>
</template>

<style scoped>
.run-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  text-decoration: none;
  transition: background var(--transition);
}

.run-summary:hover {
  background: var(--color-surface-raised);
}

.run-summary__outcome {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.run-summary__title {
  font: 600 var(--text-lg) var(--font-sans);
}

.run-summary__details {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
</style>
