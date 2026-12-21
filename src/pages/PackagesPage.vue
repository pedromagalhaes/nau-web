<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton } from '@pedromagalhaes/nau-lib-ui'
import PageBand from '@/components/PageBand.vue'
import CapturedAt from '@/components/CapturedAt.vue'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import type { PackageEntry } from '@/data/types'

const data = useSiteData()
const { t } = useLocale()

// The components are named in the code, not translated.
const UI_COMPONENTS = [
  'BaseButton',
  'CountdownTimer',
  'RevealOnScroll',
  'SectionHeading',
  'ThemeSwitcher',
]

function descriptionFor(pkg: PackageEntry): string | null {
  if (pkg.name.endsWith('nau-lib-ui')) return t.value.packages.descriptions.ui
  if (pkg.name.endsWith('nau-lib-core')) return t.value.packages.descriptions.core
  return null
}

function componentsFor(pkg: PackageEntry): string[] {
  return pkg.name.endsWith('nau-lib-ui') ? UI_COMPONENTS : []
}

const cards = computed(() =>
  data.packages.map((pkg) => ({
    pkg,
    description: descriptionFor(pkg),
    components: componentsFor(pkg),
  })),
)
</script>

<template>
  <section class="page">
    <PageBand :title="t.packages.title" :intro="t.packages.intro" />

    <div class="packages__grid">
      <article
        v-for="card in cards"
        :key="card.pkg.name"
        class="package"
        data-testid="package-card"
        :data-package="card.pkg.name"
      >
        <h2 class="package__name">{{ card.pkg.name }}</h2>
        <p class="package__version">{{ t.packages.version }} {{ card.pkg.version }}</p>
        <p v-if="card.description" class="package__description">{{ card.description }}</p>

        <div class="package__install">
          <code>pnpm add {{ card.pkg.name }}</code>
        </div>

        <div v-if="card.components.length" class="package__preview" data-testid="ui-preview">
          <span class="package__preview-label">{{ t.packages.preview }}</span>
          <BaseButton>{{ t.packages.previewButton }}</BaseButton>
        </div>

        <ul v-if="card.components.length" class="package__components">
          <li v-for="component in card.components" :key="component" data-testid="component">
            {{ component }}
          </li>
        </ul>

        <p class="package__links">
          <a :href="card.pkg.npmUrl" rel="noopener" data-testid="npm-link">{{ t.packages.npm }}</a>
          <a :href="card.pkg.repoUrl" rel="noopener" data-testid="repo-link">{{
            t.packages.repo
          }}</a>
        </p>
      </article>
    </div>

    <CapturedAt :iso="data.capturedAt" />
  </section>
</template>

<style scoped>
.packages__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--space-4);
}

.package {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-6);
  min-width: 0;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.package__name {
  margin: 0;
  font:
    600 var(--text-lg) ui-monospace,
    SFMono-Regular,
    Menlo,
    monospace;
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.package__version,
.package__description {
  margin: 0;
  color: var(--color-text-muted);
}

.package__preview {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  align-items: center;
  padding: var(--space-4);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-sm);
}

.package__preview-label {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.package__install {
  max-width: 100%;
  overflow-x: auto;
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.package__install code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: var(--text-sm);
  color: var(--color-text);
  white-space: nowrap;
}

.package__components {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.package__components li {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  color: var(--color-text);
  font-size: var(--text-sm);
}

.package__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin: auto 0 0;
}
</style>
