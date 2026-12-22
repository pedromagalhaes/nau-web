<script setup lang="ts">
import { InfoStrip } from '@pedromagalhaes/nau-lib-ui'
import type { ExampleStep } from '@/i18n/types'
import FlowIcon from './FlowIcon.vue'

defineProps<{ icon?: ExampleStep }>()
</script>

<template>
  <InfoStrip
    ><template #icon><FlowIcon :step="icon ?? 'sealed'" /></template><slot
  /></InfoStrip>
</template>
