<script setup lang="ts">
export type BandScene = 'pipeline' | 'runs' | 'run' | 'team' | 'security' | 'packages' | 'missing'
defineProps<{ scene: BandScene }>()
</script>

<template>
  <svg
    class="art"
    :data-scene="scene"
    viewBox="0 0 360 148"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <g opacity=".36" stroke-width="1.5">
      <path
        v-for="side in [-1, 1]"
        :key="side"
        :transform="`translate(180 74) scale(${side} 1)`"
        d="M-180-46h48l20 20h18M-180-32h42l18 18h16M-180 46h48l20-20h18M-180 32h42l18-18h16"
      />
    </g>
    <path d="M0 74h80m200 0h80" stroke-dasharray="4 5" />
    <circle v-for="x in [80, 280]" :key="x" :cx="x" cy="74" r="4" class="solid" />
    <g v-if="scene === 'pipeline'">
      <path d="M84 74h192M132 68l6 6-6 6m88-12 6 6-6 6" />
      <rect x="149" y="43" width="62" height="62" rx="14" stroke-dasharray="3 5" />
      <rect x="157" y="51" width="46" height="46" rx="9" class="solid" />
      <path class="inverse" d="m174 67-8 7 8 7m12-14 8 7-8 7M182 64l-4 20" />
      <rect x="92" y="55" width="32" height="38" rx="5" class="paper" />
      <path d="M100 65h16m-16 8h16m-16 8h8" />
      <circle cx="251" cy="74" r="18" class="paper" />
      <path d="m243 74 6 6 10-12" />
    </g>
    <g v-else-if="scene === 'security'">
      <rect x="112" y="19" width="136" height="110" rx="21" stroke-dasharray="4 6" />
      <path d="M84 74h28m136 0h28M122 55v38m116-38v38" />
      <path d="M180 31l35 13v25q0 29-35 47-35-18-35-47V44z" class="paper" />
      <path d="M170 68V57a10 10 0 0 1 20 0v11" />
      <rect x="163" y="66" width="34" height="25" rx="5" class="solid" />
      <path d="M180 76v6" class="inverse" />
    </g>
    <g v-else-if="scene === 'team'">
      <path d="M84 74h192M110 100v11h140v-11" stroke-dasharray="4 5" />
      <g v-for="x in [110, 250]" :key="x" :transform="`translate(${x} 74)`">
        <circle r="24" class="paper" />
        <circle cy="-6" r="7" />
        <path d="M-13 12q2-10 13-10t13 10" />
      </g>
      <circle cx="180" cy="66" r="35" class="solid" />
      <path d="M161 81q3-14 19-14t19 14" class="inverse" />
      <circle cx="180" cy="53" r="10" class="inverse" />
    </g>
    <g v-else-if="scene === 'packages'">
      <path d="M84 74h192" />
      <g v-for="x in [135, 225]" :key="x" :transform="`translate(${x} 74)`">
        <path d="M0-40l34 19v42L0 40l-34-19v-42z" class="paper" />
        <path d="M0 40V0l34-21v42z" fill="var(--wash)" />
        <path d="M-34-21 0 0m-17-31 34 21v13" />
      </g>
    </g>
    <g v-else-if="scene === 'runs'">
      <path d="M84 74h192" />
      <g
        v-for="(y, i) in [24, 60, 96]"
        :key="y"
        :transform="`translate(${i === 1 ? 101 : 114} ${y})`"
      >
        <rect width="146" height="28" rx="6" class="paper" />
        <circle cx="15" cy="14" r="4" class="solid" />
        <path d="M30 14h58m22 0h22" />
      </g>
    </g>
    <g v-else-if="scene === 'run'">
      <path d="M84 74h192" />
      <circle cx="180" cy="70" r="44" class="paper" />
      <path d="M146 70h16l8-18 17 36 8-18h18m-2 31 25 25" stroke-width="4" />
    </g>
    <g v-else>
      <path d="M84 74h42l16-16m76 32 16-16h42M163 57l34 34m0-34-34 34" />
    </g>
  </svg>
</template>

<style scoped>
.art {
  width: 100%;
  max-width: 24rem;
  justify-self: center;
  color: var(--ink);
}
.paper {
  fill: var(--color-bg);
}
.solid {
  fill: currentColor;
}
.inverse {
  stroke: var(--color-on-accent);
}
@media (prefers-reduced-motion: no-preference) {
  .art > g:last-child {
    animation: connect 500ms ease-out;
  }
}
@keyframes connect {
  from {
    opacity: 0;
    transform: translateY(var(--space-2));
  }
}
</style>
