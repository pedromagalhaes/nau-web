<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'
import { RUN_OUTCOMES, RISK_LEVELS, type RiskLevel, type RunOutcome } from '@/data/types'

defineProps<{ models: string[]; active: boolean }>()
const outcome = defineModel<RunOutcome | 'all'>('outcome', { required: true })
const risk = defineModel<RiskLevel | 'none' | 'all'>('risk', { required: true })
const model = defineModel<string>('model', { required: true })
const emit = defineEmits<{ reset: [] }>()
const { t } = useLocale()
</script>

<template>
  <div class="run-filters">
    <label class="run-filters__field">
      <span>{{ t.runs.filters.outcome }}</span>
      <select v-model="outcome" data-testid="filter-outcome">
        <option value="all">{{ t.runs.filters.all }}</option>
        <option v-for="value in RUN_OUTCOMES" :key="value" :value="value">
          {{ t.runs.outcomes[value] }}
        </option>
      </select>
    </label>
    <label class="run-filters__field">
      <span>{{ t.runs.filters.risk }}</span>
      <select v-model="risk" data-testid="filter-risk">
        <option value="all">{{ t.runs.filters.all }}</option>
        <option value="none">{{ t.runs.filters.noRisk }}</option>
        <option v-for="value in RISK_LEVELS" :key="value" :value="value">{{ value }}</option>
      </select>
    </label>
    <label class="run-filters__field">
      <span>{{ t.runs.filters.model }}</span>
      <select v-model="model" data-testid="filter-model">
        <option value="all">{{ t.runs.filters.all }}</option>
        <option v-for="value in models" :key="value" :value="value">{{ value }}</option>
      </select>
    </label>
    <button type="button" class="run-filters__clear" :disabled="!active" @click="emit('reset')">
      {{ t.runs.clearFilters }}
    </button>
  </div>
</template>

<style scoped>
.run-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.run-filters__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.run-filters__field select {
  min-width: 12ch;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}

.run-filters__clear {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: none;
  color: var(--color-text);
  font: inherit;
  font-size: var(--text-sm);
  cursor: pointer;
}

.run-filters__clear:disabled {
  color: var(--color-text-muted);
  cursor: default;
}

.run-filters__clear:focus-visible,
.run-filters__field select:focus-visible {
  outline: 2px solid var(--color-accent-strong);
  outline-offset: 2px;
}
</style>
