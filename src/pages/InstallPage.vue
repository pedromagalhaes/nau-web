<script setup lang="ts">
import PageBand from '@/components/PageBand.vue'
import { useLocale } from '@/composables/useLocale'
import { SANDBOX_REPO_URL } from '@/config/links'

const { t } = useLocale()
const base = import.meta.env.BASE_URL
const files = { controller: 'nau.platform.yml', target: 'nau.config.yml' }
</script>

<template>
  <PageBand scene="packages" :title="t.nav.install" :intro="t.install.intro" />
  <div class="guide">
    <ol>
      <li v-for="(step, index) in t.install.steps" :key="index">
        <span aria-hidden="true">{{ index + 1 }}</span>
        <div>
          <h2>{{ step.title }}</h2>
          <p>{{ step.text }}</p>
          <details>
            <summary>{{ step.summary }}</summary>
            <p v-for="detail in step.details" :key="detail">{{ detail }}</p>
          </details>
          <p class="check">
            <strong>{{ t.install.checkLabel }}</strong>
            {{ step.check }}
          </p>
        </div>
      </li>
    </ol>
    <aside aria-labelledby="kit">
      <h2 id="kit">{{ t.install.kit }}</h2>
      <p>{{ t.install.scope }}</p>
      <p>
        <a href="https://github.com/pedromagalhaes/nau-controller-template"
          >nau-controller-template</a
        >
      </p>
      <div v-for="(file, key) in files" :key="file" class="file">
        {{ t.install[key] }}
        <a :href="base + 'pilot/' + file" :download="file"
          >{{ file }} <span aria-hidden="true">↓</span></a
        >
      </div>
      <p>{{ t.install.limit }}</p>
      <a :href="SANDBOX_REPO_URL + '/blob/main/docs/platform.md'">{{ t.install.guide }}</a>
    </aside>
  </div>
</template>

<style scoped>
.guide {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: var(--space-12);
  align-items: start;
  overflow-wrap: anywhere;
}
ol,
h2,
p {
  margin: 0;
  padding: 0;
}
li {
  display: flex;
  gap: var(--space-4);
  padding-block: var(--space-6);
  border-bottom: 1px solid var(--color-border);
}
li > div {
  min-width: 0;
}
details {
  margin-block: var(--space-3);
}
summary {
  cursor: pointer;
  color: var(--color-accent);
  font-weight: 600;
  padding-block: var(--space-2);
}
details p {
  border-inline-start: 2px solid var(--color-border);
  padding-inline-start: var(--space-4);
  margin-block: var(--space-3);
}
.check strong {
  display: block;
  color: var(--color-text);
}
li:first-child {
  padding-top: 0;
}
li > span {
  display: grid;
  place-items: center;
  flex: none;
  width: var(--space-8);
  height: var(--space-8);
  border-radius: 50%;
  background: var(--color-accent);
  color: var(--color-on-accent);
  font-weight: 600;
}
p {
  margin-top: var(--space-2);
}
.check,
aside {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
h2 {
  color: var(--color-text);
  font-size: var(--text-lg);
}
aside {
  background: var(--color-accent-wash);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-6);
}
.file {
  margin-block: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}
a {
  display: block;
  margin-top: var(--space-2);
  font-weight: 600;
}
@media (max-width: 760px) {
  .guide {
    grid-template-columns: 1fr;
    gap: var(--space-6);
  }
}
</style>
