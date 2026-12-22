<script setup lang="ts">
import { ref } from 'vue'
import { useSectionStage } from '@/composables/useSectionStage'
import type { LandingTone } from './tones'
import './landing-colors.css'
import './landing.css'

defineProps<{ id: string; tone: LandingTone; label: string }>()

const el = ref<HTMLElement | null>(null)
const { active, later } = useSectionStage(el)
</script>

<template>
  <section
    :id="id"
    ref="el"
    tabindex="-1"
    class="landing-section"
    :class="{ 'is-active': active }"
    :data-tone="tone"
    :aria-label="label"
  >
    <div class="landing-section__inner site-container">
      <slot :active="active" :later="later" />
    </div>
  </section>
</template>
