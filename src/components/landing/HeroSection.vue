<script setup lang="ts">
import { BaseButton } from '@pedromagalhaes/nau-lib-ui'
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useSteps } from '@pedromagalhaes/nau-lib-core'
import AgentDiagram from './AgentDiagram.vue'
import LimitOfflineIcon from '../icons/LimitOfflineIcon.vue'
import LimitProxyIcon from '../icons/LimitProxyIcon.vue'
import { useLocale } from '@/composables/useLocale'
import type { RunEntry } from '@/data/types'
import type { Later } from '@pedromagalhaes/nau-lib-core'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t } = useLocale()

const icons = [LimitOfflineIcon, LimitProxyIcon]
const barriers = computed(() => {
  const b = t.value.landing.hero.barriers
  return [b.internet, b.secrets]
})
const lit = useSteps(props, () => barriers.value.length, 400, 450)
</script>

<template>
  <div class="landing-grid hero">
    <div>
      <p class="landing-kicker">{{ t.landing.hero.kicker }}</p>
      <h1 class="landing-title hero__title">{{ t.landing.hero.title }}</h1>
      <p class="landing-lead">{{ t.landing.hero.lead }}</p>
      <div class="hero__actions">
        <RouterLink v-slot="{ href, navigate }" to="/#s-pipeline" custom>
          <BaseButton
            class="hero__button hero__button--primary"
            compact
            :href="href"
            data-testid="how-it-works"
            @click="navigate"
            >{{ t.landing.hero.howItWorks }}</BaseButton
          >
        </RouterLink>
        <BaseButton
          v-if="run?.pr?.url"
          class="hero__button"
          compact
          variant="ghost"
          data-testid="real-pr"
          :href="run.pr.url"
          rel="noopener"
          >{{ t.landing.common.seeRealPr }}</BaseButton
        >
      </div>
    </div>
    <figure class="hero__box landing-card" :class="{ 'is-sealed': lit >= barriers.length }">
      <AgentDiagram :active="active" />
      <figcaption class="landing-sr">{{ t.landing.hero.boxLabel }}</figcaption>

      <ul class="hero__barriers">
        <li
          v-for="(barrier, index) in barriers"
          :key="index"
          class="hero__barrier landing-step"
          :class="{ 'is-on': lit > index }"
          data-testid="barrier"
        >
          <component :is="icons[index]" /> {{ barrier }}
        </li>
      </ul>
    </figure>
  </div>
</template>

<style scoped>
.hero {
  align-items: center;
  row-gap: var(--space-8);
}
.hero .landing-lead {
  max-width: 48ch;
  line-height: 1.45;
}

.hero__title {
  font-size: var(--text-hero);
  line-height: 1.06;
  letter-spacing: -0.045em;
  text-wrap: balance;
  margin-block: var(--space-2) var(--space-3);
  color: var(--section-accent);
  max-width: 12ch;
}
.hero__title::first-line {
  color: var(--section-fg);
}
@media (prefers-reduced-motion: no-preference) {
  .hero__title {
    animation: rise 550ms ease-out;
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(var(--space-3));
    }
  }
}
.landing-kicker {
  font-family: var(--font-mono);
  color: var(--section-accent);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}
@media (max-width: 760px) {
  .hero__title {
    font-size: var(--text-2xl);
  }
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

.hero__box {
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: var(--section-bg);
  transition: border-color var(--transition);
}
.is-sealed {
  border-color: color-mix(in srgb, var(--section-accent) 40%, var(--section-line));
}
.hero__barriers {
  border-top: 1px solid var(--section-line);
  display: grid;
  grid-template-columns: auto auto;
  justify-content: space-evenly;
  gap: var(--space-3);
  padding: var(--space-3);
  margin: 0;
  list-style: none;
}
.hero__barrier {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
}
.hero__barrier svg {
  color: var(--section-muted);
  transition: color var(--transition);
}
.hero__barrier.is-on svg {
  color: var(--section-accent);
}
@media (max-width: 540px) {
  .hero {
    row-gap: var(--space-6);
  }
  .hero__barrier {
    font-size: var(--text-xs);
    gap: var(--space-1);
  }
}
</style>
