<script setup lang="ts">
import { SegmentedControl } from '@pedromagalhaes/nau-lib-ui'
import { computed, onMounted, onUnmounted, toRef, useTemplateRef } from 'vue'
import CapturedAt from '@/components/CapturedAt.vue'
import RunFilters from '@/components/RunFilters.vue'
import RunsTable from '@/components/RunsTable.vue'
import { useLocale } from '@/composables/useLocale'
import { scopes, useRunFilters, type RunSortKey } from '@/composables/useRunFilters'
import { useSiteData } from '@/composables/useSiteData'
import { formatCount, formatUsd } from '@/data/format'

const data = useSiteData()
const { locale, t } = useLocale()
const filters = useTemplateRef<{ focusSearch: () => void }>('filters')

const hasExamples = computed(() => data.runs.some((run) => run.demo))
const hasRealRuns = computed(() => data.runs.some((run) => !run.demo))

const {
  outcome,
  risk,
  model,
  targetRepo,
  sort,
  direction,
  visible,
  scope,
  search,
  models,
  targetRepos,
  reset,
} = useRunFilters(toRef(data, 'runs'))

const options = computed(() =>
  scopes.map((value) => ({
    value,
    label: value === 'all' ? t.value.runs.filters.all : t.value.runs[value],
  })),
)
const count = computed(() =>
  t.value.runs.count
    .replace('{shown}', formatCount(visible.value.length, locale.value))
    .replace('{total}', formatCount(data.runs.length, locale.value)),
)
const costSummaryLabels = computed(() =>
  locale.value === 'pt'
    ? {
        title: 'Resumo de custos',
        total: 'Custo conhecido total',
        average: 'Custo médio conhecido',
        coverage: '{known} de {total} execuções visíveis têm custo registado',
      }
    : {
        title: 'Cost summary',
        total: 'Total known cost',
        average: 'Average known cost',
        coverage: '{known} of {total} visible runs have a recorded cost',
      },
)
const costSummary = computed(() => {
  const knownCosts = visible.value.filter((run) => run.costUsd !== null)
  const knownCount = knownCosts.length
  const totalKnownCost = knownCosts.reduce((sum, run) => sum + (run.costUsd ?? 0), 0)
  return {
    total: knownCount === 0 ? t.value.common.notRecorded : formatUsd(totalKnownCost, locale.value),
    average:
      knownCount === 0
        ? t.value.common.notRecorded
        : formatUsd(totalKnownCost / knownCount, locale.value),
    coverage: costSummaryLabels.value.coverage
      .replace('{known}', formatCount(knownCount, locale.value))
      .replace('{total}', formatCount(visible.value.length, locale.value)),
  }
})
const active = computed(
  () =>
    search.value !== '' ||
    scope.value !== 'all' ||
    outcome.value !== 'all' ||
    risk.value !== 'all' ||
    model.value !== 'all' ||
    targetRepo.value !== 'all',
)

function onSort(key: RunSortKey) {
  if (sort.value === key) {
    direction.value = direction.value === 'asc' ? 'desc' : 'asc'
    return
  }
  sort.value = key
  direction.value = 'desc'
}

function isTypingInField(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true
  }
  return target.isContentEditable
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
    return
  }
  if (isTypingInField(event.target)) {
    return
  }
  event.preventDefault()
  filters.value?.focusSearch()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section class="page">
    <div class="heading">
      <h1>{{ t.runs.history }}</h1>
      <span role="status">{{ count }}</span>
    </div>
    <SegmentedControl
      v-if="hasExamples && hasRealRuns"
      v-model="scope"
      class="scope"
      :label="t.runs.scope"
      :options="options"
    />
    <RunFilters
      ref="filters"
      v-model:search="search"
      v-model:outcome="outcome"
      v-model:risk="risk"
      v-model:model="model"
      v-model:target-repo="targetRepo"
      :models="models"
      :target-repos="targetRepos"
      :active="active"
      @reset="reset"
    />

    <section v-if="visible.length > 0" class="cost-summary" :aria-label="costSummaryLabels.title">
      <div>
        <span>{{ costSummaryLabels.total }}</span>
        <strong>{{ costSummary.total }}</strong>
      </div>
      <div>
        <span>{{ costSummaryLabels.average }}</span>
        <strong>{{ costSummary.average }}</strong>
      </div>
      <p>{{ costSummary.coverage }}</p>
    </section>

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
  margin-top: var(--space-4);
}
.cost-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  margin-top: var(--space-4);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}
.cost-summary div {
  display: grid;
  gap: var(--space-1);
}
.cost-summary span,
.cost-summary p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
.cost-summary strong {
  font-size: var(--text-xl);
  line-height: 1.1;
}
.cost-summary p {
  grid-column: 1/-1;
}
.runs__empty {
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  text-align: center;
  padding: var(--space-8);
}
@media (max-width: 600px) {
  .cost-summary {
    grid-template-columns: 1fr;
  }
}
</style>
