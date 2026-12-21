<script setup lang="ts">
import { computed } from 'vue'
import { useSteps } from './useSteps'
import { useLocale } from '@/composables/useLocale'
import { RISK_LEVELS, type RunEntry } from '@/data/types'
import type { Later } from '@/composables/useSectionStage'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t } = useLocale()

const levels = computed(() => {
  const s = t.value.landing.shield
  const outcome = {
    R0: s.outcomes.pr,
    R1: s.outcomes.pr,
    R2: s.outcomes.draft,
    R3: s.outcomes.blocked,
  }
  return RISK_LEVELS.map((level) => ({ level, text: s.levels[level], outcome: outcome[level] }))
})
const checks = computed(() => props.run?.checks ?? [])
// Step 1 settles the pointer, then one step per check.
const lit = useSteps(props, () => checks.value.length + 1, 600, 300)
const current = computed(() => (lit.value > 0 ? (props.run?.risk ?? null) : null))
</script>

<template>
  <div class="landing-grid">
    <div>
      <p class="landing-kicker">{{ t.landing.shield.kicker }}</p>
      <h2 class="landing-title">{{ t.landing.shield.title }}</h2>
      <p class="landing-lead">{{ t.landing.shield.lead }}</p>
    </div>
    <div class="shield__stage">
      <ol class="shield__scale">
        <li
          v-for="item in levels"
          :key="item.level"
          class="shield__level landing-card"
          data-testid="risk-level"
          :data-level="item.level"
          :aria-current="current === item.level ? 'true' : undefined"
        >
          <b class="landing-mono">{{ item.level }}</b>
          <span>{{ item.text }}</span>
          <span class="landing-tag" data-testid="risk-outcome">{{ item.outcome }}</span>
        </li>
      </ol>
      <div>
        <p class="shield__checks-title">{{ t.landing.shield.checksTitle }}</p>
        <ul v-if="checks.length" class="shield__checks">
          <li
            v-for="(check, index) in checks"
            :key="check.name"
            class="landing-step landing-mono"
            :class="{ 'is-on': lit > index + 1 }"
            data-testid="shield-check"
          >
            {{ check.name }}
          </li>
        </ul>
        <p v-else class="landing-lead">{{ t.common.notRecorded }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shield__stage {
  display: grid;
  gap: var(--space-6);
}

.shield__scale {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.shield__level {
  display: grid;
  grid-template-columns: 2.5rem 1fr auto;
  gap: var(--space-3);
  align-items: center;
  padding: var(--space-3) var(--space-4);
  box-shadow: none;
  transition:
    outline-color 0.3s ease,
    transform 0.3s ease;
  outline: 2px solid transparent;
}

.shield__level[aria-current='true'] {
  outline-color: var(--section-accent);
  transform: translateX(var(--space-2));
}

.shield__checks-title {
  font-weight: 700;
}

.shield__checks {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: var(--space-3) 0 0;
  padding: 0;
  list-style: none;
}

.shield__checks li {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--section-line);
  border-radius: var(--radius-sm);
  background: var(--section-card);
  font-size: var(--text-sm);
}

.shield__checks li.is-on::after {
  content: ' ✓';
  color: var(--section-ok);
}
</style>
