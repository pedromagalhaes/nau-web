<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import CapturedAt from '@/components/CapturedAt.vue'
import ExampleTag from '@/components/ExampleTag.vue'
import PageBand from '@/components/PageBand.vue'
import StatusLabel from '@/components/StatusLabel.vue'
import FlowIcon from '@/components/landing/FlowIcon.vue'
import BaseIcon from '@/components/icons/BaseIcon.vue'
import LimitBudgetIcon from '@/components/icons/LimitBudgetIcon.vue'
import LimitTimeIcon from '@/components/icons/LimitTimeIcon.vue'
import { passedChecks } from '@/components/landing/runFacts'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { formatDate, formatDuration, formatUsd, formatCount } from '@/data/format'
import { outcomeTone, riskTone } from '@/data/status'
import type { RunCopy } from '@/i18n/types'

const props = defineProps<{ id: string; embedded?: boolean }>()
const data = useSiteData()
const { locale, t } = useLocale()
const run = computed(() => data.runs.find((entry) => entry.id === props.id))
const r = computed(() => t.value.run)
const count = (n: number) => formatCount(n, locale.value)
const checks = computed(() => passedChecks(run.value ?? null))
const score = computed(() =>
  checks.value
    ? count(checks.value.passed) + '/' + count(checks.value.total)
    : t.value.common.notRecorded,
)
const turns = computed(() =>
  run.value?.turns == null ? t.value.common.notRecorded : count(run.value.turns),
)
const helpKeys = new Map<string, keyof RunCopy['checkInfo']>([
  ['lint', 'lint'],
  ['format:check', 'format'],
  ['type-check', 'types'],
  ['test', 'test'],
  ['verify:dist', 'dist'],
  ['build-only', 'build'],
  ['build', 'build'],
  ['e2e', 'e2e'],
  ['test:e2e', 'e2e'],
])
const results = computed(() =>
  run.value?.checks.map((check) => {
    const key = helpKeys.get(check.name)
    return { ...check, help: key ? r.value.checkInfo[key] : null }
  }),
)
const timeline = computed(() => {
  const entry = run.value
  if (!entry) return []
  const copy = r.value
  const ticket = entry.issue.source === 'jira' ? entry.issue.key : '#' + count(entry.issue.number)
  const pr = entry.pr
  return [
    {
      step: 'ticket',
      label: copy.issue,
      value: ticket,
      detail: copy.origin
        .replace('{ticket}', ticket)
        .replace('{source}', copy.sources[entry.issue.source])
        .replace('{repo}', entry.targetRepo),
    },
    {
      step: 'risk',
      label: copy.risk,
      value: entry.risk ?? t.value.common.notRecorded,
      detail: entry.risk
        ? t.value.pipeline.risk.levels[entry.risk].what
        : t.value.runs.filters.noRisk,
    },
    {
      step: 'checks',
      label: copy.checks,
      value: score.value,
      detail: checks.value
        ? copy.summary
            .replace('{passed}', count(checks.value.passed))
            .replace('{total}', count(checks.value.total))
        : copy.noChecks,
    },
    {
      step: 'pr',
      label: copy.pullRequest,
      value: pr ? '#' + count(pr.number) + ' · ' + copy.prState[pr.state] : copy.noPr,
      detail: pr ? copy.prInfo[pr.state] : copy.noPr,
    },
    {
      step: 'cost',
      label: copy.cost,
      value: formatUsd(entry.costUsd, locale.value),
      detail: entry.costUsd === null ? copy.missingCost : copy.costInfo,
    },
    {
      step: 'model',
      label: copy.model,
      value: entry.model,
      detail:
        entry.turns === null
          ? copy.noTurns
          : copy.modelInfo.replace('{model}', entry.model).replace('{turns}', turns.value),
    },
  ] as const
})
const selected = ref(0)
watch(
  () => props.id,
  () => {
    selected.value = 0
  },
)
const current = computed(() => timeline.value[selected.value])
</script>

<template>
  <section class="page">
    <RouterLink :to="{ name: 'runs' }" class="back">{{ r.backToRuns }}</RouterLink>
    <template v-if="run">
      <PageBand
        :embedded="embedded"
        scene="run"
        :title="run.issue.title"
        :kicker="r.title"
        :intro="
          r.sources[run.issue.source] +
          ' · ' +
          run.targetRepo +
          ' · ' +
          formatDate(run.createdAt, locale)
        "
      >
        <ExampleTag v-if="run.demo" class="tag" />
      </PageBand>
      <div :key="run.id" class="content">
        <div class="panel overview">
          <dl class="run__facts">
            <div>
              <dt>{{ r.outcome }}</dt>
              <dd>
                <StatusLabel
                  :tone="outcomeTone(run.outcome)"
                  :text="t.runs.outcomes[run.outcome]"
                />
              </dd>
            </div>
            <div>
              <dt>{{ r.risk }}</dt>
              <dd>
                <StatusLabel v-if="run.risk" :tone="riskTone(run.risk)" :text="run.risk" /><template
                  v-else
                  >{{ t.common.notRecorded }}</template
                >
              </dd>
            </div>
            <div>
              <dt>{{ r.target }}</dt>
              <dd>{{ run.targetRepo }}</dd>
            </div>
            <div>
              <dt>{{ r.pullRequest }}</dt>
              <dd v-if="run.pr">
                <a v-if="!run.demo && run.pr.url" :href="run.pr.url" rel="noopener"
                  >#{{ count(run.pr.number) }}</a
                >
                <template v-else>#{{ count(run.pr.number) }}</template>
                · {{ r.prState[run.pr.state] }}
              </dd>
              <dd v-else>{{ r.noPr }}</dd>
            </div>
          </dl>
          <p v-if="run.reason" class="reason">
            <strong>{{ r.reason }}</strong> {{ run.reason }}
          </p>
        </div>

        <section class="explorer">
          <h2>{{ r.explore }}</h2>
          <ol>
            <li
              v-for="(item, index) in timeline"
              :key="item.step"
              data-testid="timeline-step"
              :data-step="item.step"
            >
              <button
                :aria-pressed="selected === index"
                aria-controls="run-detail"
                @click="selected = index"
              >
                <span class="node">
                  <LimitBudgetIcon v-if="item.step === 'cost'" />
                  <BaseIcon v-else-if="item.step === 'model'" name="model"
                    ><path
                      d="M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"
                  /></BaseIcon>
                  <FlowIcon v-else :step="item.step" />
                </span>
                <span>{{ item.label }}</span>
                <strong>{{ item.value }}</strong>
              </button>
            </li>
          </ol>
          <div v-if="current" id="run-detail" role="status">
            <strong>{{ current.label }}</strong>
            <span :key="current.step">{{ current.detail }}</span>
            <a
              v-if="current.step === 'ticket' && !run.demo && run.issue.source === 'github-issue'"
              :href="run.issue.url"
              rel="noopener"
              >{{ current.value }}</a
            >
          </div>
        </section>
        <div class="columns">
          <section class="panel">
            <h2>
              <FlowIcon step="checks" />{{ r.checks }}
              <span
                v-if="checks"
                class="score"
                :class="{ failed: checks.passed !== checks.total }"
                >{{ score }}</span
              >
            </h2>
            <ul v-if="checks">
              <li v-for="check in results" :key="check.name" class="run__check">
                <details v-if="check.help">
                  <summary>
                    <code>{{ check.name }}</code><StatusLabel
                      :tone="check.passed ? 'success' : 'danger'"
                      :text="check.passed ? r.passed : r.failed"
                    />
                  </summary>
                  <p>{{ check.help }}</p>
                </details>
                <div v-else class="plain">
                  <code>{{ check.name }}</code><StatusLabel
                    :tone="check.passed ? 'success' : 'danger'"
                    :text="check.passed ? r.passed : r.failed"
                  />
                </div>
              </li>
            </ul>
            <p v-else>{{ r.noChecks }}</p>
          </section>
          <section class="panel activity">
            <h2><LimitTimeIcon />{{ r.agent }}</h2>
            <dl>
              <div>
                <dt>{{ r.cost }}</dt>
                <dd>{{ formatUsd(run.costUsd, locale) }}</dd>
              </div>
              <div>
                <dt>{{ r.duration }}</dt>
                <dd>{{ formatDuration(run.durationMs, locale) }}</dd>
              </div>
              <div>
                <dt>{{ r.model }}</dt>
                <dd>{{ run.model }}</dd>
              </div>
              <div>
                <dt>{{ r.turns }}</dt>
                <dd>{{ turns }}</dd>
              </div>
              <div>
                <dt>{{ r.date }}</dt>
                <dd>{{ formatDate(run.createdAt, locale) }}</dd>
              </div>
            </dl>
            <a v-if="!run.demo && run.runUrl" :href="run.runUrl" rel="noopener"
              >{{ r.actions }} <span aria-hidden="true">↗</span></a
            >
          </section>
        </div>
      </div>
      <CapturedAt v-if="!embedded" :iso="data.capturedAt" />
    </template>
    <PageBand v-else :embedded="embedded" scene="missing" :title="r.title" :intro="r.notFound" />
  </section>
</template>
<style scoped>
a {
  font-weight: 600;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
.back {
  display: inline-block;
  margin-bottom: var(--space-4);
  font-size: var(--text-sm);
}
.back::before {
  content: '←';
  margin-right: var(--space-2);
}
.tag {
  margin-top: var(--space-3);
}
.content,
.columns,
dl,
ol {
  display: grid;
  gap: var(--space-6);
}
.content {
  overflow-wrap: anywhere;
  gap: var(--space-8);
}
.panel {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-6);
  background: var(--color-surface);
}
h2,
p,
dl,
dd,
ol,
ul {
  margin: 0;
}
ol,
ul {
  list-style: none;
  padding: 0;
}
.run__facts {
  grid-template-columns: 1fr 1fr 1.25fr 1.5fr;
}
dt,
p,
button {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
dd {
  margin-top: var(--space-1);
  font-weight: 600;
}
p {
  line-height: 1.55;
}
.reason {
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-3);
  margin-top: var(--space-4);
}
.reason strong {
  color: var(--color-text);
  margin-right: var(--space-2);
}
h2 {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font: 600 var(--text-xl)/1.2 var(--font-display);
  letter-spacing: -0.025em;
  margin-bottom: var(--space-4);
}
h2 svg {
  color: var(--color-attention);
}
ol {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0;
}
ol li {
  position: relative;
}
ol li:not(:last-child)::before {
  content: '';
  position: absolute;
  top: var(--space-6);
  left: 50%;
  width: 100%;
  border-top: 1px dashed var(--color-border);
}
button {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
  height: 100%;
  position: relative;
  background: none;
  border: 0;
  padding: 0 var(--space-1) var(--space-3);
  font-family: inherit;
  cursor: pointer;
  border-radius: var(--radius-md);
}
button strong {
  color: var(--color-text);
  max-width: 100%;
}
.node {
  display: grid;
  place-items: center;
  width: var(--space-12);
  height: var(--space-12);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  color: var(--color-attention);
  background: var(--color-surface);
  margin-bottom: var(--space-2);
}
button:hover .node,
button:focus-visible .node {
  border-color: var(--color-attention);
}
button[aria-pressed='true'] .node {
  background: var(--color-attention);
  color: var(--color-bg);
  border-color: var(--color-attention);
  box-shadow: 0 0 0 var(--space-1) var(--color-attention-subtle);
}
#run-detail {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  background: linear-gradient(100deg, var(--color-attention-subtle), var(--color-surface));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  margin-top: var(--space-2);
  padding: var(--space-4) var(--space-6);
  line-height: 1.5;
}
#run-detail strong {
  flex: none;
  color: var(--color-attention);
}
.columns,
.activity dl {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.score {
  margin-left: auto;
  font: 600 var(--text-base) var(--font-mono);
  color: var(--color-success);
}
.failed {
  color: var(--color-danger);
}
.run__check {
  border-top: 1px solid var(--color-border);
}
summary,
.plain {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
}
summary {
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
summary::before {
  content: '';
  width: var(--space-2);
  height: var(--space-2);
  border: solid var(--color-text-muted);
  border-width: 0 2px 2px 0;
  transform: rotate(-45deg);
}
details[open] summary::before {
  transform: rotate(45deg);
}
summary:hover,
details[open] summary {
  color: var(--color-accent);
}
code {
  margin-right: auto;
  font: 500 var(--text-sm) var(--font-mono);
}
details p {
  padding: 0 var(--space-4) var(--space-3) var(--space-6);
}
.activity dl {
  gap: var(--space-4);
}
.activity dl div {
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-3);
}
.activity dl div:nth-child(-n + 2) dd {
  color: var(--color-accent-strong);
  font: 600 var(--text-xl) var(--font-display);
}
.activity dl div:last-child {
  grid-column: 1/-1;
}
.activity a {
  display: inline-block;
  font-size: var(--text-sm);
  margin-top: var(--space-6);
}
@media (prefers-reduced-motion: no-preference) {
  .node,
  summary::before {
    transition:
      transform var(--transition),
      background var(--transition),
      color var(--transition);
  }
  button:hover .node {
    transform: translateY(calc(-1 * var(--space-1)));
  }
  #run-detail span {
    animation: appear var(--transition);
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(var(--space-1));
    }
  }
}
@media (max-width: 850px) {
  ol {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    row-gap: var(--space-3);
  }
  ol li:nth-child(3)::before {
    display: none;
  }
  .run__facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 600px) {
  .panel,
  #run-detail {
    padding: var(--space-4);
  }
  .run__facts {
    gap: var(--space-4);
  }
  #run-detail {
    align-items: flex-start;
    flex-direction: column;
    gap: var(--space-1);
  }
  button strong {
    font-size: var(--text-xs);
  }
  .run__facts div:first-child,
  .run__facts div:last-child {
    grid-column: 1/-1;
  }
}
</style>
