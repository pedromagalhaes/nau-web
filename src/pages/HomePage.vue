<script setup lang="ts">
import { BaseIcon, BaseDisclosure } from '@pedromagalhaes/nau-lib-ui'
import { computed, ref, type Component } from 'vue'
import FlowIcon from '@/components/landing/FlowIcon.vue'
import LandingSection from '@/components/landing/LandingSection.vue'
import PipelinePage from './PipelinePage.vue'
import SecurityOverview from '@/components/landing/SecurityOverview.vue'
import WorksWith from '@/components/landing/WorksWith.vue'
import HeroSection from '@/components/landing/HeroSection.vue'
import TeamSection from '@/components/landing/TeamSection.vue'
import type { LandingTone } from '@/components/landing/tones'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { featuredRun } from '@/data/featured'

const sections: { tone: LandingTone; component: Component }[] = [
  { tone: 'hero', component: HeroSection },
  { tone: 'pipeline', component: PipelinePage },
  { tone: 'security', component: SecurityOverview },
  { tone: 'roadmap', component: TeamSection },
]

const { t } = useLocale()
const securityOpen = ref(true)
function onToggle(event: Event) {
  const panel = event.currentTarget as HTMLDetailsElement
  if (panel.dataset.topic === 'security') securityOpen.value = panel.open
}
const data = useSiteData()
const run = computed(() => featuredRun(data.runs))
</script>

<template>
  <div class="landing">
    <template v-for="section in sections" :key="section.tone">
      <LandingSection
        :id="`s-${section.tone}`"
        v-slot="{ active, later }"
        :tone="section.tone"
        :label="t.landing.sections[section.tone]"
      >
        <component :is="section.component" v-if="section.tone === 'pipeline'" embedded :run="run" />
        <component
          :is="section.component"
          v-else-if="section.tone === 'hero'"
          :run="run"
          :active="active"
          :later="later"
        />
        <BaseDisclosure
          v-else
          :data-topic="section.tone"
          :open="section.tone === 'security'"
          :title="section.tone === 'security' ? t.security.title : t.landing.team.title"
          :description="section.tone === 'security' ? t.security.teaser : t.landing.team.text"
          @toggle="onToggle"
        >
          <template #icon
            ><FlowIcon v-if="section.tone === 'security'" step="sealed" /><BaseIcon
              v-else
              name="roadmap"
            >
              <circle cx="5" cy="18" r="2" /><circle cx="19" cy="6" r="2" />
              <path d="M7 18h10a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h10" /> </BaseIcon
          ></template>
          <SecurityOverview v-if="section.tone === 'security'" :open="securityOpen" />
          <TeamSection v-else embedded />
        </BaseDisclosure>
      </LandingSection>
      <WorksWith v-if="section.tone === 'hero'" />
    </template>
  </div>
</template>
