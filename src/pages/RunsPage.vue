<script setup lang="ts">
import { computed, toRef } from 'vue'
import CapturedAt from '@/components/CapturedAt.vue'
import RunFilters from '@/components/RunFilters.vue'
import RunsTable from '@/components/RunsTable.vue'
import { useLocale } from '@/composables/useLocale'
import { scopes, useRunFilters, type RunSortKey } from '@/composables/useRunFilters'
import { useSiteData } from '@/composables/useSiteData'
import { formatCount } from '@/data/format'

const data = useSiteData()
const { locale, t } = useLocale()

const hasExamples = computed(() => data.runs.some((run) => run.demo))
const hasRealRuns = computed(() => data.runs.some((run) => !run.demo))

const { outcome, risk, model, sort, direction, visible, scope, search, models, reset } =
  useRunFilters(toRef(data, 'runs'))

const count = computed(() =>
  t.value.runs.count
    .replace('{shown}', formatCount(visible.value.length, locale.value))
    .replace('{total}', formatCount(data.runs.length, locale.value)),
)
const active = computed(
  () =>
    search.value !== '' ||
    scope.value !== 'all' ||
    outcome.value !== 'all' ||
    risk.value !== 'all' ||
    model.value !== 'all',
)

function onSort(key: RunSortKey) {
  if (sort.value === key) {
    direction.value = direction.value === 'asc' ? 'desc' : 'asc'
    return
  }
  sort.value = key
  direction.value = 'desc'
}
</script>

<template>
  <section class="page">
    <div class="heading">
      <h1>{{ t.runs.history }}</h1>
      <span role="status">{{ count }}</span>
    </div>
    <div v-if="hasExamples && hasRealRuns" role="group" :aria-label="t.runs.scope" class="scope">
      <button
        v-for="key in scopes"
        :key="key"
        type="button"
        :aria-pressed="scope === key"
        @click="scope = key"
      >
        {{ key === 'all' ? t.runs.filters.all : t.runs[key] }}
      </button>
    </div>
    <RunFilters
      v-model:search="search"
      v-model:outcome="outcome"
      v-model:risk="risk"
      v-model:model="model"
      :models="models"
      :active="active"
      @reset="reset"
    />

    <p v-if="visible.length === 0" class="runs__empty">{{ t.runs.empty }}</p>
    <RunsTable v-else :runs="visible" :sort="sort" :direction="direction" @sort="onSort" />
    <CapturedAt :iso="data.capturedAt" />
  </section>
</template>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  flex-wrap: wrap;
}
h1 {
  margin: 0;
  font: 600 var(--text-2xl)/1.2 var(--font-display);
  letter-spacing: -0.025em;
}
.heading span,
.runs__empty {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
.heading span {
  font-family: var(--font-mono);
  overflow-wrap: anywhere;
}
.scope {
  display: inline-flex;
  gap: var(--space-1);
  padding: var(--space-1);
  margin-top: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}
.scope button {
  font: 600 var(--text-sm) var(--font-sans);
  background: transparent;
  color: var(--color-text-muted);
  border: 0;
  border-radius: var(--radius-sm);
  padding: var(--space-2) var(--space-4);
  cursor: pointer;
}
.scope button:hover {
  color: var(--color-text);
}
.scope button[aria-pressed='true'] {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
.runs__empty {
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  text-align: center;
  padding: var(--space-8);
}
@media (max-width: 760px) {
  .scope button {
    padding-inline: var(--space-2);
  }
}
</style>
