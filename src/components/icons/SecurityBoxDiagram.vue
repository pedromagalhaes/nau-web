<script setup lang="ts">
defineProps<{ label: string; selected?: 'agent' | 'proxy' | 'model' }>()
</script>

<template>
  <svg
    class="security-box"
    :data-selected="selected"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 640 200"
    role="img"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <title>{{ label }}</title>
    <path d="M22 58V32h26m116 0h26v26M22 142v26h26m116 0h26v-26" opacity=".45" />
    <rect x="34" y="44" width="144" height="112" rx="16" stroke-dasharray="5 6" class="boundary" />
    <g class="accent" transform="translate(-92 -20)">
      <path d="M173 120h185m108 0h134" stroke-width="3" />
      <circle cx="270" cy="120" r="6" fill="currentColor" />
      <rect
        v-for="x in [270, 466]"
        :key="x"
        :x="x"
        y="115"
        width="10"
        height="10"
        rx="2"
        fill="currentColor"
        class="packet"
      />
    </g>
    <g stroke-width="3" class="accent-arrows">
      <path d="m219 92 8 8-8 8m218-16 8 8-8 8" />
    </g>
    <g class="node" :class="{ active: selected === 'agent' }" transform="translate(106 100)">
      <rect class="tile" x="-46" y="-40" width="92" height="80" rx="13" />
      <path d="M-25-14l15 14-15 14M-2 14h25" stroke-width="5" />
    </g>
    <g class="node" :class="{ active: selected === 'proxy' }" transform="translate(320 100)">
      <path class="tile" d="M0-66 54-45v40Q54 41 0 66-54 41-54-5v-40z" />
      <path d="M-12-5v-10a12 12 0 0 1 24 0v10" stroke-width="4" />
      <rect x="-21" y="-5" width="42" height="32" rx="6" stroke-width="4" />
      <path d="M0 7v9" stroke-width="5" />
    </g>
    <g class="node" :class="{ active: selected === 'model' }" transform="translate(534 100)">
      <circle class="tile" r="52" />
      <g v-for="angle in [0, 60, 120, 180, 240, 300]" :key="angle" :transform="`rotate(${angle})`">
        <path d="M0-9V-25M5-29l16 10" />
        <circle cy="-31" r="5" />
      </g>
      <circle r="9" fill="currentColor" />
    </g>
  </svg>
</template>

<style scoped>
.security-box {
  display: block;
  width: 100%;
  color: var(--color-text);
}
.accent,
.accent-arrows,
.boundary {
  color: var(--color-accent);
}
.boundary {
  fill: var(--color-accent-wash);
}
.node {
  color: var(--color-text-muted);
  stroke-width: 3;
}
.tile {
  fill: var(--color-bg);
  stroke: var(--color-accent);
}
.active {
  color: var(--color-on-accent);
}
.active .tile {
  fill: var(--color-accent);
}
.packet {
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .active .tile {
    animation: highlight 400ms ease-out;
  }
  .packet {
    animation: travel 900ms ease-in-out 150ms;
  }
  .packet:last-child {
    animation-delay: 1050ms;
  }
}
@keyframes travel {
  0% {
    transform: translateX(0);
  }
  20%,
  75% {
    opacity: 1;
  }
  100% {
    transform: translateX(90px);
  }
}
@keyframes highlight {
  from {
    stroke-width: 12;
    stroke-opacity: 0.2;
  }
}
</style>
