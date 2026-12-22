<script setup lang="ts">
import { BaseIcon } from '@pedromagalhaes/nau-lib-ui'
import { SANDBOX_REPO_URL } from '@/config/links'
import BrandSymbol from './icons/BrandSymbol.vue'
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()
</script>

<template>
  <header class="nav">
    <div class="nav__inner site-container">
      <RouterLink :to="{ name: 'home' }" class="nav__brand">
        <BrandSymbol />
        <span>{{ t.meta.siteName }}</span>
      </RouterLink>
      <nav class="nav__links" :aria-label="t.nav.label">
        <RouterLink v-slot="{ href, navigate, isExactActive }" to="/runs" custom>
          <a
            :href="href"
            class="nav__link"
            data-testid="nav-link"
            :aria-current="isExactActive ? 'page' : undefined"
            @click="navigate"
          >
            <BaseIcon name="runs"><path d="M2 12h5l3-8 4 16 3-8h5" /></BaseIcon>
            <span>{{ t.nav.runs }}</span></a
          >
        </RouterLink>
        <a
          :href="SANDBOX_REPO_URL"
          class="nav__link repo"
          data-testid="nav-link"
          :aria-label="t.nav.github"
        >
          <span class="mark" aria-hidden="true"></span>
          <span class="label">{{ t.nav.github }}</span>
        </a>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.nav {
  --nav-bg: color-mix(in srgb, var(--color-accent) 5%, var(--color-surface));
  background: var(--nav-bg);
  border-bottom: 1px solid var(--color-border);
}
.nav__inner,
.nav__brand,
.nav__links,
.nav__link {
  display: flex;
  align-items: center;
}
.nav__inner {
  min-height: var(--nav-height);
  justify-content: space-between;
  padding-block: var(--space-3);
  gap: var(--space-4);
}
a {
  text-decoration: none;
}
.nav__brand {
  gap: var(--space-2);
  color: var(--color-text);
  font: 600 var(--text-lg)/1.15 var(--font-display);
  letter-spacing: -0.03em;
}
.nav__brand svg {
  box-sizing: content-box;
  padding: var(--space-2);
  background: var(--color-accent-wash);
  border-radius: var(--radius-md);
}
.nav__links {
  gap: var(--space-1);
}
.nav__link {
  position: relative;
  gap: var(--space-2);
  justify-content: center;
  padding: var(--space-3) var(--space-2);
  font: 500 var(--text-sm)/1.2 var(--font-sans);
  white-space: nowrap;
  border-radius: var(--radius-md);
  color: var(--color-text-muted);
}
.nav__link svg {
  width: var(--space-4);
  height: var(--space-4);
  stroke-width: 1.75;
}
.nav__link:where(:hover, :focus-visible) {
  color: var(--color-text);
  background: var(--color-hover);
}
.nav__link[aria-current] {
  background: var(--color-accent-wash);
  color: var(--color-accent-strong);
}
.nav__link::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: calc(50% - var(--space-2));
  width: var(--space-4);
  height: 2px;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  transform: scaleX(0);
}
.nav__link[aria-current]::after {
  transform: scaleX(1);
}
a:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: no-preference) {
  .nav__link,
  .nav__link::after,
  .nav__brand svg,
  .nav__link svg {
    transition:
      transform var(--transition),
      background var(--transition),
      color var(--transition);
  }
  .nav__link:is(:hover, :focus-visible) svg {
    transform: translateY(-10%);
  }
  .nav__brand:is(:hover, :focus-visible) svg {
    transform: translateX(6%);
    background: var(--color-hover);
  }
}

@media (max-width: 940px) {
  .nav__inner {
    gap: var(--space-2);
  }
  .nav__brand {
    font-size: var(--text-base);
  }
  .nav__link {
    gap: var(--space-1);
  }
}

.repo {
  color: var(--color-text);
}
.mark {
  width: var(--space-6);
  height: var(--space-6);
  background: currentColor;
  mask: url('@/assets/logos/github-light.svg') left center / auto 100% no-repeat;
}
@media (max-width: 540px) {
  .nav__brand svg {
    padding: var(--space-1);
  }
  .nav__inner {
    gap: var(--space-1);
  }
  .nav__brand {
    font-size: var(--text-sm);
  }
  .nav__link {
    padding: var(--space-2);
    min-height: var(--space-12);
  }
  .repo .label,
  .nav__link svg {
    display: none;
  }
}
</style>
