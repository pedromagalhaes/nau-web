<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import CapturedAt from '@/components/CapturedAt.vue'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { formatDate, formatDuration, formatUsd } from '@/data/format'

const props = defineProps<{ id: string }>()
const data = useSiteData()
const { locale, t } = useLocale()

const run = computed(() => data.runs.find((entry) => entry.id === props.id))

const facts = computed(() => {
  const entry = run.value
  if (!entry) return []
  return [
    { label: t.value.run.outcome, value: t.value.runs.outcomes[entry.outcome] },
    ...(entry.reason ? [{ label: t.value.run.reason, value: entry.reason }] : []),
    { label: t.value.run.risk, value: entry.risk ?? '-' },
    { label: t.value.run.model, value: entry.model },
    { label: t.value.run.turns, value: entry.turns === null ? '-' : String(entry.turns) },
    { label: t.value.run.cost, value: formatUsd(entry.costUsd, locale.value) },
    { label: t.value.run.duration, value: formatDuration(entry.durationMs, locale.value) },
    { label: t.value.run.date, value: formatDate(entry.createdAt, locale.value) },
  ]
})
</script>

<template>
  <section class="page">
    <RouterLink :to="{ name: 'runs' }" class="run__back">{{ t.run.backToRuns }}</RouterLink>

    <template v-if="run">
      <h1 class="run__title">{{ run.issue.title }}</h1>

      <dl class="run__facts">
        <div class="run__fact">
          <dt>{{ t.run.issue }}</dt>
          <dd>
            {{ t.run.sources[run.issue.source] }}
            <a v-if="run.issue.source === 'github-issue'" :href="run.issue.url" rel="noopener"
              >#{{ run.issue.number }}</a
            >
            <template v-else>{{ run.issue.key }}</template>
          </dd>
        </div>
        <div class="run__fact">
          <dt>{{ t.run.target }}</dt>
          <dd>{{ run.targetRepo }}</dd>
        </div>
        <div class="run__fact">
          <dt>{{ t.run.pullRequest }}</dt>
          <dd v-if="run.pr">
            <a :href="run.pr.url" rel="noopener">#{{ run.pr.number }}</a>
            · {{ t.run.prState[run.pr.state] }}
          </dd>
          <dd v-else>{{ t.run.noPr }}</dd>
        </div>
        <div v-for="fact in facts" :key="fact.label" class="run__fact">
          <dt>{{ fact.label }}</dt>
          <dd>{{ fact.value }}</dd>
        </div>
      </dl>

      <section class="run__section">
        <h2 class="run__heading">{{ t.run.checks }}</h2>
        <ul v-if="run.checks.length" class="run__checks">
          <li v-for="check in run.checks" :key="check.name" class="run__check">
            <span>{{ check.name }}</span>
            <span :class="check.passed ? 'run__pass' : 'run__fail'">
              {{ check.passed ? t.run.passed : t.run.failed }}
            </span>
          </li>
        </ul>
        <p v-else class="run__muted">{{ t.run.noChecks }}</p>
      </section>

      <p>
        <a :href="run.runUrl" rel="noopener">{{ t.run.actions }}</a>
      </p>

      <CapturedAt :iso="data.capturedAt" />
    </template>

    <template v-else>
      <h1 class="run__title">{{ t.run.title }}</h1>
      <p>{{ t.run.notFound }}</p>
    </template>
  </section>
</template>

<style scoped>
.run__back {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.run__title {
  margin: var(--space-4) 0 var(--space-6);
  font: 700 var(--text-2xl) var(--font-display);
  color: var(--color-text);
}

.run__facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
  margin: 0 0 var(--space-8);
}

.run__fact {
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.run__fact dt {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.run__fact dd {
  margin: var(--space-1) 0 0;
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.run__section {
  margin-bottom: var(--space-8);
}

.run__heading {
  margin: 0 0 var(--space-4);
  font: 700 var(--text-lg) var(--font-display);
  color: var(--color-text);
}

.run__checks {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.run__check {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.run__pass {
  color: var(--color-success);
}

.run__fail {
  color: var(--color-error);
}

.run__muted {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
