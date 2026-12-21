<script setup lang="ts">
import { computed } from 'vue'
import { useSteps } from './useSteps'
import { useLocale } from '@/composables/useLocale'
import type { KeyJob } from '@/i18n/types'
import type { RunEntry } from '@/data/types'
import type { Later } from '@/composables/useSectionStage'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t } = useLocale()

// Which jobs run agent code; every other job is the only place a credential lives.
const JOBS: { key: KeyJob; runsCode: boolean }[] = [
  { key: 'access', runsCode: false },
  { key: 'agent', runsCode: true },
  { key: 'gate', runsCode: false },
  { key: 'checks', runsCode: true },
  { key: 'publish', runsCode: false },
]
const rows = computed(() => JOBS.map((job) => ({ ...job, ...t.value.landing.keys.jobs[job.key] })))
const lit = useSteps(props, () => rows.value.length, 300, 350)
</script>

<template>
  <div class="landing-grid">
    <div>
      <p class="landing-kicker">{{ t.landing.keys.kicker }}</p>
      <h2 class="landing-title">{{ t.landing.keys.title }}</h2>
      <p class="landing-lead">{{ t.landing.keys.lead }}</p>
    </div>
    <table class="keys__table landing-card">
      <thead>
        <tr>
          <th scope="col">{{ t.landing.keys.columns.job }}</th>
          <th scope="col">{{ t.landing.keys.columns.code }}</th>
          <th scope="col">{{ t.landing.keys.columns.key }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in rows"
          :key="row.key"
          class="landing-step"
          :class="{ 'is-on': lit > index }"
          data-testid="key-job"
          :data-runs-code="row.runsCode"
        >
          <th scope="row">{{ row.name }}</th>
          <td :class="row.runsCode ? 'keys__code' : 'keys__muted'">
            {{ row.runsCode ? t.landing.keys.yes : t.landing.keys.no }}
          </td>
          <td :class="row.runsCode ? 'keys__muted' : 'keys__key'" data-testid="key-credential">
            {{ row.credential }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.keys__table {
  width: 100%;
  border-collapse: collapse;
}

.keys__table th,
.keys__table td {
  padding: var(--space-3);
  border-bottom: 1px solid var(--section-line);
  text-align: left;
}

.keys__table thead th {
  font-size: var(--text-xs);
  color: var(--section-muted);
  text-transform: uppercase;
}

.keys__code {
  color: var(--section-accent);
  font-weight: 700;
}

.keys__key {
  color: var(--section-ok);
  font-weight: 700;
}

.keys__muted {
  color: var(--section-muted);
}
</style>
