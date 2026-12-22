<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()
</script>

<template>
  <div class="infrastructure" data-testid="agent-infrastructure">
    <b><i class="github" aria-hidden="true" />{{ t.pipeline.approval.actions }}</b>
  </div>
</template>

<style scoped>
.infrastructure {
  position: absolute;
  inset: 0 33.333% 0 var(--space-3);
  border: 1px solid var(--section-accent);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--section-bg) 92%, var(--section-accent));
  color: var(--section-fg);
  font-size: var(--text-xs);
  padding: var(--space-3) 0;
}
b {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  font-weight: 600;
}
.github {
  width: 20px;
  height: 20px;
  background: currentColor;
  mask: url('@/assets/logos/github-light.svg') left center / auto 100% no-repeat;
}
@container (max-width: 580px) {
  .infrastructure {
    left: var(--space-1);
    padding: var(--space-2) 0;
  }
  .github {
    width: var(--space-4);
    height: var(--space-4);
  }
}
</style>
