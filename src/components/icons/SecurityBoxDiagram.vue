<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <svg
    class="security-box"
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
    <g opacity=".65">
      <circle cx="104" cy="26" r="14" />
      <ellipse cx="104" cy="26" rx="6" ry="14" />
      <path d="M90 26h28M90 12l28 28" />
      <path d="M159 23a9 9 0 1 0 0 6h9v4h5v-4h5v-6Z" />
      <circle cx="148" cy="26" r="2" />
      <path d="M146 12l28 28" />
    </g>
    <path
      d="M240 101V70a14 14 0 0 0-14-14H42a14 14 0 0 0-14 14v100a14 14 0 0 0 14 14h184a14 14 0 0 0 14-14v-31"
    />
    <path d="M113 99h42v42h-42Z" fill="currentColor" stroke="none" />
    <path d="M366 87h92a8 8 0 0 1 8 8v50a8 8 0 0 1-8 8h-92a8 8 0 0 1-8-8V95a8 8 0 0 1 8-8Z" />
    <g class="accent" stroke="currentColor">
      <path d="M173 120h185m108 0h134" />
      <circle cx="600" cy="120" r="12" fill="currentColor" />
    </g>
  </svg>
</template>

<style scoped>
.security-box {
  display: block;
  width: 100%;
  height: auto;
  color: var(--color-text);
}

.accent {
  color: var(--color-accent);
}
</style>
