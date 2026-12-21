<script setup lang="ts">
import { computed, type Component } from 'vue'
import LandingSection from '@/components/landing/LandingSection.vue'
import HeroSection from '@/components/landing/HeroSection.vue'
import ProofsSection from '@/components/landing/ProofsSection.vue'
import ExampleSection from '@/components/landing/ExampleSection.vue'
import TeamSection from '@/components/landing/TeamSection.vue'
import ClosingSection from '@/components/landing/ClosingSection.vue'
import type { LandingTone } from '@/components/landing/tones'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { featuredRun } from '@/data/featured'

const sections: { tone: LandingTone; component: Component }[] = [
  { tone: 'hero', component: HeroSection },
  { tone: 'proofs', component: ProofsSection },
  { tone: 'example', component: ExampleSection },
  { tone: 'team', component: TeamSection },
  { tone: 'closing', component: ClosingSection },
]

const { t } = useLocale()
const data = useSiteData()
const run = computed(() => featuredRun(data.runs))
</script>

<template>
  <div class="landing">
    <LandingSection
      v-for="section in sections"
      :id="`s-${section.tone}`"
      :key="section.tone"
      v-slot="{ active, later }"
      :tone="section.tone"
      :label="t.landing.sections[section.tone]"
    >
      <component :is="section.component" :run="run" :active="active" :later="later" />
    </LandingSection>
  </div>
</template>
