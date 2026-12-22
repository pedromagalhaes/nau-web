<script setup lang="ts">
import BandArt, { type BandScene } from './BandArt.vue'

defineProps<{
  embedded?: boolean
  scene?: BandScene
  title: string
  kicker?: string
  intro?: string
}>()
</script>

<template>
  <header class="band">
    <div class="band__banner" :class="scene">
      <div class="band__copy">
        <p v-if="kicker" class="band__kicker" data-testid="band-kicker">{{ kicker }}</p>
        <component :is="embedded ? 'h2' : 'h1'" class="band__title">{{ title }}</component>
        <p v-if="intro" class="band__intro" data-testid="band-intro">{{ intro }}</p>
      </div>
      <BandArt v-if="scene" :scene="scene" />
    </div>
    <slot />
  </header>
</template>

<style scoped>
.band {
  margin: 0 0 var(--space-12);
}
.band__banner {
  --ink: var(--color-accent);
  --wash: var(--color-accent-wash);
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-8);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background:
    linear-gradient(100deg, var(--color-surface) 40%, transparent),
    radial-gradient(var(--color-border) 1px, transparent 1px) center / var(--space-4) var(--space-4),
    var(--wash);
  overflow-wrap: anywhere;
}
.pipeline,
.team {
  --ink: var(--color-success);
  --wash: var(--color-success-subtle);
}
.runs,
.run,
.missing {
  --ink: var(--color-attention);
  --wash: var(--color-attention-subtle);
}
@media (max-width: 760px) {
  .band {
    margin-bottom: var(--space-6);
  }
  .band__banner {
    grid-template-columns: minmax(0, 1fr);
    padding: var(--space-4);
    gap: var(--space-3);
    background: linear-gradient(var(--color-surface) 48%, var(--wash));
  }
  .band__banner svg {
    max-height: var(--space-24);
  }
  .band .band__title {
    font-size: var(--text-xl);
  }
}

.band__kicker {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.band__title {
  margin: var(--space-2) 0 0;
  font: 600 var(--text-2xl) / 1.12 var(--font-display);
  letter-spacing: -0.035em;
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
