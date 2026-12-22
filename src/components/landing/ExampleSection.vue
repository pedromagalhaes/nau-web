<script setup lang="ts">
import { computed } from 'vue'
import { passedChecks, ticketKey } from './runFacts'
import { useLocale } from '@/composables/useLocale'
import { formatCount, formatDuration, formatUsd } from '@/data/format'
import type { RunEntry } from '@/data/types'
import type { PipelineStepKey } from '@/i18n/types'

const props = defineProps<{ run: RunEntry; stage: PipelineStepKey }>()
const { t, locale } = useLocale()
const fact = computed(() => {
  const { run, stage } = props
  const label = t.value.landing.example.facts[stage]
  const lang = locale.value
  const missing = t.value.common.notRecorded
  switch (stage) {
    case 'jira':
      return label.replace('{repo}', run.targetRepo)
    case 'box':
      return label
        .replace('{duration}', formatDuration(run.durationMs, lang))
        .replace('{cost}', formatUsd(run.costUsd, lang))
    case 'shield': {
      const checks = passedChecks(run)
      if (!checks) return run.risk ?? missing
      const result = [checks.passed, checks.total].map((n) => formatCount(n, lang)).join('/')
      return label.replace('{risk}', run.risk ?? missing).replace('{checks}', result)
    }
    case 'pr':
      return run.pr
        ? label.replace('{repo}', run.targetRepo).replace('{pr}', formatCount(run.pr.number, lang))
        : missing
    case 'review': {
      if (!run.pr) return missing
      const state = t.value.run.prState[run.pr.state]
      return run.pr.state === 'merged'
        ? label.replace('{state}', state.toLocaleLowerCase(lang))
        : state
    }
    default:
      return missing
  }
})
</script>

<template>
  <a
    v-if="!run.demo && run.runUrl"
    class="fact"
    data-testid="example-link"
    :href="run.runUrl"
    target="_blank"
    rel="noopener noreferrer"
  >
    <span class="key">{{ ticketKey(run) }}</span>
    <strong aria-live="polite">{{ fact }}</strong>
    <span class="link">{{ t.landing.example.link }} →</span>
  </a>
</template>

<style scoped>
.fact {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  text-align: center;
  color: var(--color-accent);
  font-size: var(--text-sm);
  line-height: 1.5;
}
.fact:hover,
.fact:focus-visible {
  background: var(--color-accent-wash);
  text-decoration: none;
}
.key {
  background: var(--color-success-subtle);
  color: var(--color-success);
  border-radius: var(--radius-sm);
  padding: var(--space-1) var(--space-2);
  font: 600 var(--text-xs) var(--font-mono);
}
.link {
  color: var(--color-accent);
}
.fact:hover .link {
  text-decoration: underline;
}
</style>
