<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'
const { t } = useLocale()
</script>
<template>
  <button
    type="button"
    class="replay"
    :aria-label="t.landing.hero.replay"
    :title="t.landing.hero.replay"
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
      <path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
    </svg>
  </button>
</template>
<style scoped>
.replay {
  display: none;
  position: absolute;
  top: var(--space-1);
  right: var(--space-1);
  width: var(--space-8);
  height: var(--space-8);
  place-items: center;
  padding: 0;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  color: var(--color-accent);
  cursor: pointer;
}
.replay:is(:hover, :focus-visible) {
  border-color: currentColor;
}
.replay svg {
  width: var(--space-4);
}
@media (prefers-reduced-motion: no-preference) {
  .replay {
    display: grid;
  }
}
</style>
