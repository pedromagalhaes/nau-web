<script setup lang="ts">
import { BaseIcon } from '@pedromagalhaes/nau-lib-ui'
import type { ExampleStep } from '@/i18n/types'

defineProps<{ step: ExampleStep }>()
const paths: Record<ExampleStep, string> = {
  ticket: 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M14 5v2m0 4v2m0 4v2',
  approval: 'M12 20H3a6 6 0 0 1 11-3 M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M15 12l2 2 5-5',
  sealed: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  risk: 'M12 3l8 3v6q0 5-8 9-8-4-8-9V6z M12 8v4m0 3v.2',
  checks: 'M3 7l2 2 4-5m3 3h9 M3 16l2 2 4-5m3 3h9',
  pr: 'M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M5 7v10 M7 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M20 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M18 17V9q0-4-4-4h-3m3-3-3 3 3 3',
}
</script>
<template>
  <BaseIcon :name="step"><path :d="paths[step]" /></BaseIcon>
</template>
