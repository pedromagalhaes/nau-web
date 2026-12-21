<script setup lang="ts">
import { computed } from 'vue'
import CountUp from './CountUp.vue'
import { passedChecks } from './runFacts'
import { useLocale } from '@/composables/useLocale'
import { formatDuration, formatUsd } from '@/data/format'
import { github, SANDBOX, type RunEntry } from '@/data/types'
import type { Later } from '@/composables/useSectionStage'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t, locale } = useLocale()

const checks = computed(() => passedChecks(props.run))
const numbers = computed(() => {
  const l = t.value.landing.results.labels
  return [
    {
      label: l.cost,
      value: props.run?.costUsd ?? null,
      format: (n: number) => formatUsd(n, locale.value),
    },
    {
      label: l.duration,
      value: props.run?.durationMs ?? null,
      format: (n: number) => formatDuration(Math.round(n), locale.value),
    },
    {
      label: l.checks,
      value: checks.value?.passed ?? null,
      format: (n: number) => `${Math.round(n)}/${checks.value?.total ?? 0}`,
    },
    {
      label: l.turns,
      value: props.run?.turns ?? null,
      format: (n: number) => String(Math.round(n)),
    },
  ]
})
</script>

<template>
  <div class="results">
    <p class="landing-kicker">{{ t.landing.results.kicker }}</p>
    <h2 class="landing-title">{{ t.landing.results.title }}</h2>
    <dl class="results__numbers">
      <div v-for="item in numbers" :key="item.label">
        <dt>{{ item.label }}</dt>
        <dd><CountUp :value="item.value" :active="active" :format="item.format" /></dd>
      </div>
    </dl>
    <div class="results__actions">
      <a
        v-if="run?.pr"
        class="results__button results__button--primary"
        data-testid="real-pr"
        :href="run.pr.url ?? undefined"
        rel="noopener"
        >{{ t.landing.common.seeRealPr }}</a
      >
      <a class="results__button" data-testid="all-runs" href="#/runs">{{
        t.landing.results.allRuns
      }}</a>
      <a class="results__button" data-testid="code" :href="github(SANDBOX)" rel="noopener">{{
        t.landing.results.code
      }}</a>
    </div>
    <p class="results__honesty">{{ t.landing.results.honesty }}</p>
  </div>
</template>

<style scoped>
.results__numbers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: var(--space-4);
  margin: var(--space-8) 0;
}

.results__numbers div {
  display: flex;
  flex-direction: column-reverse;
  padding: var(--space-4);
  border: 1px solid var(--section-line);
  border-radius: var(--radius-sm);
  background: var(--section-card);
}

.results__numbers dd {
  margin: 0;
  font-size: var(--text-xl);
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.results__numbers dt {
  margin-top: var(--space-1);
  font-size: var(--text-sm);
  color: var(--section-muted);
}

.results__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.results__button {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--section-line);
  border-radius: var(--radius-sm);
  background: var(--section-card);
  color: var(--section-fg);
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
}

.results__button--primary {
  border-color: var(--section-accent);
  background: var(--section-accent);
  color: var(--section-on-fill);
}

.results__honesty {
  margin-top: var(--space-8);
  font-size: var(--text-sm);
  color: var(--section-muted);
}
</style>
