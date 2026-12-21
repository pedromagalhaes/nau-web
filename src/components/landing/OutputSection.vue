<script setup lang="ts">
import { computed } from 'vue'
import CountUp from './CountUp.vue'
import { passedChecks, ticketKey } from './runFacts'
import { useSteps } from './useSteps'
import { useLocale } from '@/composables/useLocale'
import { formatUsd } from '@/data/format'
import type { RunEntry } from '@/data/types'
import type { Later } from '@/composables/useSectionStage'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t, locale } = useLocale()

const checks = computed(() => passedChecks(props.run))
const lit = useSteps(props, () => 1, 1400, 0)
const state = computed(() => {
  const pr = props.run?.pr
  if (!pr) return null
  return lit.value > 0 ? pr.state : 'open'
})
const files = computed(() => Object.values(t.value.landing.story.files))
const checksOf = (n: number) => `${Math.round(n)}/${checks.value?.total ?? 0}`
</script>

<template>
  <div class="landing-grid">
    <div>
      <p class="landing-kicker">{{ t.landing.output.kicker }}</p>
      <h2 class="landing-title">{{ t.landing.output.title }}</h2>
      <figure class="output__quote">
        <figcaption class="landing-mono">{{ t.landing.output.changed }}</figcaption>
        <del data-testid="headline-before">{{ t.landing.story.headlineBefore }}</del>
        <ins data-testid="headline-after">{{ t.home.pitch }}</ins>
        <p class="output__note">{{ t.landing.output.note.replace('{key}', ticketKey(run)) }}</p>
      </figure>
    </div>
    <article class="landing-card output__card">
      <header class="output__head">
        <b>
          {{ t.landing.story.prTitle }}
          <a v-if="run?.pr" data-testid="real-pr" :href="run.pr.url ?? undefined" rel="noopener"
            >#{{ run.pr.number }}</a
          >
        </b>
        <span
          class="landing-tag"
          :class="{ 'landing-tag--real': state === 'merged' }"
          data-testid="pr-state"
          >{{ state ? t.landing.output.states[state] : '-' }}</span
        >
      </header>
      <p class="landing-mono output__branch">
        {{ t.landing.story.branch }} → main · {{ t.landing.output.openedBy }}
      </p>
      <pre class="landing-mono output__files">{{ files.join('\n') }}</pre>
      <footer class="output__meta">
        <span v-if="run?.risk" class="landing-tag landing-mono">risk:{{ run.risk }}</span>
        <span>
          {{ t.landing.output.checks }}
          <CountUp :value="checks?.passed ?? null" :active="active" :format="checksOf" />
        </span>
        <span>{{ formatUsd(run?.costUsd ?? null, locale) }}</span>
      </footer>
    </article>
  </div>
</template>

<style scoped>
.output__quote {
  display: grid;
  gap: var(--space-2);
  margin: var(--space-6) 0 0;
}

.output__quote figcaption {
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--section-muted);
  text-transform: uppercase;
}

.output__quote del {
  color: var(--section-muted);
}

.output__quote ins {
  background: var(--section-mark);
  font-weight: 700;
  text-decoration: none;
}

.output__note {
  font-size: var(--text-sm);
  color: var(--section-muted);
}

.output__head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  align-items: center;
}

.output__head a {
  color: var(--section-accent);
}

.output__branch {
  margin-top: var(--space-2);
  font-size: var(--text-xs);
  color: var(--section-muted);
}

.output__files {
  margin: var(--space-4) 0;
  font-size: var(--text-sm);
  color: var(--section-ok);
  white-space: pre-wrap;
}

.output__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  align-items: center;
  font-size: var(--text-sm);
}
</style>
