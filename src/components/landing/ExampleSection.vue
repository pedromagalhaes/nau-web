<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { passedChecks, ticketKey } from './runFacts'
import { useLocale } from '@/composables/useLocale'
import { formatDuration } from '@/data/format'
import type { RunEntry } from '@/data/types'
import type { ExampleStep } from '@/i18n/types'

const props = defineProps<{ run: RunEntry | null }>()
const { t, locale } = useLocale()

const steps = computed(() => {
  const run = props.run
  const e = t.value.landing.example
  const checks = passedChecks(run)
  const values: Record<ExampleStep, string> = {
    ticket: ticketKey(run),
    approval: run ? e.approved : '-',
    sealed: run ? formatDuration(run.durationMs, locale.value) : '-',
    risk: run?.risk ?? '-',
    checks: checks ? `${checks.passed}/${checks.total}` : '-',
    pr: run?.pr ? `#${run.pr.number} · ${t.value.run.prState[run.pr.state]}` : '-',
  }
  return (Object.keys(values) as ExampleStep[]).map((key) => ({
    key,
    label: e.steps[key],
    value: values[key],
  }))
})
</script>

<template>
  <h2 class="landing-title">{{ t.landing.example.title }}</h2>
  <ol class="example">
    <li v-for="step in steps" :key="step.key" class="example__step" data-testid="example-step">
      <span class="example__label">{{ step.label }}</span>
      <strong class="example__value">{{ step.value }}</strong>
    </li>
  </ol>
  <RouterLink
    v-if="run"
    :to="{ name: 'run', params: { id: run.id } }"
    class="example__link"
    data-testid="example-link"
    >{{ t.landing.example.link }} →</RouterLink
  >
</template>

<style scoped>
.example {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  margin: var(--space-6) 0 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--section-line);
  border-radius: var(--radius-sm);
  background: var(--section-card);
}

.example__step {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4);
  border-left: 1px solid var(--section-line);
}

.example__step:first-child {
  border-left: 0;
}

@media (max-width: 760px) {
  .example {
    grid-template-columns: 1fr;
  }

  .example__step {
    flex-direction: row;
    justify-content: space-between;
    border-left: 0;
    border-top: 1px solid var(--section-line);
  }

  .example__step:first-child {
    border-top: 0;
  }
}

.example__label {
  font-size: var(--text-xs);
  color: var(--section-muted);
}

.example__value {
  font-size: var(--text-sm);
  font-weight: 600;
}

.example__link {
  display: inline-block;
  margin-top: var(--space-4);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--section-accent);
  text-decoration: none;
}

.example__link:hover {
  text-decoration: underline;
}
</style>
