<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useCountUp } from '@/composables/useCountUp'

const props = defineProps<{
  value: number | null
  active: boolean
  format: (n: number) => string
}>()

const current = useCountUp(toRef(props, 'value'), toRef(props, 'active'))
const shown = computed(() => (current.value === null ? '-' : props.format(current.value)))
const final = computed(() => (props.value === null ? '-' : props.format(props.value)))
</script>

<template>
  <span class="count-up">
    <span aria-hidden="true">{{ shown }}</span>
    <span class="landing-sr" data-testid="count-final">{{ final }}</span>
  </span>
</template>
