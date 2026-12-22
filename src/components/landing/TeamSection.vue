<script setup lang="ts">
import TopicTimeline from './TopicTimeline.vue'
import { useLocale } from '@/composables/useLocale'

defineProps<{ embedded?: boolean }>()
const { t } = useLocale()
</script>

<template>
  <h2 v-if="!embedded" class="landing-title">{{ t.landing.team.title }}</h2>
  <p v-if="!embedded" class="landing-lead">{{ t.landing.team.text }}</p>
  <TopicTimeline topic="roadmap" :label="t.landing.team.title" :items="t.landing.team.plans" />
</template>
