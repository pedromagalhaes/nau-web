<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'

const { locale, locales, t, setLocale } = useLocale()
</script>

<template>
  <div class="lang" role="group" :aria-label="t.language.label" data-testid="language-switcher">
    <button
      v-for="option in locales"
      :key="option"
      type="button"
      class="lang__option"
      :class="{ 'lang__option--active': option === locale }"
      :aria-pressed="option === locale"
      :title="t.language[option]"
      :data-testid="`lang-${option}`"
      @click="setLocale(option)"
    >
      {{ option.toUpperCase() }}
    </button>
  </div>
</template>

<style scoped>
.lang {
  display: flex;
  background: var(--color-surface);
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
}

.lang__option {
  min-width: 32px;
  height: 28px;
  border: none;
  border-radius: var(--radius-pill);
  background: none;
  color: var(--color-text-muted);
  font: 600 var(--text-xs) var(--font-sans);
  cursor: pointer;
}

.lang__option--active {
  background: var(--color-accent-wash);
  color: var(--color-accent-strong);
}

.lang__option:not(.lang__option--active):hover {
  background: var(--color-hover);
  color: var(--color-text);
}
@media (prefers-reduced-motion: no-preference) {
  .lang__option {
    transition:
      background var(--transition),
      color var(--transition);
  }
}
.lang__option:focus-visible {
  outline: 2px solid var(--color-accent-strong);
  outline-offset: 2px;
}
</style>
