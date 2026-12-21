<script setup lang="ts">
import { computed } from 'vue'
import { useSteps } from './useSteps'
import { useLocale } from '@/composables/useLocale'
import type { RunEntry } from '@/data/types'
import type { Later } from '@/composables/useSectionStage'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t } = useLocale()

const hops = computed(() => Object.values(t.value.landing.repos.hops))
const lit = useSteps(props, () => hops.value.length, 500, 600)
</script>

<template>
  <div>
    <p class="landing-kicker">{{ t.landing.repos.kicker }}</p>
    <h2 class="landing-title">{{ t.landing.repos.title }}</h2>
    <span class="landing-tag landing-tag--planned">{{ t.landing.repos.notYet }}</span>
    <div class="repos__map" :class="{ 'is-on': lit > 0 }">
      <div class="repos__libs">
        <div class="repos__node landing-card" data-testid="repo-node">
          <b class="landing-mono">nau-lib-ui</b>
          <p>{{ t.landing.repos.nodes.ui }}</p>
        </div>
        <div class="repos__node landing-card" data-testid="repo-node">
          <b class="landing-mono">nau-lib-core</b>
          <p>{{ t.landing.repos.nodes.core }}</p>
        </div>
      </div>
      <div class="repos__arrow" aria-hidden="true">→</div>
      <div class="repos__node repos__node--site landing-card" data-testid="repo-node">
        <b class="landing-mono">nau-web</b>
        <p>{{ t.landing.repos.nodes.web }}</p>
      </div>
    </div>
    <ol class="repos__hops">
      <li
        v-for="(hop, index) in hops"
        :key="hop"
        class="landing-step"
        :class="{ 'is-on': lit > index }"
        data-testid="repo-hop"
      >
        {{ hop }}
      </li>
    </ol>
  </div>
</template>

<style scoped>
.repos__map {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: var(--space-6);
  align-items: center;
  margin-top: var(--space-8);
}

.repos__libs {
  display: grid;
  gap: var(--space-4);
}

.repos__node {
  box-shadow: none;
}

.repos__node p {
  margin-top: var(--space-1);
  color: var(--section-muted);
}

.repos__node--site {
  background: var(--section-mark);
}

.repos__arrow {
  font-size: var(--text-xl);
  color: var(--section-muted);
}

.repos__map.is-on .repos__arrow {
  color: var(--section-accent);
}

.repos__hops {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin: var(--space-8) 0 0;
  padding: 0;
  list-style: none;
}

.repos__hops li {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--section-line);
  border-radius: var(--radius-pill);
  font-size: var(--text-sm);
}

.repos__hops li.is-on {
  border-color: var(--section-accent);
}

@media (max-width: 760px) {
  .repos__map {
    grid-template-columns: 1fr;
  }

  .repos__arrow {
    transform: rotate(90deg);
    justify-self: center;
  }
}
</style>
