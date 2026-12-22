<script setup lang="ts">
import { computed, toRef } from 'vue'
import PageBand from '@/components/PageBand.vue'
import CapturedAt from '@/components/CapturedAt.vue'
import RunSummary from '@/components/RunSummary.vue'
import StatCard from '@/components/StatCard.vue'
import RunFilters from '@/components/RunFilters.vue'
import RunsTable from '@/components/RunsTable.vue'
import { useLocale } from '@/composables/useLocale'
import { useRunFilters, type RunSortKey } from '@/composables/useRunFilters'
import { useSiteData } from '@/composables/useSiteData'
import { formatShare, formatUsd } from '@/data/format'
import { headlineStats, realModels, realRuns } from '@/data/stats'
import { mergedShareTone } from '@/data/status'

const data = useSiteData()
const { locale, t } = useLocale()

const headline = computed(() => headlineStats(data.runs))
const real = computed(() => realRuns(data.runs))
const hasExamples = computed(() => data.runs.some((run) => run.demo))
const hasRealRuns = computed(() => real.value.length > 0)
const modelsLine = computed(() =>
  t.value.runs.models.replace('{models}', realModels(data.runs).join(', ')),
)
const latestRun = computed(() =>
  real.value.reduce<(typeof data.runs)[number] | undefined>(
    (latest, run) => (!latest || run.createdAt > latest.createdAt ? run : latest),
    undefined,
  ),
)
const stats = computed(() => [
  { label: t.value.runs.stats.tickets, value: String(headline.value.tickets ?? '-') },
  {
    label: t.value.runs.stats.averageCost,
    value: formatUsd(headline.value.averageCostUsd, locale.value),
  },
  {
    label: t.value.runs.stats.merged,
    value: formatShare(headline.value.mergedShare, locale.value),
    tone: mergedShareTone(headline.value.mergedShare),
  },
])

const { outcome, risk, model, sort, direction, visible, models, reset } = useRunFilters(
  toRef(data, 'runs'),
)

const active = computed(
  () => outcome.value !== 'all' || risk.value !== 'all' || model.value !== 'all',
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
    <PageBand :title="t.runs.title" :intro="t.runs.intro">
      <div class="runs__stats">
        <StatCard
          v-for="stat in stats"
          :key="stat.label"
          :label="stat.label"
          :value="stat.value"
          :tone="stat.tone"
        />
      </div>
      <template v-if="hasRealRuns">
        <p class="runs__note" data-testid="models">{{ modelsLine }}</p>
        <p v-if="hasExamples" class="runs__note" data-testid="stats-note">{{ t.runs.statsNote }}</p>
      </template>
      <p v-else class="runs__note" data-testid="no-real-runs">{{ t.runs.noRealRuns }}</p>
    </PageBand>

    <section v-if="latestRun" class="runs__latest" data-testid="latest-run">
      <h2 class="runs__heading">{{ t.runs.latestRun }}</h2>
      <RunSummary :run="latestRun" />
    </section>

    <RunFilters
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
.runs__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: var(--space-4);
  margin-top: var(--space-8);
}

.runs__note {
  margin: var(--space-3) 0 0;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.runs__latest {
  margin-bottom: var(--space-12);
}

.runs__heading {
  margin: 0 0 var(--space-4);
  font: 600 var(--text-lg) var(--font-sans);
  color: var(--color-text);
}

.runs__empty {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
