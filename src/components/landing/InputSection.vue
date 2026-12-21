<script setup lang="ts">
import { computed } from 'vue'
import { ticketKey } from './runFacts'
import { useSteps } from './useSteps'
import { useLocale } from '@/composables/useLocale'
import type { RunEntry } from '@/data/types'
import type { Later } from '@/composables/useSectionStage'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t } = useLocale()

const tickets = computed(() => {
  const copy = t.value.landing.input
  const example = t.value.landing.common.example
  return [
    {
      ...copy.tickets.marketing,
      type: t.value.landing.story.type,
      repo: props.run?.targetRepo ?? '-',
      tag: `${t.value.landing.common.real} · ${ticketKey(props.run)}`,
      real: true,
    },
    { ...copy.tickets.support, repo: 'nau-lib-core', tag: example, real: false },
    { ...copy.tickets.design, repo: 'nau-lib-ui', tag: example, real: false },
    { ...copy.tickets.product, repo: copy.notSure, tag: example, real: false },
  ]
})
const lit = useSteps(props, () => tickets.value.length, 150, 250)
</script>

<template>
  <div>
    <p class="landing-kicker">{{ t.landing.input.kicker }}</p>
    <h2 class="landing-title">{{ t.landing.input.title }}</h2>
    <ul class="input__tickets">
      <li
        v-for="(ticket, index) in tickets"
        :key="ticket.department"
        class="input__ticket landing-step"
        :class="{ 'is-on': lit > index }"
        data-testid="ticket"
      >
        <div class="input__head">
          <span class="landing-mono">{{ ticket.department }}</span>
          <span class="landing-tag" :class="{ 'landing-tag--real': ticket.real }">{{
            ticket.tag
          }}</span>
        </div>
        <p class="input__request">“{{ ticket.request }}”</p>
        <div class="input__meta">
          <span class="landing-tag">{{ ticket.type }}</span>
          <span class="landing-tag landing-mono" data-testid="ticket-repo">{{ ticket.repo }}</span>
        </div>
      </li>
    </ul>
    <p class="input__fields">
      {{ t.landing.input.fields }}
      <span class="landing-tag landing-tag--planned"
        >{{ t.landing.input.notSure }} · {{ t.landing.common.planned }}</span
      >
    </p>
  </div>
</template>

<style scoped>
.input__tickets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: var(--space-4);
  margin: var(--space-8) 0 0;
  padding: 0;
  list-style: none;
}

.input__ticket {
  padding: var(--space-4);
  border: 1px solid var(--section-line);
  border-radius: var(--radius-sm);
  background: var(--section-card);
}

.input__head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--section-muted);
}

.input__request {
  margin: var(--space-3) 0;
  font-weight: 500;
}

.input__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.input__fields {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
  margin-top: var(--space-8);
  color: var(--section-muted);
}
</style>
