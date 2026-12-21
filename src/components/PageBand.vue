<script setup lang="ts">
defineProps<{ title: string; kicker?: string; intro?: string }>()
</script>

<template>
  <header class="band">
    <p v-if="kicker" class="band__kicker" data-testid="band-kicker">{{ kicker }}</p>
    <h1 class="band__title">{{ title }}</h1>
    <p v-if="intro" class="band__intro" data-testid="band-intro">{{ intro }}</p>
    <slot />
  </header>
</template>

<style scoped>
.band {
  margin: 0 0 var(--space-12);
  padding: 0 0 var(--space-8);
  border-bottom: 1px solid var(--color-border);
}

.band__kicker {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.band__title {
  margin: var(--space-2) 0 0;
  font: 600 clamp(1.75rem, 3.5vw, 2.25rem) / 1.2 var(--font-sans);
  letter-spacing: -0.01em;
  color: var(--color-text);
}

.band__intro {
  max-width: 40rem;
  margin: var(--space-3) 0 0;
  font-size: var(--text-base);
  line-height: 1.6;
  color: var(--color-text-muted);
}
</style>
