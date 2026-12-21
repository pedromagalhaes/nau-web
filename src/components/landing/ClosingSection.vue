<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'
import { LINKEDIN, SANDBOX, github } from '@/data/types'

const { t } = useLocale()
</script>

<template>
  <h2 class="landing-title">{{ t.landing.closing.title }}</h2>
  <div class="closing__actions">
    <a :href="github(SANDBOX)" rel="noopener" class="closing__button closing__button--primary">{{
      t.landing.closing.code
    }}</a>
    <a :href="LINKEDIN" rel="noopener" class="closing__button">{{ t.landing.closing.linkedin }}</a>
  </div>
  <p class="closing__honesty">{{ t.landing.closing.honesty }}</p>
</template>

<style scoped>
.closing__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

.closing__button {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--section-line);
  border-radius: var(--radius-sm);
  background: var(--section-card);
  color: var(--section-fg);
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
}

.closing__button--primary {
  border-color: var(--section-accent);
  background: var(--section-accent);
  color: var(--section-on-fill);
}

.closing__honesty {
  margin: var(--space-6) 0 0;
  font-size: var(--text-sm);
  color: var(--section-muted);
}
</style>
