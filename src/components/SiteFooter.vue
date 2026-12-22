<script setup lang="ts">
import { ThemeSwitcher } from '@pedromagalhaes/nau-lib-ui'
import LanguageSwitcher from './LanguageSwitcher.vue'
import { RouterLink } from 'vue-router'
import { useLocale } from '@/composables/useLocale'
import { SANDBOX_REPO_URL, SITE_REPO_URL } from '@/config/links'
import { LINKEDIN } from '@/data/types'
import BrandSymbol from './icons/BrandSymbol.vue'
import BaseIcon from './icons/BaseIcon.vue'

const { t } = useLocale()
const pages = ['pipeline', 'runs', 'security'] as const
const resources = { repo: SANDBOX_REPO_URL, site: SITE_REPO_URL, linkedin: LINKEDIN }

function backToTop() {
  document.querySelector<HTMLElement>('header.nav a')?.focus({ preventScroll: true })
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
</script>

<template>
  <footer class="footer">
    <div class="inner site-container">
      <div class="identity">
        <RouterLink :to="{ name: 'home' }" class="brand"
          ><BrandSymbol /><span>{{ t.meta.siteName }}</span></RouterLink
        >
        <p>{{ t.footer.text }}</p>
        <svg
          class="circuit"
          viewBox="0 0 270 52"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            opacity=".36"
            d="M1 6h22l10 10h8M1 46h22l10-10h8M269 6h-22l-10 10h-8M269 46h-22l-10-10h-8"
          />
          <path class="trace" d="M1 26h46m32 0h38m36 0h38m32 0h46" stroke-dasharray="3 5" />
          <rect x="47" y="10" width="32" height="32" rx="8" />
          <path d="M55 20h16v12H55z M65 20v3m0 6v3" />
          <rect x="117" y="8" width="36" height="36" rx="10" fill="currentColor" />
          <path
            d="m129 22-4 4 4 4m12-8 4 4-4 4m-4-10-4 12"
            stroke="var(--color-on-accent)"
            stroke-width="2"
          />
          <g stroke="var(--color-success)">
            <circle cx="207" cy="26" r="16" fill="var(--color-success-subtle)" />
            <path d="m200 26 5 5 9-10" stroke-width="2.5" />
          </g>
        </svg>
      </div>
      <div class="group">
        <h2>{{ t.footer.explore }}</h2>
        <ul>
          <li v-for="name in pages" :key="name">
            <RouterLink v-if="name === 'runs'" to="/runs">{{ t.nav.runs }}</RouterLink>
            <RouterLink v-else v-slot="{ href, navigate }" custom :to="'/#s-' + name"
              ><a :href="href" @click="navigate">{{ t.nav[name] }}</a></RouterLink
            >
          </li>
        </ul>
      </div>
      <div class="group">
        <h2>{{ t.footer.resources }}</h2>
        <ul>
          <li v-for="(url, key) in resources" :key="key">
            <a :href="url" rel="noopener"
              >{{ t.footer[key] }}
              <BaseIcon name="external"><path d="M5 19 19 5M6 5h13v13" /></BaseIcon
            ></a>
          </li>
        </ul>
      </div>
      <div class="bottom">
        <div class="preferences">
          <LanguageSwitcher />
          <ThemeSwitcher :labels="t.theme" />
        </div>
        <button type="button" @click="backToTop">
          <span>{{ t.footer.top }}</span><BaseIcon name="up"
            ><path d="M12 20V4m-7 7 7-7 7 7"
          /></BaseIcon>
        </button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  isolation: isolate;
  border-top: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font: var(--text-sm)/1.55 var(--font-sans);
}
.footer::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(var(--color-border) 1px, transparent 1px) center / var(--space-4) var(--space-4),
    var(--color-accent-wash);
  mask-image: radial-gradient(ellipse 52% 120% at 10% 0%, black, transparent);
}
.inner {
  padding-block: var(--space-12) var(--space-6);
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: var(--space-8);
}
p,
ul,
h2 {
  margin: 0;
}
.brand,
a,
button,
.bottom {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
a {
  width: fit-content;
  color: var(--color-accent);
  font-weight: 500;
  text-decoration: none;
  text-underline-offset: var(--space-1);
}
a:hover,
a:focus-visible,
li a[aria-current='page'] {
  text-decoration: underline;
}
.brand {
  font: 600 var(--text-lg) var(--font-display);
  letter-spacing: -0.025em;
}
.brand span,
h2 {
  color: var(--color-text);
}
.brand svg {
  height: var(--space-8);
  width: var(--space-8);
}
.identity p {
  max-width: 42ch;
  margin: var(--space-3) 0 var(--space-4);
}
.circuit {
  display: block;
  color: var(--color-accent);
  width: min(100%, 270px);
}
h2 {
  font: 600 var(--text-base) var(--font-sans);
  margin: var(--space-1) 0 var(--space-3);
}
ul {
  list-style: none;
  padding: 0;
}
li a {
  min-height: var(--space-8);
}
.group li svg {
  width: var(--space-3);
  height: var(--space-3);
  stroke-width: 2;
}
.preferences {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-2);
}
.preferences :deep(.theme) {
  background: var(--color-surface);
}
.preferences :deep([role='radio'][aria-checked='true']) {
  color: var(--color-accent-strong);
  background: var(--color-accent-wash);
}
.bottom {
  grid-column: 1/-1;
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-6);
  justify-content: space-between;
  font-size: var(--text-xs);
  gap: var(--space-6);
}
button {
  cursor: pointer;
  flex: none;
  background: var(--color-bg);
  color: var(--color-accent);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  font: 600 var(--text-sm) var(--font-sans);
  padding: var(--space-3) var(--space-4);
}
.bottom button svg {
  width: var(--space-4);
  height: var(--space-4);
  stroke-width: 2;
}
button:is(:hover, :focus-visible) {
  border-color: var(--color-accent);
  background: var(--color-accent-wash);
}
@media (prefers-reduced-motion: no-preference) {
  .footer:is(:hover, :focus-within) .trace {
    animation: flow 1.4s linear infinite;
  }
  @keyframes flow {
    to {
      stroke-dashoffset: -24;
    }
  }
  button,
  a svg,
  button svg {
    transition:
      transform var(--transition),
      background var(--transition),
      border-color var(--transition);
  }
  li a:is(:hover, :focus-visible) svg {
    transform: translate(15%, -15%);
  }
  button:is(:hover, :focus-visible) svg {
    transform: translateY(-15%);
  }
  .brand:hover svg {
    transform: translateX(var(--space-1));
  }
}
@media (max-width: 780px) {
  .inner {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-6);
    padding-top: var(--space-8);
  }
  .identity {
    grid-column: 1/-1;
  }
  .footer::before {
    mask-image: linear-gradient(black, transparent 45%);
  }
  li a {
    padding: var(--space-2) 0;
  }
  .bottom {
    flex-wrap: wrap;
    gap: var(--space-4);
  }
}
@media (max-width: 460px) {
  .bottom button {
    padding: var(--space-3);
  }
  .bottom button span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
@media (max-width: 400px) {
  .inner {
    column-gap: var(--space-3);
  }
}
</style>
