<script setup lang="ts">
import type { ExampleStep } from '@/i18n/types'
import FlowIcon from './FlowIcon.vue'

defineProps<{ icon?: ExampleStep }>()
</script>

<template>
  <div class="rule">
    <FlowIcon :step="icon ?? 'sealed'" />
    <div><slot /></div>
  </div>
</template>

<style scoped>
.rule {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  text-align: left;
  justify-content: center;
  background: var(--color-bg);
  padding: var(--space-3);
  border-top: 1px solid var(--color-border);
  font-weight: 600;
}
.icon {
  color: var(--color-accent);
}
</style>
