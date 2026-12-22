<script setup lang="ts">
import { StepTimeline } from '@pedromagalhaes/nau-lib-ui'
import { computed } from 'vue'
import { useLocale } from '@/composables/useLocale'

defineProps<{ embedded?: boolean }>()
const { t } = useLocale()
const icons = [
  'M5 12l5 5L20 6',
  'M3 5h6v6H3zM15 13h6v6h-6zM9 8h6q3 0 3 3v2M5 15v4h5',
  'M4 21V4m0 1q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
  'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
]
const plans = computed(() =>
  t.value.landing.team.plans.map((item, index) => ({ ...item, icon: icons[index]! })),
)
</script>

<template>
  <h2 v-if="!embedded" class="landing-title">{{ t.landing.team.title }}</h2>
  <p v-if="!embedded" class="landing-lead">{{ t.landing.team.text }}</p>
  <StepTimeline
    :replay-label="t.landing.hero.replay"
    topic="roadmap"
    :label="t.landing.team.title"
    :items="plans"
  />
</template>
