<script setup lang="ts">
import { computed, type Component } from 'vue'
import { RouterLink } from 'vue-router'
import { ticketKey } from './runFacts'
import { useLocale } from '@/composables/useLocale'
import { AGENT_BUDGET_USD } from '@/config/limits'
import { formatUsd } from '@/data/format'
import type { RunEntry } from '@/data/types'
import ProofSealedIcon from '@/components/icons/ProofSealedIcon.vue'
import ProofVerifiedIcon from '@/components/icons/ProofVerifiedIcon.vue'
import ProofRealIcon from '@/components/icons/ProofRealIcon.vue'

const props = defineProps<{ run: RunEntry | null }>()
const { t, locale } = useLocale()

const proofs = computed(() => {
  const p = t.value.landing.proofs
  const evidence =
    props.run && props.run.costUsd !== null
      ? p.real.evidence
          .replace('{key}', ticketKey(props.run))
          .replace('{cost}', formatUsd(props.run.costUsd, locale.value))
      : null
  return [
    {
      key: 'sealed',
      icon: ProofSealedIcon as Component,
      title: p.sealed.title,
      text: p.sealed.text.replace('{budget}', formatUsd(AGENT_BUDGET_USD, locale.value)),
      evidence: null,
      link: p.sealed.link,
      to: '/security',
    },
    {
      key: 'verified',
      icon: ProofVerifiedIcon as Component,
      title: p.verified.title,
      text: p.verified.text,
      evidence: null,
      link: p.verified.link,
      to: '/pipeline',
    },
    {
      key: 'real',
      icon: ProofRealIcon as Component,
      title: p.real.title,
      text: p.real.text,
      evidence,
      link: p.real.link,
      to: '/runs',
    },
  ]
})
</script>

<template>
  <h2 class="landing-title">{{ t.landing.proofs.title }}</h2>
  <ul class="proofs">
    <li
      v-for="proof in proofs"
      :key="proof.key"
      class="proofs__card landing-card"
      data-testid="proof"
    >
      <div class="proofs__head">
        <component :is="proof.icon" />
        <h3 class="proofs__title">{{ proof.title }}</h3>
      </div>
      <p class="proofs__text">{{ proof.text }}</p>
      <p v-if="proof.evidence" class="proofs__evidence landing-mono" data-testid="proof-evidence">
        {{ proof.evidence }}
      </p>
      <RouterLink :to="proof.to" class="proofs__link">{{ proof.link }} →</RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.proofs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
  margin: var(--space-6) 0 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 760px) {
  .proofs {
    grid-template-columns: 1fr;
  }
}

.proofs__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.proofs__head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.proofs__title {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: 600;
}

.proofs__text {
  flex: 1;
  margin: 0;
  font-size: var(--text-sm);
  line-height: 1.6;
  color: var(--section-muted);
}

.proofs__evidence {
  margin: 0;
  font-size: var(--text-sm);
}

.proofs__link {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--section-accent);
  text-decoration: none;
}

.proofs__link:hover {
  text-decoration: underline;
}
</style>
