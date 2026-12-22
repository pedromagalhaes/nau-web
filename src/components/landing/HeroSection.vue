<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useSteps } from './useSteps'
import WorksWith from './WorksWith.vue'
import { useLocale } from '@/composables/useLocale'
import { AGENT_BUDGET_USD, AGENT_TIMEOUT_MS } from '@/config/limits'
import { formatDuration, formatUsd } from '@/data/format'
import type { RunEntry } from '@/data/types'
import type { Later } from '@/composables/useSectionStage'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t, locale } = useLocale()

const barriers = computed(() => {
  const b = t.value.landing.hero.barriers
  return [
    b.internet,
    b.secrets,
    b.budget.replace('{usd}', formatUsd(AGENT_BUDGET_USD, locale.value)),
    b.time.replace('{time}', formatDuration(AGENT_TIMEOUT_MS, locale.value)),
  ]
})
const lit = useSteps(props, () => barriers.value.length, 400, 450)
</script>

<template>
  <div class="landing-grid hero">
    <div>
      <p class="landing-kicker">{{ t.landing.hero.kicker }}</p>
      <h1 class="landing-title hero__title">{{ t.landing.hero.title }}</h1>
      <p class="landing-lead">{{ t.landing.hero.lead }}</p>
      <div class="hero__actions">
        <RouterLink
          to="/pipeline"
          class="hero__button hero__button--primary"
          data-testid="how-it-works"
          >{{ t.landing.hero.howItWorks }}</RouterLink
        >
        <a
          v-if="run?.pr?.url"
          class="hero__button"
          data-testid="real-pr"
          :href="run.pr.url"
          rel="noopener"
          >{{ t.landing.common.seeRealPr }}</a
        >
      </div>
      <WorksWith />
    </div>
    <figure class="hero__box landing-card" :class="{ 'is-sealed': lit >= barriers.length }">
      <figcaption class="hero__caption">{{ t.landing.hero.boxLabel }}</figcaption>
      <p class="hero__agent landing-mono">{{ t.landing.hero.agent }}</p>
      <ul class="hero__barriers">
        <li
          v-for="(barrier, index) in barriers"
          :key="index"
          class="hero__barrier landing-step"
          :class="{ 'is-on': lit > index }"
          data-testid="barrier"
        >
          {{ barrier }}
        </li>
      </ul>
    </figure>
  </div>
</template>

<style scoped>
.hero {
  padding-block: var(--space-8);
}

.hero__title {
  font-size: clamp(2rem, 4vw, 2.75rem);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-6);
}

.hero__button {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--section-line);
  border-radius: var(--radius-sm);
  background: var(--section-card);
  color: var(--section-fg);
  font: inherit;
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.hero__button--primary {
  border-color: var(--section-accent);
  background: var(--section-accent);
  color: var(--section-on-fill);
}

.hero__box {
  margin: 0;
  padding: 0;
}

.hero__caption {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--section-line);
  font-size: var(--text-sm);
  font-weight: 600;
}

.hero__agent {
  margin: 0;
  padding: var(--space-3) var(--space-4) 0;
  font-size: var(--text-sm);
  color: var(--section-muted);
}

.hero__barriers {
  margin: 0;
  padding: var(--space-2) var(--space-4) var(--space-4);
  list-style: none;
}

.hero__barrier {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--section-line);
  font-size: var(--text-sm);
}

.hero__barrier:last-child {
  border-bottom: 0;
}

.hero__barrier::before {
  content: '✓';
  color: var(--section-muted);
}

.hero__barrier.is-on::before {
  color: var(--section-ok);
}
</style>
