<script setup lang="ts">
import AgentInfrastructure from './AgentInfrastructure.vue'
import DockerIcon from '../icons/DockerIcon.vue'
import ClaudeIcon from '../icons/ClaudeIcon.vue'
import { ref, watch } from 'vue'
import FlowIcon from './FlowIcon.vue'
import BaseIcon from '../icons/BaseIcon.vue'
import BrandSymbol from '../icons/BrandSymbol.vue'
import { useLocale } from '@/composables/useLocale'
import { useReducedMotion } from '@/composables/useReducedMotion'

const props = defineProps<{ active: boolean }>()
const nodes = ['agent', 'proxy', 'model'] as const
const selected = defineModel<(typeof nodes)[number]>('selected')
const emit = defineEmits<{ arrive: [node: (typeof nodes)[number]] }>()
const replay = ref(0)
const { t } = useLocale()
const reducedMotion = useReducedMotion()
const heroCycleMs = 6000

watch(
  [() => props.active, selected, reducedMotion, replay],
  ([active, node, reduced], _, onCleanup) => {
    if (!active || node || reduced) return
    const timer = setTimeout(() => replay.value++, heroCycleMs)
    onCleanup(() => clearTimeout(timer))
  },
  { immediate: true },
)
</script>

<template>
  <div class="scene" :class="{ exchange: selected }">
    <div
      :key="replay"
      class="diagram"
      :class="{ playing: active }"
      :role="selected ? 'group' : undefined"
      :aria-label="selected ? t.pipeline.isolation.title : undefined"
    >
      <AgentInfrastructure v-if="selected" />
      <svg
        v-if="selected"
        class="circuit"
        viewBox="0 0 320 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path d="M0 12h320" />
        <path class="arrows" d="M76 6l6 6-6 6m160-12 6 6-6 6" />
        <g class="signals" fill="currentColor" stroke="var(--section-bg)">
          <rect class="incoming" x="-6" y="6" width="12" height="12" rx="3" />
        </g>
      </svg>
      <svg
        v-else
        class="circuit"
        viewBox="0 0 480 210"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <g opacity=".38">
          <path
            v-for="offset in [-1, 1]"
            :key="offset"
            :transform="`translate(240 105) scale(1 ${offset})`"
            d="M-240 74h65l26-26h53m-144 8h55l26-26h63M96 48h53l26 26h65M96 30h63l26 26h55M-34 96v-18M0 96v-18M34 96v-18"
          />
        </g>
        <g class="traces" stroke-width="2" stroke-linecap="round">
          <path
            v-for="direction in [-1, 1]"
            :key="direction"
            :transform="`translate(240 105) scale(1 ${direction})`"
            d="M-240 74h65l26-26h53M-240 56h55l26-26h63M96 48h53l26 26h65M96 30h63l26 26h55"
          />
        </g>
        <rect
          class="perimeter"
          x="144"
          y="27"
          width="192"
          height="156"
          rx="22"
          stroke-dasharray="4 5"
        />
        <rect
          x="156"
          y="39"
          width="168"
          height="132"
          rx="14"
          fill="var(--section-mark)"
          stroke-width="2"
        />
        <path d="M80 105h76m168 0h76" stroke-width="2" />
        <path class="arrows" d="M121 99l6 6-6 6m244-12 6 6-6 6" stroke-width="2" />
        <circle
          v-for="x in [156, 324]"
          :key="x"
          :cx="x"
          cy="105"
          r="5"
          fill="var(--section-bg)"
          stroke-width="2"
        />
        <g class="signals" fill="currentColor" stroke="var(--section-bg)" stroke-width="2">
          <rect class="incoming" x="74" y="99" width="12" height="12" rx="3" />
          <rect class="outgoing" x="234" y="99" width="12" height="12" rx="3" />
        </g>
      </svg>
      <template v-if="selected">
        <button
          v-for="(node, index) in nodes"
          :key="node"
          type="button"
          class="node"
          :class="['source', 'core', 'result'][index]"
          :aria-pressed="selected === node"
          aria-controls="isolation-info"
          @animationstart.self="emit('arrive', node)"
          @animationiteration.self="emit('arrive', node)"
          @click="selected = node"
        >
          <BaseIcon v-if="node === 'agent'" name="claude-code">
            <path
              fill="currentColor"
              fill-rule="evenodd"
              stroke="none"
              d="M3 4h18v6h3v4h-3v2h-1v4h-2v-4h-2v4h-2v-4h-4v4H8v-4H6v4H4v-4H3v-2H0v-4h3ZM6 8v4h2V8Zm10 0v4h2V8Z"
            />
          </BaseIcon>
          <FlowIcon v-else-if="node === 'proxy'" step="sealed" />
          <ClaudeIcon v-else />
          <span>{{ t.security.nodes[node].title }}</span>
          <b class="environment" aria-hidden="true">
            <template v-if="node !== 'model'"
              ><DockerIcon />{{ t.pipeline.isolation.docker }}</template
            >
            <template v-else>{{ t.pipeline.isolation.api }}</template>
          </b>
          <small v-if="node === 'agent'">{{ t.pipeline.steps.box.owner }}</small>
          <small v-else-if="node === 'proxy'">{{ t.pipeline.isolation.filter }}</small>
          <small v-else>{{ t.pipeline.isolation.modelName }}</small>
        </button>
      </template>
      <template v-else>
        <div class="node source">
          <FlowIcon step="ticket" />{{ t.landing.example.steps.ticket }}
        </div>
        <div class="node core"><BrandSymbol />{{ t.landing.hero.agent }}</div>
        <div class="node result"><FlowIcon step="pr" />{{ t.landing.example.steps.pr }}</div>
      </template>
    </div>
    <button
      type="button"
      class="replay"
      :aria-label="t.landing.hero.replay"
      :title="t.landing.hero.replay"
      @click="replay++"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.diagram {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  align-items: center;
  aspect-ratio: 480/210;
  color: var(--section-accent);
}
.scene {
  background:
    radial-gradient(var(--section-line) 0.8px, transparent 1px) center / var(--space-4)
      var(--space-4),
    linear-gradient(120deg, var(--section-card), var(--section-mark));
}
.exchange {
  padding-block: var(--space-8);
}
.exchange .diagram {
  max-width: 50rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  aspect-ratio: auto;
  padding: 3.75rem 0 1.75rem;
  margin: 0 auto;
}
.exchange .circuit {
  width: 66.666%;
  left: 16.667%;
  top: calc(50% + 1rem);
  transform: translateY(-50%);
}
button.node {
  font-family: inherit;
  width: min(76%, 11rem);
  justify-self: center;
  height: 10.5rem;
  border: 1px dashed var(--section-accent);
  border-radius: var(--radius-md);
  background: var(--section-bg);
  padding: var(--space-1);
  row-gap: var(--space-4);
  align-self: stretch;
  grid-template-rows: 1fr calc(var(--space-12) + 2px) 1fr;
  line-height: 1.3;
  cursor: pointer;
}
button.node.result {
  border-style: solid;
  border-color: var(--section-line);
}
.environment {
  position: absolute;
  top: 0;
  transform: translateY(calc(-50% - 0.5px));
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: var(--space-6);
  gap: var(--space-1);
  padding: 0 var(--space-2);
  border: 1px solid color-mix(in srgb, var(--section-accent) 48%, var(--section-line));
  background: var(--section-bg);
  color: var(--section-accent);
  font-weight: 600;
  border-radius: var(--radius-sm);
}
button.node > svg {
  grid-row: 2;
  align-self: center;
}
button.node span {
  grid-row: 1;
  align-self: end;
}
button.node [data-icon='claude-code'],
button.node [data-icon='claude'] {
  color: color-mix(in srgb, var(--color-danger) 50%, var(--color-attention));
}
button.node small {
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--section-fg);
  text-wrap: balance;
}
button.node:is(:hover, :focus-visible, [aria-pressed='true']) {
  color: var(--section-accent);
}
button.node[aria-pressed='true'] > svg {
  outline: 2px solid var(--section-accent);
  outline-offset: 3px;
}
@container (max-width:580px) {
  .exchange {
    padding-block: var(--space-6);
  }
  .exchange .diagram {
    padding: 4rem 0 1rem;
  }
  .exchange .circuit {
    top: calc(50% + 1.5rem);
  }
  button.node {
    width: calc(100% - 1rem);
  }
  .environment {
    padding: 2px var(--space-1);
    font-size: var(--text-xs);
  }
  .environment .icon {
    width: var(--space-4);
    height: var(--space-4);
  }
}
.circuit {
  position: absolute;
  width: 100%;
}
.node {
  position: relative;
  display: grid;
  justify-items: center;
  gap: var(--space-2);
  text-align: center;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--section-fg);
}
.node > svg {
  box-sizing: content-box;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  background: var(--section-bg);
  border: 1px solid var(--section-line);
  color: var(--section-accent);
}
.core > svg {
  width: var(--space-8);
  height: var(--space-8);
  color: var(--section-on-fill);
  background: var(--section-accent);
  border-color: var(--section-accent);
  box-shadow: 0 0 0 var(--space-2) var(--section-mark);
}
@media (max-width: 420px) {
  .node > svg {
    padding: var(--space-1);
  }
  .node {
    gap: var(--space-1);
  }
}

.scene {
  position: relative;
}
.replay {
  display: none;
  position: absolute;
  top: var(--space-1);
  right: var(--space-1);
  width: var(--space-8);
  height: var(--space-8);
  place-items: center;
  padding: 0;
  background: var(--section-bg);
  border: 1px solid var(--section-line);
  border-radius: var(--radius-pill);
  color: var(--section-accent);
  cursor: pointer;
}
.replay:is(:hover, :focus-visible) {
  border-color: currentColor;
}
.replay svg {
  width: var(--space-4);
}
.signals rect {
  opacity: 0;
}
.outgoing {
  color: var(--section-ok);
}
.traces {
  stroke-dasharray: 26 180;
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .playing .traces {
    animation: conduct 1300ms ease-in-out 850ms 2;
  }
  @keyframes conduct {
    from {
      stroke-dashoffset: 26;
    }
    25%,
    65% {
      opacity: 0.85;
    }
    to {
      stroke-dashoffset: -180;
    }
  }
  .replay {
    display: grid;
  }
  .scene:not(.exchange) .playing .source > svg {
    animation: send 600ms ease 150ms;
  }
  .playing .incoming {
    animation: transfer 850ms ease-in-out 450ms;
  }
  .playing .perimeter {
    animation: process 1500ms linear 1150ms;
  }
  .scene:not(.exchange) .playing .core > svg {
    animation: pulse 750ms ease-in-out 1150ms 2;
  }
  .playing .outgoing {
    animation: transfer 850ms ease-in-out 2650ms;
  }
  .scene:not(.exchange) .playing .result > svg {
    animation: receive 650ms ease-out 3300ms forwards;
  }
  .exchange .playing {
    --round-trip: 20s;
  }
  .exchange .playing .incoming {
    animation: round-trip var(--round-trip) linear infinite;
  }
  .exchange .playing .arrows {
    transform-origin: center;
    animation: reverse-path var(--round-trip) steps(1) infinite;
  }
  .exchange .playing .source,
  .exchange .playing .result {
    animation: endpoint var(--round-trip) ease-in-out infinite;
  }
  .exchange .playing .result {
    animation-delay: calc(var(--round-trip) / 2);
  }
  .exchange .playing .core {
    animation: endpoint calc(var(--round-trip) / 2) ease-in-out calc(var(--round-trip) / 4) infinite;
  }
}
@keyframes round-trip {
  0%,
  6%,
  94%,
  100% {
    transform: translateX(0);
  }
  21%,
  29%,
  71%,
  79% {
    transform: translateX(160px);
  }
  44%,
  56% {
    transform: translateX(320px);
  }
  0%,
  49% {
    opacity: 1;
    color: var(--section-accent);
  }
  50%,
  100% {
    opacity: 1;
    color: var(--section-ok);
  }
}
@keyframes endpoint {
  5% {
    border-color: var(--color-accent);
    box-shadow: 0 0 0 var(--space-2) var(--color-accent-wash);
  }
  10%,
  100% {
    box-shadow: none;
  }
}
@keyframes reverse-path {
  0%,
  100% {
    transform: scaleX(1);
  }
  50% {
    transform: scaleX(-1);
    color: var(--section-ok);
  }
}
@keyframes send {
  50% {
    transform: translateX(var(--space-1));
    border-color: currentColor;
    box-shadow: 0 0 0 var(--space-1) var(--section-mark);
  }
}
@keyframes transfer {
  0% {
    transform: translateX(0);
  }
  12%,
  85% {
    opacity: 1;
  }
  100% {
    transform: translateX(160px);
    opacity: 0;
  }
}
@keyframes process {
  50% {
    stroke-width: 3;
  }
  100% {
    stroke-dashoffset: -90;
  }
}
@keyframes pulse {
  50% {
    transform: scale(1.09);
    box-shadow:
      0 0 0 var(--space-4) var(--section-mark),
      0 0 var(--space-6) var(--section-accent);
  }
}
@keyframes receive {
  40% {
    transform: scale(1.12);
    box-shadow: 0 0 0 var(--space-2) var(--color-success-subtle);
  }
  100% {
    transform: scale(1);
    color: var(--section-ok);
    border-color: currentColor;
    background: var(--color-success-subtle);
  }
}
</style>
