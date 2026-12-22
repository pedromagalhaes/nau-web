<script setup lang="ts">
import { StatusLabel } from '@pedromagalhaes/nau-lib-ui'
import { computed } from 'vue'
import FlowIcon from './landing/FlowIcon.vue'
import LimitTimeIcon from './icons/LimitTimeIcon.vue'
import LimitBudgetIcon from './icons/LimitBudgetIcon.vue'
import { passedChecks } from './landing/runFacts'
import { useLocale } from '@/composables/useLocale'
import { formatDate, formatDuration, formatCount, formatUsd } from '@/data/format'
import { outcomeTone, riskTone } from '@/data/status'
import type { RunEntry } from '@/data/types'
const props = defineProps<{ run: RunEntry }>()
const { locale, t } = useLocale()
const checks = computed(() => passedChecks(props.run))
</script>
<template>
  <div class="summary">
    <div class="identity">
      <div class="badges">
        <StatusLabel :tone="outcomeTone(run.outcome)" :text="t.runs.outcomes[run.outcome]" />
        <StatusLabel v-if="run.risk" :tone="riskTone(run.risk)" :text="run.risk" />
      </div>
      <a
        v-if="!run.demo && run.runUrl"
        :href="run.runUrl"
        target="_blank"
        rel="noopener noreferrer"
        data-testid="run-summary"
      >
        <strong>{{ run.issue.title }}</strong>
        <span>{{ t.runs.open }} <span aria-hidden="true">→</span></span>
      </a>
      <p>
        {{ t.run.sources[run.issue.source] }} · {{ run.targetRepo }} ·
        {{ formatDate(run.createdAt, locale) }}
      </p>
      <p>{{ run.model }}</p>
    </div>
    <dl>
      <div>
        <dt><LimitBudgetIcon />{{ t.run.cost }}</dt>
        <dd>{{ formatUsd(run.costUsd, locale) }}</dd>
      </div>
      <div>
        <dt><LimitTimeIcon />{{ t.run.duration }}</dt>
        <dd>{{ formatDuration(run.durationMs, locale) }}</dd>
      </div>
      <div>
        <dt><FlowIcon step="pr" />{{ t.run.pullRequest }}</dt>
        <dd v-if="run.pr">
          #{{ formatCount(run.pr.number, locale) }} · {{ t.run.prState[run.pr.state] }}
        </dd>
        <dd v-else>{{ t.common.notRecorded }}</dd>
      </div>
    </dl>
    <details v-if="checks">
      <summary>
        <FlowIcon step="checks" />{{ t.runs.checksPassed }}
        <strong
          >{{ formatCount(checks.passed, locale) }}/{{ formatCount(checks.total, locale) }}</strong
        >
      </summary>
      <ul>
        <li v-for="check in run.checks" :key="check.name">
          <code>{{ check.name }}</code><StatusLabel
            :tone="check.passed ? 'success' : 'danger'"
            :text="check.passed ? t.run.passed : t.run.failed"
          />
        </li>
      </ul>
    </details>
    <p v-else class="absent">{{ t.run.noChecks }}</p>
  </div>
</template>
<style scoped>
.summary {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
  align-items: center;
  overflow-wrap: anywhere;
}
.identity {
  padding: var(--space-6);
}
.badges,
dt,
summary,
li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
a {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
  margin: var(--space-2) 0;
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: 600;
}
a strong {
  font-size: var(--text-lg);
  color: var(--color-text);
}
a:hover {
  text-decoration: underline;
}
p,
dt {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
dl {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0 var(--space-4) 0 0;
  padding: var(--space-6) var(--space-4);
  gap: var(--space-3);
  border-radius: var(--radius-md);
  background:
    radial-gradient(var(--color-border) 0.8px, transparent 1px) center / var(--space-4)
      var(--space-4),
    var(--color-surface);
}
dt svg,
summary svg {
  color: var(--color-attention);
}
dd {
  margin: var(--space-2) 0 0;
  font-weight: 600;
}
details,
.absent {
  grid-column: 1/-1;
  border-top: 1px solid var(--color-border);
  font-size: var(--text-sm);
}
summary,
.absent {
  padding: var(--space-4) var(--space-6);
}
summary {
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
summary:hover {
  background: var(--color-hover);
}
summary::after {
  content: '';
  margin-left: auto;
  width: var(--space-2);
  height: var(--space-2);
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(45deg);
}
details[open] summary::after {
  transform: rotate(225deg);
}
ul {
  margin: 0;
  padding: 0 var(--space-6) var(--space-4);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-2);
}
li {
  justify-content: space-between;
  background: var(--color-surface);
  padding: var(--space-2);
  border-radius: var(--radius-sm);
}
@media (max-width: 960px) {
  .summary {
    grid-template-columns: minmax(0, 1fr);
  }
  dl {
    margin: 0 var(--space-4) var(--space-4);
  }
  ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .identity,
  summary {
    padding: var(--space-4);
  }
  dl,
  ul {
    grid-template-columns: 1fr;
    padding: var(--space-3);
  }
  dl div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-2);
  }
  dd {
    margin: 0;
    text-align: right;
    font-size: var(--text-sm);
  }
}
@media (prefers-reduced-motion: no-preference) {
  a span span {
    display: inline-block;
    transition: transform var(--transition);
  }
  a:is(:hover, :focus-visible) span span {
    transform: translateX(var(--space-1));
  }
  summary::after {
    transition: transform var(--transition);
  }
  details[open] ul {
    animation: expand var(--transition);
  }
}
@keyframes expand {
  from {
    transform: translateY(calc(-1 * var(--space-1)));
    opacity: 0.4;
  }
}
</style>
