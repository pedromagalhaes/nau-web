<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton } from '@pedromagalhaes/nau-lib-ui'
import CapturedAt from '@/components/CapturedAt.vue'
import RunSummary from '@/components/RunSummary.vue'
import StatCard from '@/components/StatCard.vue'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { SANDBOX_REPO_URL } from '@/config/links'
import { formatShare, formatUsd } from '@/data/format'
import { headlineStats } from '@/data/stats'

const data = useSiteData()
const { locale, t } = useLocale()

const headline = computed(() => headlineStats(data.runs, data.productionModel))
const hasProductionRuns = computed(() =>
  data.runs.some((run) => run.model === data.productionModel),
)
const latestRun = computed(() => data.runs[0])

const stats = computed(() => [
  { label: t.value.home.stats.tickets, value: String(headline.value.tickets ?? '-') },
  {
    label: t.value.home.stats.averageCost,
    value: formatUsd(headline.value.averageCostUsd, locale.value),
  },
  {
    label: t.value.home.stats.merged,
    value: formatShare(headline.value.mergedShare, locale.value),
  },
])
</script>

<template>
  <section class="home">
    <div class="home__hero">
      <h1 class="home__title">{{ t.home.pitch }}</h1>
      <p class="home__intro">{{ t.home.intro }}</p>
      <div class="home__actions">
        <BaseButton href="#/runs">{{ t.home.seeRuns }}</BaseButton>
        <BaseButton :href="SANDBOX_REPO_URL" variant="ghost">{{ t.home.viewOnGitHub }}</BaseButton>
      </div>
    </div>

    <div class="home__metrics">
      <div class="home__stats">
        <StatCard v-for="stat in stats" :key="stat.label" :label="stat.label" :value="stat.value" />
      </div>
      <p class="home__note">{{ t.home.statsNote }}</p>
    </div>

    <p v-if="!hasProductionRuns" class="home__empty" data-testid="no-production-runs">
      {{ t.home.noProductionRuns }}
    </p>

    <section v-if="latestRun" class="home__latest">
      <h2 class="home__heading">{{ t.home.latestRun }}</h2>
      <RunSummary :run="latestRun" />
    </section>

    <CapturedAt :iso="data.capturedAt" />
  </section>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
}

.home__title {
  max-width: 20ch;
  margin: 0 0 var(--space-4);
  font: 700 var(--text-2xl) var(--font-display);
  color: var(--color-text);
}

.home__intro {
  max-width: 60ch;
  margin: 0 0 var(--space-6);
  color: var(--color-text-muted);
}

.home__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.home__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
}

.home__metrics {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.home__note {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.home__empty {
  margin: 0;
}

.home__heading {
  margin: 0 0 var(--space-4);
  font: 700 var(--text-lg) var(--font-display);
  color: var(--color-text);
}
</style>
