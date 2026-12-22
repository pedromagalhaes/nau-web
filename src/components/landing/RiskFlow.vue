<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { passedChecks } from './runFacts'
import { useLocale } from '@/composables/useLocale'
import { RISK_LEVELS, type RunEntry } from '@/data/types'
import { riskTone } from '@/data/status'
import StatusLabel from '@/components/StatusLabel.vue'
import FlowRule from './FlowRule.vue'
import ReplayButton from './ReplayButton.vue'
import FlowIcon from './FlowIcon.vue'

const props = defineProps<{ run: RunEntry | null }>()
const { t } = useLocale()
const copy = computed(() => t.value.pipeline.risk)
const replay = ref(0)
const checks = computed(() => (props.run?.risk === 'R3' ? [] : (props.run?.checks ?? [])))
const reduced = useReducedMotion()
const stage = ref<'risk' | 'checks' | 'result'>('risk')
const cycle = ref(0)
const stepMs = 5000
const stepDuration = stepMs + 'ms'
const icon = computed(() => {
  if (!checks.value.length || reduced.value) return 'sealed'
  if (stage.value === 'result') return props.run?.pr ? 'pr' : 'sealed'
  return stage.value
})
const caption = computed(() => {
  const run = props.run
  const risk = run?.risk
  const rule = t.value.pipeline.steps.shield.does
  if (risk === 'R3') return copy.value.blocked
  if (!checks.value.length || reduced.value) return rule
  if (stage.value === 'risk')
    return risk
      ? risk + ' · ' + copy.value.levels[risk].what
      : t.value.pipeline.steps.shield.summary
  if (stage.value === 'checks') return copy.value.testing
  const result = passedChecks(run)
  if (!result || result.passed !== result.total) return rule
  const outcome = run?.pr
    ? copy.value.opened.replace('{number}', String(run.pr.number))
    : t.value.run.noPr
  return copy.value.passed.replace('{count}', String(result.total)) + ' ' + outcome
})

watch(
  [checks, reduced, replay],
  (_, __, cleanup) => {
    stage.value = 'risk'
    cycle.value++
    if (!checks.value.length || reduced.value) return
    const timer = window.setInterval(() => {
      if (stage.value === 'risk') stage.value = 'checks'
      else if (stage.value === 'checks') stage.value = 'result'
      else {
        stage.value = 'risk'
        cycle.value++
      }
    }, stepMs)
    cleanup(() => window.clearInterval(timer))
  },
  { immediate: true },
)
</script>

<template>
  <section class="risk" data-testid="risk">
    <div class="panel">
      <div :key="cycle" class="scene" :data-stage="stage">
        <div class="scale flow-highlight">
          <h4><FlowIcon step="risk" />{{ copy.title }}</h4>
          <ol class="levels">
            <li
              v-for="level in RISK_LEVELS"
              :key="level"
              data-testid="risk-level"
              :aria-current="run?.risk === level ? 'true' : undefined"
            >
              <StatusLabel :tone="riskTone(level)" :text="level" />
              <span data-testid="risk-outcome">{{ copy.levels[level].outcome }}</span>
            </li>
          </ol>
        </div>
        <div v-if="checks.length" class="wire" aria-hidden="true"><i /></div>
        <div class="results" :class="{ 'flow-highlight': checks.length }">
          <h4><FlowIcon step="checks" />{{ t.pipeline.steps.shield.owner }}</h4>
          <ol v-if="checks.length" class="checks">
            <li
              v-for="(check, index) in checks"
              :key="check.name"
              :style="{ '--check-index': index }"
            >
              <span
                class="mark"
                :class="{ failed: !check.passed }"
                role="img"
                :aria-label="check.passed ? t.run.passed : t.run.failed"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path :d="check.passed ? 'M3 8l3 3 7-7' : 'M4 4l8 8m0-8-8 8'" />
                </svg>
              </span>
              {{ copy.labels[check.name] ?? check.name }}
            </li>
          </ol>
          <p v-else>{{ run ? t.run.noChecks : t.pipeline.steps.shield.summary }}</p>
        </div>
      </div>
      <ReplayButton v-if="checks.length" @click="replay++" />
      <FlowRule :icon="icon">{{ caption }}</FlowRule>
    </div>
  </section>
</template>

<style scoped>
.risk {
  grid-column: 1/-1;
  min-width: 0;
  container-type: inline-size;
  font-size: var(--text-sm);
  line-height: 1.45;
}
.panel {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}
.scene {
  --step: v-bind(stepDuration);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8) var(--space-6);
  background:
    radial-gradient(var(--color-border) 0.8px, transparent 1px) center / var(--space-4)
      var(--space-4),
    linear-gradient(120deg, var(--color-bg), var(--color-accent-wash));
}
.scale,
.results {
  flex: 1;
  min-width: 0;
  max-width: 27rem;
  padding: var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-bg);
}
.scale {
  outline: 1px dashed var(--color-accent);
  outline-offset: var(--space-1);
}
.scale + .results {
  margin-left: var(--space-6);
}
h4,
.checks li {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
h4 {
  margin: 0 0 var(--space-4);
  font: 600 var(--text-base) var(--font-display);
}
.icon {
  color: var(--color-accent);
}
ol {
  display: grid;
  list-style: none;
  padding: 0;
  margin: 0;
}
.levels {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-1);
}
.levels li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) 0;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  text-align: center;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  overflow-wrap: anywhere;
}
.levels [aria-current] {
  border-color: var(--color-accent);
  background: var(--color-accent-wash);
  font-weight: 600;
  color: var(--color-accent-strong);
}
.levels [aria-current] :deep(.status-label) {
  color: var(--color-accent);
  background: var(--color-bg);
}
.wire {
  width: 9%;
  height: 2px;
  position: relative;
  background: var(--color-accent);
}
.wire i {
  position: absolute;
  top: 50%;
  right: 0;
  width: var(--space-3);
  height: var(--space-3);
  transform: translate(50%, -50%);
  border-radius: 3px;
  background: var(--color-accent);
  box-shadow: 0 0 0 2px var(--color-bg);
}
.checks {
  --check-index: 0;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}
.checks li {
  overflow-wrap: anywhere;
}
.mark {
  flex: none;
  display: grid;
  place-items: center;
  width: 1.2rem;
  height: 1.2rem;
  background: var(--color-success-subtle);
  color: var(--color-success);
  border-radius: 50%;
}
.mark.failed {
  color: var(--color-danger);
  background: var(--color-danger-subtle);
}
.mark svg {
  width: 80%;
}
@container (max-width: 700px) {
  .rule {
    min-height: calc(2lh + var(--space-6) + 1px);
  }
}
@container (max-width: 400px) {
  .rule {
    min-height: calc(3lh + var(--space-6) + 1px);
  }
}
@container (max-width: 800px) {
  .scene {
    flex-direction: column;
    padding: var(--space-6) var(--space-4) var(--space-4);
  }
  .scale,
  .results {
    width: 100%;
    padding: var(--space-3);
    box-sizing: border-box;
  }
  .wire {
    width: 2px;
    height: var(--space-8);
  }
  .wire i {
    top: 100%;
    right: 50%;
  }
  .scale + .results {
    margin: var(--space-6) 0 0;
  }
  .checks {
    font-size: var(--text-xs);
  }
}
@container (max-width: 315px) {
  .levels {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .checks {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .levels [aria-current] {
    animation: classify 0.75s 0.2s backwards;
  }
  .wire i {
    animation: send 0.65s calc(var(--step) - 0.65s) backwards;
  }
  .results {
    --arrival: var(--step);
  }
  .mark {
    animation: verify 0.5s calc(var(--step) + 0.1s + var(--check-index) * 0.48s) backwards;
  }
  @container (max-width:800px) {
    .wire i {
      animation-name: down;
    }
  }
}
@keyframes classify {
  from {
    border-color: transparent;
    background: transparent;
  }
  65% {
    transform: scale(1.06);
    box-shadow: 0 0 0 var(--space-1) var(--color-accent-wash);
  }
}
@keyframes send {
  from {
    right: 100%;
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
}
@keyframes down {
  from {
    top: 0;
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
}
@keyframes verify {
  0% {
    background: var(--color-border);
    color: transparent;
  }
  15%,
  65% {
    background: var(--color-attention);
    color: transparent;
    transform: scale(0.85);
  }
  85% {
    transform: scale(1.15);
  }
}
</style>
