<script setup lang="ts">
import { computed } from 'vue'
import { ThemeSwitcher } from '@pedromagalhaes/nau-lib-ui'
import LanguageSwitcher from './LanguageSwitcher.vue'
import BrandSymbol from './icons/BrandSymbol.vue'
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()

const links = computed(() => [
  { name: 'home', label: t.value.nav.home, exact: true },
  { name: 'pipeline', label: t.value.nav.pipeline, exact: true },
  { name: 'runs', label: t.value.nav.runs, exact: false },
  { name: 'team', label: t.value.nav.team, exact: true },
  { name: 'security', label: t.value.nav.security, exact: true },
])
</script>

<template>
  <header class="nav">
    <RouterLink :to="{ name: 'home' }" class="nav__brand">
      <BrandSymbol />
      <span>{{ t.meta.siteName }}</span>
    </RouterLink>
    <nav class="nav__links" :aria-label="t.nav.label">
      <RouterLink
        v-for="link in links"
        :key="link.name"
        v-slot="{ href, navigate, isActive, isExactActive }"
        :to="{ name: link.name }"
        custom
      >
        <a
          :href="href"
          class="nav__link"
          :aria-current="(link.exact ? isExactActive : isActive) ? 'page' : undefined"
          data-testid="nav-link"
          @click="navigate"
        >
          {{ link.label }}
        </a>
      </RouterLink>
    </nav>
    <div class="nav__tools">
      <LanguageSwitcher />
      <ThemeSwitcher :labels="t.theme" />
    </div>
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-6);
  min-height: var(--nav-height);
  padding: var(--space-3) var(--space-6);
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
}

.nav__brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font: 600 var(--text-base) var(--font-sans);
  color: var(--color-text);
  text-decoration: none;
}

.nav__links {
  display: flex;
  gap: var(--space-4);
  flex: 1;
  min-width: 0;
  overflow-x: auto;
}

.nav__link {
  color: var(--color-text-muted);
  text-decoration: none;
  white-space: nowrap;
  font-size: var(--text-sm);
}

.nav__link:hover,
.nav__link[aria-current='page'] {
  color: var(--color-text);
}

.nav__link[aria-current='page'] {
  text-decoration: underline;
  text-underline-offset: 6px;
}

.nav__tools {
  display: flex;
  gap: var(--space-2);
}

/* Narrow screens: brand and tools on the first row, links wrap on their own row below. */
@media (max-width: 760px) {
  .nav {
    padding: var(--space-3) var(--space-4);
  }

  .nav__brand {
    flex: 1;
  }

  .nav__links {
    order: 1;
    flex-basis: 100%;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    overflow-x: visible;
  }
}
</style>
