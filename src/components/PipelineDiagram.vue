<script setup lang="ts">
import FlowIcon from './landing/FlowIcon.vue'
import type { ExampleStep, PipelineStepKey, PipelineStep } from '@/i18n/types'

import { formatCount } from '@/data/format'
import { useLocale } from '@/composables/useLocale'

const { locale } = useLocale()
defineProps<{
  steps: PipelineStep[]
  label: string
  selected: PipelineStepKey | null
}>()
defineEmits<{ select: [key: PipelineStepKey] }>()
const icons: Record<PipelineStepKey, ExampleStep> = {
  jira: 'ticket',
  box: 'sealed',
  shield: 'risk',
  pr: 'pr',
  review: 'checks',
}
</script>

<template>
  <ol class="diagram" data-testid="pipeline-diagram" :aria-label="label">
    <li v-for="(step, index) in steps" :key="step.key" :class="{ open: selected === step.key }">
      <h3>
        <button
          :id="`stage-title-${index}`"
          type="button"
          :aria-expanded="selected === step.key"
          :aria-controls="`pipeline-step-${index}`"
          :aria-describedby="`summary-${index}`"
          :aria-labelledby="`name-${index}`"
          @click="$emit('select', step.key)"
        >
          <span class="number" aria-hidden="true">{{
            formatCount(index + 1, locale).padStart(2, '0')
          }}</span>
          <span class="symbol"><FlowIcon :step="icons[step.key]" /></span>
          <span :id="`name-${index}`" class="name">{{ step.name }}</span>
          <span :id="`summary-${index}`" class="summary">{{ step.summary }}</span>
          <span class="sign" aria-hidden="true"></span>
        </button>
      </h3>
      <div
        v-show="selected === step.key"
        :id="`pipeline-step-${index}`"
        role="region"
        :aria-labelledby="`name-${index}`"
        data-testid="step"
      >
        <slot :step="step" :active="selected === step.key" />
      </div>
    </li>
  </ol>
</template>

<style scoped>
.diagram,
h3 {
  padding: 0;
  margin: 0;
  list-style: none;
}
.diagram {
  display: grid;
  gap: var(--space-2);
}
li {
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
}
li.open {
  border-color: var(--color-accent);
}
button {
  display: grid;
  grid-template-columns: auto auto minmax(10rem, 0.6fr) 1.5fr auto;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-6);
  width: 100%;
  font: 600 var(--text-lg)/1.3 var(--font-display);
  text-align: left;
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
  scroll-margin-top: var(--space-4);
}
button:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
button:hover,
.open button {
  background: var(--color-accent-wash);
}
.number {
  font: 500 var(--text-sm) var(--font-mono);
  color: var(--color-text-muted);
}
.symbol,
.sign {
  display: grid;
  place-items: center;
}
.symbol {
  background: var(--color-success-subtle);
  color: var(--color-success);
  padding: var(--space-2);
  border-radius: var(--radius-md);
}
.open .symbol {
  background: var(--color-success);
  color: var(--color-on-accent);
}
.summary {
  font: 400 var(--text-sm)/1.5 var(--font-sans);
  color: var(--color-text-muted);
}
.sign {
  width: var(--space-6);
  height: var(--space-6);
}
.sign::before,
.sign::after {
  content: '';
  grid-area: 1/1;
  width: var(--space-4);
  height: 2px;
  background: var(--color-accent);
}
.sign::after {
  transform: rotate(90deg);
}
.open .sign::after {
  transform: rotate(0deg);
}
@media (prefers-reduced-motion: no-preference) {
  .sign::after {
    transition: transform var(--transition);
  }
  button,
  .symbol {
    transition: background var(--transition);
  }
  .open [role='region'] {
    animation: appear var(--transition);
  }
}
@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(calc(-1 * var(--space-1)));
  }
}
@media (max-width: 760px) {
  button {
    grid-template-columns: auto auto 1fr auto;
    gap: var(--space-1) var(--space-2);
    padding: var(--space-3);
    font-size: var(--text-base);
  }
  .summary {
    grid-area: 2/3/3/5;
  }
  .symbol {
    padding: var(--space-1);
  }
  .number {
    font-size: var(--text-xs);
  }
}
</style>
