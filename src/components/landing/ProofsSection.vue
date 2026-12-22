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
      to: '/#s-security',
    },
    {
      key: 'verified',
      icon: ProofVerifiedIcon as Component,
      title: p.verified.title,
      text: p.verified.text,
      evidence: null,
      link: p.verified.link,
      to: '/#s-pipeline',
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
    <li v-for="proof in proofs" :key="proof.key" data-testid="proof">
      <RouterLink
        :to="proof.to"
        class="proofs__card landing-card"
        :class="proof.key"
        :aria-labelledby="`proof-${proof.key} action-${proof.key}`"
      >
        <div class="proofs__head">
          <component :is="proof.icon" class="proofs__icon" />
          <h3 :id="`proof-${proof.key}`" class="proofs__title">{{ proof.title }}</h3>
          <svg
            class="trace"
            viewBox="0 0 96 48"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <g v-if="proof.key === 'sealed'">
              <rect x="34" y="6" width="36" height="36" rx="6" stroke-dasharray="3 4" />
              <path d="M4 24h30m36 0h22M46 18h12v12H46z" />
            </g>
            <g v-else-if="proof.key === 'verified'">
              <path d="M4 24h31m34 0h23" />
              <circle cx="52" cy="24" r="17" />
              <path d="m44 24 6 6 10-12" />
            </g>
            <g v-else>
              <path d="M4 34h88M22 34c16 0 12-20 28-20h17c14 0 10 20 25 20" />
              <circle cx="54" cy="14" r="4" fill="var(--section-card)" />
            </g>
          </svg>
        </div>
        <p class="proofs__text">{{ proof.text }}</p>
        <p v-if="proof.evidence" class="proofs__evidence landing-mono" data-testid="proof-evidence">
          {{ proof.evidence }}
        </p>
        <span :id="`action-${proof.key}`" class="proofs__link"
          >{{ proof.link }} <span aria-hidden="true">→</span></span
        >
      </RouterLink>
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
  --ink: var(--section-accent);
  --wash: var(--section-mark);
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: var(--space-4);
  padding: var(--space-6);
  text-decoration: none;
  transition:
    border-color var(--transition),
    box-shadow var(--transition),
    transform var(--transition);
}
.verified {
  --ink: var(--section-ok);
  --wash: var(--color-success-subtle);
}
.real {
  --ink: var(--color-attention);
  --wash: var(--color-attention-subtle);
}
.proofs__head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.proofs__icon {
  box-sizing: content-box;
  padding: var(--space-2);
  background: var(--wash);
  border-radius: var(--radius-md);
  color: var(--ink);
  transition:
    background var(--transition),
    color var(--transition);
}
.trace {
  width: var(--space-24);
  min-width: 0;
  margin-left: auto;
  color: var(--ink);
  opacity: 0.6;
  transition: opacity var(--transition);
}
.proofs__card:is(:focus-visible, :active) {
  border-color: var(--ink);
}
.proofs__card:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: var(--space-1);
}
@media (hover: hover) {
  .proofs__card:hover {
    border-color: var(--ink);
    box-shadow: 0 var(--space-2) var(--space-6) var(--wash);
  }
}
.proofs__card:is(:hover, :focus-visible, :active) .proofs__icon {
  background: var(--ink);
  color: var(--section-on-fill);
}
.proofs__card:is(:hover, :focus-visible, :active) .trace {
  opacity: 1;
}
@media (prefers-reduced-motion: no-preference) {
  @media (hover: hover) {
    .proofs__card:hover {
      transform: translateY(calc(-1 * var(--space-1)));
    }
  }
  .proofs__card:active {
    transform: scale(0.99);
  }
  .proofs__card:is(:hover, :focus-visible, :active) .proofs__link span {
    transform: translateX(var(--space-1));
  }
  .proofs__card:is(:hover, :focus-visible, :active) .trace path {
    animation: draw 550ms ease-out;
  }
}
@keyframes draw {
  from {
    stroke-dasharray: 0 160;
  }
  to {
    stroke-dasharray: 160 160;
  }
}
.proofs__title,
.proofs__evidence {
  color: var(--section-fg);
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
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid var(--section-line);
}
.proofs__link span {
  transition: transform var(--transition);
}
</style>
