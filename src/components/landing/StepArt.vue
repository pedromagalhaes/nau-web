<script setup lang="ts">
import type { PipelineStepKey } from '@/i18n/types'

defineProps<{ stage: PipelineStepKey }>()
</script>

<template>
  <svg
    viewBox="0 0 360 140"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    stroke-width="2.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <g opacity=".35" stroke-width="1.5">
      <path
        v-for="direction in [-1, 1]"
        :key="direction"
        :transform="`translate(180 70) scale(${direction} 1)`"
        d="M-170-28h48l16 16h26m-86 40h48l16-16h22"
      />
      <circle cx="180" cy="70" r="65" stroke-dasharray="2 7" />
    </g>
    <path class="signal" d="M20 70H340" stroke-dasharray="6 8" />
    <circle cx="180" cy="70" r="56" fill="var(--color-bg)" stroke="var(--color-border)" />
    <g class="picture">
      <g v-if="stage === 'jira'">
        <rect x="151" y="33" width="58" height="74" rx="8" class="paper" />
        <path d="M163 49h17m-17 14h34m-34 11h29m-29 17h8m10 0h8" />
      </g>
      <g v-else>
        <rect x="143" y="36" width="64" height="66" rx="8" class="paper" />
        <path d="M154 51h41m-41 13h20m-20 13h11" />
        <circle cx="196" cy="78" r="22" fill="var(--color-bg)" />
        <path d="m212 94 13 13" stroke-width="5" />
        <path d="m186 78 7 7 13-15" stroke="var(--color-success)" stroke-width="3" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
svg {
  width: 100%;
  max-height: 9rem;
  color: var(--color-accent);
  align-self: center;
}
.paper {
  fill: var(--color-accent-wash);
}
.badge {
  stroke: var(--color-success);
  fill: var(--color-success);
}
.inverse {
  stroke: var(--color-on-accent);
}
@media (prefers-reduced-motion: no-preference) {
  .picture {
    animation: arrive 320ms ease-out;
  }
  .signal {
    animation: trace 750ms ease-out;
  }
}
@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(var(--space-2));
  }
}
@keyframes trace {
  from {
    stroke-dashoffset: 56;
  }
}
@media (max-width: 760px) {
  svg {
    max-height: 6rem;
    grid-row: 1;
  }
}
</style>
