<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()
</script>

<template>
  <span class="example-tag" data-testid="example-tag">{{ t.common.example }}</span>
</template>

<style scoped>
.example-tag {
  display: inline-block;
  padding: 0 var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  color: var(--color-text-muted);
  font: var(--text-xs) var(--font-mono);
  vertical-align: middle;
}
</style>
