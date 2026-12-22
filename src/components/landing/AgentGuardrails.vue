<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useReducedMotion } from '@/composables/useReducedMotion'
import { OWASP_AGENT_GUIDE } from '@/config/links'
import BaseIcon from '../icons/BaseIcon.vue'
import DockerIcon from '../icons/DockerIcon.vue'
import LimitOfflineIcon from '../icons/LimitOfflineIcon.vue'
import LimitBudgetIcon from '../icons/LimitBudgetIcon.vue'
import FlowIcon from './FlowIcon.vue'

const props = defineProps<{ open: boolean }>()
const { t } = useLocale()
const copy = computed(() => t.value.security.guardrails)
const reduced = useReducedMotion()
const index = ref(0)
const paused = ref(false)
const paths = [
  'M100 90H70L40 30H0',
  'M100 90H130L160 30H200',
  'M100 90H0',
  'M100 90H200',
  'M100 90H70L40 150H0',
  'M100 90H130L160 150H200',
]
const playing = computed(() => props.open && !paused.value && !reduced.value)

watch(
  () => props.open,
  () => {
    index.value = 0
    paused.value = false
  },
)
watch(
  playing,
  (active, _, cleanup) => {
    if (!active) return
    const timer = window.setInterval(() => {
      index.value = (index.value + 1) % paths.length
    }, 5000)
    cleanup(() => window.clearInterval(timer))
  },
  { immediate: true },
)

function select(i: number) {
  paused.value = true
  index.value = i
}
</script>

<template>
  <div class="guardrails">
    <div class="heading">
      <h3 id="guardrails-title">{{ copy.title }}</h3>
      <button
        v-if="!reduced"
        type="button"
        class="play"
        :aria-label="paused ? copy.resume : copy.pause"
        :title="paused ? copy.resume : copy.pause"
        @click="paused = !paused"
      >
        <BaseIcon name="playback">
          <path v-if="paused" d="M8 5l11 7-11 7z" fill="currentColor" />
          <path v-else d="M8 6v12m8-12v12" stroke-width="3" />
        </BaseIcon>
      </button>
    </div>
    <div class="panel">
      <div class="scene">
        <div class="map" role="group" aria-labelledby="guardrails-title">
          <div class="hub" aria-hidden="true">
            <svg
              class="wires"
              viewBox="0 0 200 180"
              preserveAspectRatio="none"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                v-for="line in paths"
                :key="line"
                :d="line"
                vector-effect="non-scaling-stroke"
              />
              <path :d="paths[index]" class="route" vector-effect="non-scaling-stroke" />
              <path
                v-if="playing"
                :key="index"
                :d="paths[index]"
                class="signal"
                pathLength="100"
                stroke-width="5"
                stroke-linecap="round"
              />
            </svg>
            <div class="shield">
              <BaseIcon name="guardrails">
                <path d="M12 2q4 3 9 3v6q0 7-9 11Q3 18 3 11V5q5 0 9-3Z" />
                <path d="m8 12 3 3 5-6" />
              </BaseIcon>
            </div>
          </div>
          <button
            v-for="(item, i) in copy.items"
            :key="i"
            type="button"
            class="control"
            :aria-pressed="index === i"
            aria-controls="guardrail-info"
            @click="select(i)"
          >
            <DockerIcon v-if="i === 0" />
            <LimitOfflineIcon v-else-if="i === 1" />
            <LimitBudgetIcon v-else-if="i === 3" />
            <FlowIcon v-else :step="i === 2 ? 'sealed' : i === 4 ? 'checks' : 'approval'" />
            {{ item.title }}
          </button>
        </div>
      </div>
      <div id="guardrail-info" :aria-live="playing ? 'off' : 'polite'">
        <span :key="index">{{ copy.items[index]?.text }}</span>
      </div>
    </div>
    <div class="reference">
      {{ copy.reference }}
      <a :href="OWASP_AGENT_GUIDE" rel="noopener"
        >{{ copy.guide }} <BaseIcon name="external"><path d="M5 19 19 5M6 5h13v13" /></BaseIcon
      ></a>
    </div>
  </div>
</template>

<style scoped>
.guardrails {
  container-type: inline-size;
}
.heading,
.play,
.control,
.shield,
#guardrail-info {
  display: flex;
  align-items: center;
  justify-content: center;
}
.heading {
  justify-content: space-between;
  margin-bottom: var(--space-3);
}
h3 {
  font: 600 var(--text-lg)/1.35 var(--font-display);
  margin: 0;
}
button {
  cursor: pointer;
  color: var(--color-text);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  font: inherit;
}
.play {
  border-radius: var(--radius-pill);
  width: var(--space-8);
  height: var(--space-8);
  color: var(--color-accent);
}
.play svg {
  width: var(--space-4);
}
.panel {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}
.scene {
  padding: var(--space-8) var(--space-6);
  background:
    radial-gradient(var(--color-border) 0.8px, transparent 1px) center / var(--space-4)
      var(--space-4),
    linear-gradient(120deg, var(--color-bg), var(--color-accent-wash));
}
.map {
  display: grid;
  grid-template-columns: 1fr 30% 1fr;
  grid-template-rows: repeat(3, 1fr);
  max-width: 52rem;
  margin: auto;
}
.control {
  position: relative;
  justify-content: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  font-weight: 600;
  text-align: left;
  border-radius: var(--radius-md);
  margin-block: var(--space-2);
}
.control svg {
  color: var(--color-accent);
  flex: none;
  width: var(--space-6);
  height: var(--space-6);
}
button:hover,
.control[aria-pressed='true'] {
  border-color: var(--color-accent);
  color: var(--color-accent-strong);
}
.control[aria-pressed='true'] {
  box-shadow: 0 0 0 var(--space-1) var(--color-accent-wash);
}
.hub {
  grid-area: 1/2/4/3;
  position: relative;
  display: grid;
  place-items: center;
}
.wires {
  position: absolute;
  width: 100%;
  height: 100%;
  color: var(--color-border);
}
.route {
  color: var(--color-accent);
}
.signal {
  color: var(--color-accent-strong);
  stroke-dasharray: 4 100;
}
.shield {
  position: relative;
  width: var(--space-16);
  aspect-ratio: 1;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: var(--color-on-accent);
  box-shadow: 0 0 0 var(--space-2) var(--color-accent-wash);
}
.shield svg {
  width: 56%;
  height: 56%;
}
#guardrail-info {
  min-height: calc(2lh + var(--space-6));
  padding: var(--space-3) var(--space-4);
  text-align: center;
  background: var(--color-accent-wash);
  font-weight: 600;
  border-top: 1px solid var(--color-border);
}
.reference {
  font-size: var(--text-xs);
  text-align: right;
  color: var(--section-muted);
  margin-top: var(--space-2);
}
.reference a {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  text-decoration: none;
  font-weight: 600;
}
.reference a:hover {
  text-decoration: underline;
}
.reference svg {
  width: 1em;
  height: 1em;
  vertical-align: middle;
}
@container (max-width:660px) {
  .scene {
    padding: var(--space-4) var(--space-3);
  }
  .map {
    grid-template-columns: minmax(0, 1fr) 20% minmax(0, 1fr);
  }
  .control {
    padding: var(--space-2) var(--space-1);
    text-align: center;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-1);
    font-size: var(--text-xs);
  }
  .shield {
    width: min(72%, var(--space-12));
    box-shadow: 0 0 0 var(--space-1) var(--color-accent-wash);
  }
  #guardrail-info {
    min-height: calc(4lh + var(--space-6));
  }
  .reference {
    text-align: center;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .control {
    transition:
      box-shadow var(--transition),
      border-color var(--transition);
  }
  .signal {
    animation: send 1.65s ease-out infinite;
  }
  #guardrail-info span {
    animation: appear 0.3s ease-out;
  }
}
@keyframes send {
  from {
    stroke-dashoffset: 4;
  }
  to {
    stroke-dashoffset: -100;
  }
}
@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(var(--space-1));
  }
}
</style>
