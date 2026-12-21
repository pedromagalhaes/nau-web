<script setup lang="ts">
import { computed, type Component } from 'vue'
import LandingSection from '@/components/landing/LandingSection.vue'
import HeroSection from '@/components/landing/HeroSection.vue'
import InputSection from '@/components/landing/InputSection.vue'
import BoxSection from '@/components/landing/BoxSection.vue'
import ShieldSection from '@/components/landing/ShieldSection.vue'
import KeysSection from '@/components/landing/KeysSection.vue'
import OutputSection from '@/components/landing/OutputSection.vue'
import ReposSection from '@/components/landing/ReposSection.vue'
import ResultsSection from '@/components/landing/ResultsSection.vue'
import type { LandingTone } from '@/components/landing/tones'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { featuredRun } from '@/data/featured'

const sections: { tone: LandingTone; component: Component }[] = [
  { tone: 'hero', component: HeroSection },
  { tone: 'input', component: InputSection },
  { tone: 'box', component: BoxSection },
  { tone: 'shield', component: ShieldSection },
  { tone: 'keys', component: KeysSection },
  { tone: 'output', component: OutputSection },
  { tone: 'repos', component: ReposSection },
  { tone: 'results', component: ResultsSection },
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
