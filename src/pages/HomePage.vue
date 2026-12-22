<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import BaseIcon from '@/components/icons/BaseIcon.vue'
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
        <details
          v-else
          class="topic"
          :data-topic="section.tone"
          :open="section.tone === 'security'"
          @toggle="onToggle"
        >
          <summary class="topic-heading">
            <div class="symbol">
              <FlowIcon v-if="section.tone === 'security'" step="sealed" /><BaseIcon
                v-else
                name="roadmap"
              >
                <circle cx="5" cy="18" r="2" /><circle cx="19" cy="6" r="2" />
                <path d="M7 18h10a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h10" />
              </BaseIcon>
            </div>
            <div>
              <h2 class="band__title">
                {{ section.tone === 'security' ? t.security.title : t.landing.team.title }}
              </h2>
              <span>{{
                section.tone === 'security' ? t.security.teaser : t.landing.team.text
              }}</span>
            </div>
            <svg
              class="toggle"
              viewBox="0 0 32 32"
              aria-hidden="true"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            >
              <path d="M10 16h12" />
              <path class="vertical" d="M16 10v12" />
            </svg>
          </summary>
          <SecurityOverview v-if="section.tone === 'security'" :open="securityOpen" />
          <TeamSection v-else embedded />
        </details>
      </LandingSection>
      <WorksWith v-if="section.tone === 'hero'" />
    </template>
  </div>
</template>

<style scoped>
.topic-heading {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: var(--space-4);

  cursor: pointer;
  list-style: none;
}
.symbol {
  display: grid;
  place-items: center;
  width: var(--space-12);
  height: var(--space-12);
  border-radius: var(--radius-md);
  color: var(--color-accent);
  background: var(--color-accent-wash);
}
.topic[open] .symbol {
  color: var(--color-on-accent);
  background: var(--color-accent);
}
.topic summary::-webkit-details-marker {
  display: none;
}
.topic .toggle {
  display: block;
  border-radius: var(--radius-pill);
  color: var(--color-accent);
  background: var(--color-accent-wash);
  width: var(--space-8);
  height: var(--space-8);
}
.topic[open] .toggle .vertical {
  display: none;
}
.topic[open] summary {
  margin-bottom: var(--space-6);
}
.topic h2 {
  margin: 0 0 var(--space-1);
  font: 600 var(--text-xl)/1.2 var(--font-display);
}
.topic summary:hover h2 {
  color: var(--color-accent);
}
.topic span {
  font-size: var(--text-sm);
  color: var(--section-muted);
  line-height: 1.5;
}
@media (max-width: 540px) {
  .topic-heading {
    gap: var(--space-3);
  }
  .symbol {
    height: var(--space-8);
    width: var(--space-8);
  }
}
</style>
