<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useReducedMotion } from '@/composables/useReducedMotion'
import type { RunEntry } from '@/data/types'
import jiraLight from '@/assets/logos/jira-light.svg'
import jiraDark from '@/assets/logos/jira-dark.svg'
import { ticketKey } from './runFacts'
import FlowRule from './FlowRule.vue'
import ReplayButton from './ReplayButton.vue'

defineProps<{ run: RunEntry | null }>()
const { t } = useLocale()
const copy = computed(() => t.value.pipeline.approval)
const reduced = useReducedMotion()
const validating = ref(false)
const replay = ref(0)
const cycle = ref(0)
const stepMs = 5000
const stepDuration = stepMs + 'ms'

watch(
  [reduced, replay],
  (_, __, cleanup) => {
    validating.value = false
    if (reduced.value) return
    cycle.value++
    const timer = window.setInterval(() => {
      validating.value = !validating.value
      if (!validating.value) cycle.value++
    }, stepMs)
    cleanup(() => window.clearInterval(timer))
  },
  { immediate: true },
)
</script>

<template>
  <div class="approval" data-testid="approval-flow">
    <div class="panel">
      <div :key="cycle" class="scene">
        <section class="flow-highlight" data-testid="jira-ticket">
          <header>
            <img :src="jiraLight" class="light" alt="Jira" />
            <img :src="jiraDark" class="dark" alt="Jira" />
          </header>
          <div class="board">
            <div class="lane">{{ copy.todo }}</div>
            <div class="lane ready">{{ copy.ready }}</div>
            <div class="card">
              <b><i aria-hidden="true">✓</i>{{ run ? ticketKey(run) : 'Jira' }}</b>
              <span>{{ run ? t.pipeline.ticket.title : t.pipeline.ticket.acceptance }}</span>
              <svg class="cursor" aria-hidden="true" viewBox="0 0 28 32">
                <path
                  d="M3 2 25 17 15 18 21 28 15 30 10 20 3 27Z"
                  fill="currentColor"
                  stroke="var(--color-bg)"
                  stroke-width="2"
                />
              </svg>
            </div>
          </div>
        </section>
        <div class="wire" aria-hidden="true"><i /></div>
        <section class="actions flow-highlight">
          <header><i class="github" aria-hidden="true" />{{ copy.actions }}</header>
          <ol :aria-label="copy.automatic">
            <li
              v-for="(check, index) in copy.checks"
              :key="index"
              class="status"
              :style="{ '--index': index }"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
              </svg>
              {{ check }}
            </li>
          </ol>
        </section>
      </div>
      <ReplayButton @click="replay++" />
      <FlowRule class="handoff" :icon="validating ? 'checks' : 'approval'">
        {{ validating || reduced ? copy.does : copy.move }}
      </FlowRule>
    </div>
  </div>
</template>

<style scoped>
.approval {
  grid-column: 1/-1;
  min-width: 0;
  font-size: var(--text-sm);
  line-height: 1.45;
  container-type: inline-size;
}
.panel {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}
.scene {
  --step: v-bind(stepDuration);
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) 10% minmax(0, 1fr);
  align-items: center;
  padding: var(--space-8) var(--space-6);
  background:
    radial-gradient(var(--color-border) 0.8px, transparent 1px) center / var(--space-4)
      var(--space-4),
    linear-gradient(120deg, var(--color-bg), var(--color-accent-wash));
}
section {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  padding: var(--space-4);
  gap: var(--space-4);
}
header,
b,
.status {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
header {
  font: 600 var(--text-base) var(--font-display);
}
.lane {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  font-weight: 600;
}
img {
  height: var(--space-6);
  width: auto;
}
.light,
:root[data-theme='light'] .dark {
  display: none;
}
:root[data-theme='light'] .light {
  display: block;
}
@media (prefers-color-scheme: light) {
  :root:not([data-theme]) .light {
    display: block;
  }
  :root:not([data-theme]) .dark {
    display: none;
  }
}
.github {
  width: var(--space-6);
  height: var(--space-6);
  background: currentColor;
  mask: url('@/assets/logos/github-light.svg') left center / auto 100% no-repeat;
}
.board {
  --travel: calc(100% + 3 * var(--space-2));
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
  flex: 1;
}
.lane,
.card {
  grid-area: 1 / 1;
  border-radius: var(--radius-sm);
  padding: var(--space-3);
}
.lane {
  background: var(--color-surface);
  border: 1px dashed var(--color-border);
}
.ready {
  grid-column: 2;
  background: var(--color-accent-wash);
  color: var(--color-accent-strong);
  border-color: var(--color-accent);
}
.card {
  position: relative;
  margin: calc(var(--space-8) + var(--space-2)) var(--space-2) var(--space-2);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  box-shadow: 0 2px 6px color-mix(in srgb, var(--color-text) 9%, transparent);
  transform: translateX(var(--travel));
  overflow-wrap: anywhere;
}
.card b {
  font: 600 var(--text-xs) var(--font-mono);
  color: var(--color-accent-strong);
  margin-bottom: var(--space-2);
}
.card i {
  display: grid;
  place-items: center;
  width: 1.15rem;
  height: 1.15rem;
  font: 700 var(--text-xs) var(--font-display);
  color: var(--color-bg);
}
.card i {
  background: var(--color-accent);
  border-radius: 3px;
}
.cursor {
  position: absolute;
  width: 25px;
  right: 12%;
  bottom: 16%;
  pointer-events: none;
  opacity: 0;
}
.wire {
  position: relative;
  height: 2px;
  background: var(--color-border);
}
.wire i {
  position: absolute;
  top: 50%;
  right: 0;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  transform: translate(50%, -50%);
  background: var(--color-accent);
}

.actions {
  --arrival: var(--step);
  align-self: stretch;
  justify-content: center;
}
.actions ol {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: var(--space-3);
}
.status {
  --start: calc(var(--step) + var(--index, 0) * 1.1s);
}
.status svg {
  width: calc(var(--space-4) + var(--space-1));
  height: calc(var(--space-4) + var(--space-1));
  flex: none;
  color: var(--color-success);
}
.status circle {
  fill: currentColor;
}
.status path {
  stroke: var(--color-bg);
}
@container (max-width: 760px) {
  .scene {
    grid-template-columns: minmax(0, 1fr);
    padding: var(--space-8) var(--space-4) var(--space-4);
  }
  .wire {
    width: 2px;
    height: var(--space-8);
    justify-self: center;
  }
  .wire i {
    right: 50%;
    top: 100%;
  }
  section,
  .lane,
  .card {
    padding: var(--space-2);
  }
  .actions {
    padding: var(--space-4);
    gap: var(--space-2);
  }
  .card {
    font-size: var(--text-xs);
  }
  .handoff {
    min-height: calc(2lh + var(--space-6) + 1px);
  }
}
@container (max-width: 420px) {
  .handoff {
    min-height: calc(3lh + var(--space-6) + 1px);
  }
  .card {
    margin: var(--space-8) var(--space-1) var(--space-1);
    padding: var(--space-1);
  }
  .board {
    --travel: calc(100% + var(--space-4));
  }
  .cursor {
    right: 4%;
    bottom: -8px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .card {
    animation: drag 3.8s cubic-bezier(0.36, 0, 0.24, 1) backwards;
  }
  .cursor {
    animation: point 4s ease both;
  }
  .ready {
    animation: highlight 0.45s 3s backwards;
  }
  .wire i {
    animation: signal 1.2s 3.8s ease-in-out backwards;
  }
  .status svg {
    animation: validate 1s var(--start) backwards;
  }
  .status circle {
    animation: spin 1s var(--start) backwards;
    transform-origin: center;
  }
  .status path {
    animation: confirm 0.25s calc(var(--start) + 0.9s) backwards;
  }
  @container (max-width:760px) {
    .wire i {
      animation-name: down;
    }
  }
}
@keyframes validate {
  from {
    color: var(--color-text-muted);
  }
  10%,
  80% {
    color: var(--color-accent);
  }
}
@keyframes spin {
  0% {
    fill: transparent;
    stroke-dasharray: 57 0;
  }
  15%,
  85% {
    fill: transparent;
    stroke-dasharray: 40 17;
  }
  to {
    stroke-dasharray: 57 0;
    transform: rotate(540deg);
  }
}
@keyframes confirm {
  from {
    opacity: 0;
  }
}
@keyframes drag {
  0%,
  34% {
    transform: translateX(0);
  }
  46% {
    transform: translate(3%, -6px) rotate(-3deg) scale(1.03);
  }
  88% {
    transform: translate(var(--travel), -8px) rotate(2deg);
  }
}
@keyframes point {
  0% {
    opacity: 0;
    transform: translate(12px, 22px);
  }
  25%,
  86% {
    opacity: 1;
    transform: none;
  }
  32% {
    transform: scale(0.8);
  }
  100% {
    opacity: 0;
    transform: translate(8px, 8px);
  }
}
@keyframes highlight {
  from {
    background: var(--color-surface);
    border-color: var(--color-border);
    color: var(--color-text-muted);
  }
}
@keyframes signal {
  from {
    right: 100%;
    opacity: 0;
  }
  25% {
    opacity: 1;
  }
  to {
    right: 0;
  }
}
@keyframes down {
  from {
    top: 0;
    opacity: 0;
  }
  25% {
    opacity: 1;
  }
  to {
    top: 100%;
  }
}
</style>
