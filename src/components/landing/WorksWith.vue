<script setup lang="ts">
import { RouterLink } from 'vue-router'
import githubDark from '@/assets/logos/github-dark.svg'
import githubLight from '@/assets/logos/github-light.svg'
import jiraDark from '@/assets/logos/jira-dark.svg'
import jiraLight from '@/assets/logos/jira-light.svg'
import npmDark from '@/assets/logos/npm-dark.svg'
import npmLight from '@/assets/logos/npm-light.svg'
import { useLocale } from '@/composables/useLocale'
import { SANDBOX_REPO_URL } from '@/config/links'

const { t } = useLocale()

const tools = [
  {
    name: 'Jira',
    href: 'https://www.atlassian.com/software/jira',
    light: jiraLight,
    dark: jiraDark,
  },
  { name: 'GitHub', href: SANDBOX_REPO_URL, light: githubLight, dark: githubDark },
  { name: 'npm', to: '/packages', light: npmLight, dark: npmDark },
]
</script>

<template>
  <div class="works-with">
    <span class="works-with__label">{{ t.landing.hero.worksWith }}</span>
    <ul class="works-with__list">
      <li v-for="tool in tools" :key="tool.name">
        <component
          :is="tool.to ? RouterLink : 'a'"
          v-bind="tool.to ? { to: tool.to } : { href: tool.href, rel: 'noopener' }"
          :aria-label="tool.name"
          class="works-with__link"
          data-testid="tool"
        >
          <img :src="tool.light" alt="" class="works-with__logo works-with__logo--light" />
          <img :src="tool.dark" alt="" class="works-with__logo works-with__logo--dark" />
        </component>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.works-with {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-6);
  margin-top: var(--space-8);
}

.works-with__label {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.works-with__list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-6);
  margin: 0;
  padding: 0;
  list-style: none;
}

.works-with__link {
  display: block;
  opacity: 0.85;
  transition: opacity var(--transition);
}

.works-with__link:hover {
  opacity: 1;
}

.works-with__logo {
  display: block;
  height: 20px;
  width: auto;
}

.works-with__logo--light {
  display: none;
}

:root[data-theme='light'] .works-with__logo--light {
  display: block;
}

:root[data-theme='light'] .works-with__logo--dark {
  display: none;
}

@media (prefers-color-scheme: light) {
  :root:not([data-theme]) .works-with__logo--light {
    display: block;
  }

  :root:not([data-theme]) .works-with__logo--dark {
    display: none;
  }
}
</style>
