<script setup lang="ts">
import { FilterField } from '@pedromagalhaes/nau-lib-ui'
import { useTemplateRef } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { RUN_OUTCOMES, RISK_LEVELS, type RiskLevel, type RunOutcome } from '@/data/types'

defineProps<{ models: string[]; targetRepos: string[]; active: boolean }>()
const search = defineModel<string>('search', { required: true })
const outcome = defineModel<RunOutcome | 'all'>('outcome', { required: true })
const risk = defineModel<RiskLevel | 'none' | 'all'>('risk', { required: true })
const model = defineModel<string>('model', { required: true })
const targetRepo = defineModel<string>('target-repo', { default: 'all' })
const emit = defineEmits<{ reset: [] }>()
const searchInput = useTemplateRef<HTMLInputElement>('searchInput')
const { t } = useLocale()

function focusSearch() {
  searchInput.value?.focus()
}

defineExpose({ focusSearch })

function onReset() {
  emit('reset')
  focusSearch()
}
</script>

<template>
  <div class="run-filters">
    <FilterField class="run-filters__field" :label="t.runs.search">
      <input ref="searchInput" v-model="search" type="search" data-testid="search" />
    </FilterField>
    <FilterField class="run-filters__field" :label="t.runs.filters.outcome">
      <select v-model="outcome" data-testid="filter-outcome">
        <option value="all">{{ t.runs.filters.all }}</option>
        <option v-for="value in RUN_OUTCOMES" :key="value" :value="value">
          {{ t.runs.outcomes[value] }}
        </option>
      </select>
    </FilterField>
    <FilterField class="run-filters__field" :label="t.runs.filters.risk">
      <select v-model="risk" data-testid="filter-risk">
        <option value="all">{{ t.runs.filters.all }}</option>
        <option value="none">{{ t.runs.filters.noRisk }}</option>
        <option v-for="value in RISK_LEVELS" :key="value" :value="value">{{ value }}</option>
      </select>
    </FilterField>
    <FilterField class="run-filters__field" :label="t.runs.filters.model">
      <select v-model="model" data-testid="filter-model">
        <option value="all">{{ t.runs.filters.all }}</option>
        <option v-for="value in models" :key="value" :value="value">{{ value }}</option>
      </select>
    </FilterField>
    <FilterField class="run-filters__field" :label="t.run.target">
      <select v-model="targetRepo" data-testid="filter-target-repo">
        <option value="all">{{ t.runs.filters.all }}</option>
        <option v-for="value in targetRepos" :key="value" :value="value">{{ value }}</option>
      </select>
    </FilterField>
    <button type="button" class="run-filters__clear" :disabled="!active" @click="onReset">
      {{ t.runs.clearFilters }}
    </button>
  </div>
</template>

<style scoped>
.run-filters {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) repeat(3, minmax(0, 1fr)) auto;
  margin-top: var(--space-4);
  align-items: flex-end;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.run-filters__clear {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  min-height: var(--space-12);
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

.run-filters__clear:focus-visible {
  outline: 2px solid var(--color-accent-strong);
  outline-offset: 2px;
}
.run-filters__clear:enabled {
  border-color: var(--color-accent);
  color: var(--color-accent-strong);
}
@media (max-width: 960px) {
  .run-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3);
  }
  .run-filters__field:first-child,
  .run-filters__field:nth-child(4),
  .run-filters__field:nth-child(5),
  .run-filters__field:last-of-type {
    grid-column: 1/-1;
  }
  .run-filters__clear {
    grid-column: 1/-1;
  }
}
</style>
