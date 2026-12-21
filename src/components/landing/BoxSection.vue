<script setup lang="ts">
import { computed } from 'vue'
import CountUp from './CountUp.vue'
import { ticketKey } from './runFacts'
import { useSteps } from './useSteps'
import { useLocale } from '@/composables/useLocale'
import { AGENT_BUDGET_USD } from '@/config/limits'
import { formatShare, formatUsd } from '@/data/format'
import type { RunEntry } from '@/data/types'
import type { Later } from '@/composables/useSectionStage'

const props = defineProps<{ run: RunEntry | null; active: boolean; later: Later }>()
const { t, locale } = useLocale()

const layers = computed(() => {
  const l = t.value.landing.box.layers
  return [l.container, l.network, l.proxy, l.patch]
})
const lit = useSteps(props, () => layers.value.length, 300, 500)

const cost = computed(() => props.run?.costUsd ?? null)
const ratio = computed(() => (cost.value === null ? null : cost.value / AGENT_BUDGET_USD))
const fill = computed(() => (props.active && ratio.value !== null ? ratio.value * 100 : 0))
const share = computed(() => {
  if (ratio.value === null) return null
  const box = t.value.landing.box
  return ratio.value < 0.01
    ? box.shareBelow.replace('{share}', formatShare(0.01, locale.value))
    : box.share.replace('{share}', formatShare(ratio.value, locale.value))
})
const usd = (n: number) => formatUsd(n, locale.value)
</script>

<template>
  <div class="landing-grid">
    <div>
      <p class="landing-kicker">{{ t.landing.box.kicker }}</p>
      <h2 class="landing-title">{{ t.landing.box.title }}</h2>
      <div class="landing-card box__meter" data-testid="box-meter">
        <p>
          {{ t.landing.box.meter.replace('{key}', ticketKey(run)) }}
          <strong><CountUp :value="cost" :active="active" :format="usd" /></strong>
          {{ t.landing.box.of }} {{ formatUsd(AGENT_BUDGET_USD, locale) }}
        </p>
        <div class="box__bar">
          <i data-testid="box-meter-bar" :style="{ width: `${fill}%` }" />
        </div>
        <p v-if="share" class="box__share" data-testid="box-share">{{ share }}</p>
      </div>
    </div>
    <ol class="box__layers">
      <li
        v-for="(layer, index) in layers"
        :key="layer.name"
        class="box__layer landing-step"
        :class="{ 'is-on': lit > index }"
        data-testid="box-layer"
      >
        <b>{{ layer.name }}</b>
        <span>{{ layer.text }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.box__meter {
  margin-top: var(--space-8);
}

.box__bar {
  height: 0.75rem;
  margin-top: var(--space-3);
  overflow: hidden;
  border: 1px solid var(--section-line);
  border-radius: var(--radius-pill);
}

.box__bar i {
  display: block;
  min-width: 2px;
  height: 100%;
  background: var(--section-accent);
  transition: width 1.2s ease-out;
}

.box__share {
  margin-top: var(--space-2);
  font-size: var(--text-sm);
  color: var(--section-muted);
}

.box__layers {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.box__layer {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--section-line);
  border-left: 3px solid var(--section-line);
  border-radius: var(--radius-sm);
  background: var(--section-card);
}

.box__layer.is-on {
  border-left-color: var(--section-accent);
}

.box__layer span {
  color: var(--section-muted);
}
</style>
