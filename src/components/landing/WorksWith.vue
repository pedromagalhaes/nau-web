<script setup lang="ts">
import DockerIcon from '../icons/DockerIcon.vue'
import UbuntuIcon from '../icons/UbuntuIcon.vue'
import ClaudeIcon from '../icons/ClaudeIcon.vue'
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
  { name: 'npm', href: 'https://www.npmjs.com/', light: npmLight, dark: npmDark },
  { name: 'Docker', to: '/#isolation', icon: DockerIcon },
  { name: 'Ubuntu', to: '/#isolation', icon: UbuntuIcon },
  { name: 'Claude', to: '/#isolation', icon: ClaudeIcon },
]
</script>

<template>
  <div class="works-with">
    <div class="site-container works-with__inner">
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
            <template v-if="tool.icon"> <component :is="tool.icon" />{{ tool.name }} </template>
            <template v-else>
              <img :src="tool.light" alt="" class="works-with__logo works-with__logo--light" />
              <img :src="tool.dark" alt="" class="works-with__logo works-with__logo--dark" />
            </template>
          </component>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.works-with {
  background: color-mix(in srgb, var(--color-text) 6%, var(--color-bg));
  border-top: 1px solid var(--color-border);
  padding-block: var(--space-6);
}
.works-with__inner {
  container-type: inline-size;
  display: flex;
  align-items: center;
  justify-content: center;
  row-gap: var(--space-2);
  flex-wrap: wrap;
}

.works-with__label {
  padding-inline: var(--space-6);
  line-height: var(--space-8);
  border-right: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.works-with__list {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  justify-items: center;
  row-gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.works-with__link {
  display: flex;
  align-items: center;
  min-height: var(--space-8);
  gap: var(--space-1);
  color: var(--color-accent);
  text-decoration: none;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.035em;
  opacity: 0.85;
  transition: opacity var(--transition);
}

.works-with__link:is(:hover, :focus-visible) {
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

.works-with__link .icon {
  width: 20px;
  height: 20px;
}
[data-icon='docker'] {
  color: var(--color-accent);
}
[data-icon='ubuntu'],
[data-icon='claude'] {
  color: color-mix(in srgb, var(--color-danger) 55%, var(--color-attention));
}
@media (prefers-reduced-motion: no-preference) {
  .works-with::before {
    transition: background-position 800ms ease-out;
  }
  .works-with:is(:hover, :focus-within)::before {
    background-position: calc(50% + var(--space-4)) center;
  }
  .works-with__link {
    transition:
      opacity var(--transition),
      transform var(--transition);
  }
  .works-with__link:is(:hover, :focus-visible) {
    transform: translateY(-2px);
  }
}
@container (max-width: 760px) {
  .works-with__list {
    flex-basis: 100%;
  }
  .works-with__label {
    width: 100%;
    text-align: center;
    border-right: 0;
    line-height: 1.5;
  }
}
@container (max-width: 610px) {
  .works-with__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@container (max-width: 280px) {
  .works-with__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
