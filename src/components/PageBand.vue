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
  position: relative;
  margin: 0 0 var(--space-12);
  padding: var(--space-12) var(--space-8);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background:
    radial-gradient(circle at 85% 0%, var(--color-glow-1), transparent 55%), var(--color-surface);
}

.band__kicker {
  margin: 0;
  font: 700 var(--text-sm) var(--font-display);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-accent);
}

.band__title {
  margin: var(--space-2) 0 0;
  font: 700 clamp(2rem, 5vw, 3.25rem) / 1.05 var(--font-display);
  letter-spacing: -0.02em;
  color: var(--color-text);
}

.band__intro {
  max-width: 40rem;
  margin: var(--space-4) 0 0;
  font-size: var(--text-lg);
  color: var(--color-text-muted);
}

@media (max-width: 760px) {
  .band {
    padding: var(--space-8) var(--space-6);
  }
}
</style>
