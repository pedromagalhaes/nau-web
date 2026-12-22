<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import CapturedAt from '@/components/CapturedAt.vue'
import ExampleTag from '@/components/ExampleTag.vue'
import PageBand from '@/components/PageBand.vue'
import StatusLabel from '@/components/StatusLabel.vue'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { formatDate, formatDuration, formatUsd } from '@/data/format'
import { outcomeTone, riskTone } from '@/data/status'

const props = defineProps<{ id: string }>()
const data = useSiteData()
const { locale, t } = useLocale()

const run = computed(() => data.runs.find((entry) => entry.id === props.id))

const timeline = computed(() => {
  const entry = run.value
  if (!entry) return []
  const r = t.value.run
  const passed = entry.checks.filter((check) => check.passed).length
  const ticket = entry.issue.source === 'jira' ? entry.issue.key : `#${entry.issue.number}`
  return [
    {
      step: 'ticket',
      label: r.issue,
      value: `${r.sources[entry.issue.source]} ${ticket} → ${entry.targetRepo}`,
    },
    { step: 'risk', label: r.risk, value: entry.risk ?? '-' },
    {
      step: 'checks',
      label: r.checks,
      value: entry.checks.length ? `${passed}/${entry.checks.length} ${r.passed}` : r.noChecks,
    },
    {
      step: 'pr',
      label: r.pullRequest,
      value: entry.pr ? `#${entry.pr.number} · ${r.prState[entry.pr.state]}` : r.noPr,
    },
    {
      step: 'cost',
      label: r.cost,
      value: `${formatUsd(entry.costUsd, locale.value)} · ${formatDuration(entry.durationMs, locale.value)}`,
    },
    { step: 'model', label: r.model, value: entry.model },
  ]
})

const facts = computed(() => {
  const entry = run.value
  if (!entry) return []
  return [
    {
      label: t.value.run.outcome,
      value: t.value.runs.outcomes[entry.outcome],
      tone: outcomeTone(entry.outcome),
    },
    ...(entry.reason ? [{ label: t.value.run.reason, value: entry.reason }] : []),
    {
      label: t.value.run.risk,
      value: entry.risk ?? '-',
      tone: entry.risk ? riskTone(entry.risk) : undefined,
    },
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
      <PageBand :title="run.issue.title" :kicker="t.run.title">
        <ExampleTag v-if="run.demo" class="run__tag" />
      </PageBand>

      <ol class="run__timeline">
        <li
          v-for="item in timeline"
          :key="item.step"
          class="run__step"
          data-testid="timeline-step"
          :data-step="item.step"
        >
          <span class="run__label">{{ item.label }}</span>
          <strong class="run__value">{{ item.value }}</strong>
        </li>
      </ol>

      <dl class="run__facts">
        <div class="run__fact">
          <dt>{{ t.run.issue }}</dt>
          <dd>
            {{ t.run.sources[run.issue.source] }}
            <template v-if="run.issue.source === 'github-issue'">
              <a v-if="!run.demo" :href="run.issue.url" rel="noopener">#{{ run.issue.number }}</a>
              <template v-else>#{{ run.issue.number }}</template>
            </template>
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
            <a v-if="!run.demo && run.pr.url" :href="run.pr.url" rel="noopener"
              >#{{ run.pr.number }}</a
            >
            <template v-else>#{{ run.pr.number }}</template>
            · {{ t.run.prState[run.pr.state] }}
          </dd>
          <dd v-else>{{ t.run.noPr }}</dd>
        </div>
        <div v-for="fact in facts" :key="fact.label" class="run__fact">
          <dt>{{ fact.label }}</dt>
          <dd>
            <StatusLabel v-if="fact.tone" :tone="fact.tone" :text="fact.value" />
            <template v-else>{{ fact.value }}</template>
          </dd>
        </div>
      </dl>

      <section class="run__section">
        <h2 class="run__heading">{{ t.run.checks }}</h2>
        <ul v-if="run.checks.length" class="run__checks">
          <li v-for="check in run.checks" :key="check.name" class="run__check">
            <span>{{ check.name }}</span>
            <StatusLabel
              :tone="check.passed ? 'success' : 'danger'"
              :text="check.passed ? t.run.passed : t.run.failed"
            />
          </li>
        </ul>
        <p v-else class="run__muted">{{ t.run.noChecks }}</p>
      </section>

      <p v-if="!run.demo && run.runUrl">
        <a :href="run.runUrl" rel="noopener">{{ t.run.actions }}</a>
      </p>

      <CapturedAt :iso="data.capturedAt" />
    </template>

    <template v-else>
      <PageBand :title="t.run.title" :intro="t.run.notFound" />
    </template>
  </section>
</template>

<style scoped>
.run__tag {
  margin-top: var(--space-3);
}

.run__back {
  font-size: var(--text-sm);
}

.run__back + * {
  margin-top: var(--space-4);
}

.run__timeline {
  position: relative;
  display: grid;
  gap: var(--space-4);
  margin: 0 0 var(--space-12);
  padding: 0 0 0 var(--space-8);
  list-style: none;
  border-left: 1px solid var(--color-border);
}

.run__step {
  position: relative;
  display: grid;
  gap: var(--space-1);
}

.run__step::before {
  content: '';
  position: absolute;
  top: 0.35rem;
  left: calc(-1 * var(--space-8) - 5px);
  width: 9px;
  height: 9px;
  border: 1px solid var(--color-text-muted);
  border-radius: 50%;
  background: var(--color-bg);
}

.run__label {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.run__value {
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.run__facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0;
  margin: 0 0 var(--space-8);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.run__fact {
  padding: var(--space-3) var(--space-4);
  background: var(--color-surface);
  box-shadow: inset 1px 1px 0 var(--color-border);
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
  font: 600 var(--text-lg) var(--font-sans);
  color: var(--color-text);
}

.run__checks {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.run__check {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-2) var(--space-4);
  border-top: 1px solid var(--color-border);
  font-size: var(--text-sm);
}

.run__check:first-child {
  border-top: 0;
}

.run__muted {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
