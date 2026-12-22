<script setup lang="ts">
import { BaseIcon } from '@pedromagalhaes/nau-lib-ui'
</script>
<template>
  <BaseIcon name="ubuntu">
    <circle cx="12" cy="12" r="11.5" fill="currentColor" stroke="none" />
    <g
      v-for="angle in [0, 120, 240]"
      :key="angle"
      :transform="`rotate(${angle} 12 12)`"
      stroke="var(--color-on-accent)"
    >
      <circle cx="4.3" cy="12" r="1.5" stroke="none" fill="var(--color-on-accent)" />
      <path
        d="M6.5 9.9A5.9 5.9 0 0 1 11.6 6.1M12.9 6.16A5.9 5.9 0 0 1 15.8 7.5"
        stroke-width="2.1"
        stroke-linecap="butt"
      />
    </g>
  </BaseIcon>
</template>
