<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <svg
    class="icon"
    :data-icon="name"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <slot />
  </svg>
</template>

<style scoped>
.icon {
  flex: none;
  width: var(--space-6);
  height: var(--space-6);
}
</style>
