<script setup lang="ts">
import { computed, type Component } from 'vue'
import PageBand from '@/components/PageBand.vue'
import LimitBudgetIcon from '@/components/icons/LimitBudgetIcon.vue'
import LimitOfflineIcon from '@/components/icons/LimitOfflineIcon.vue'
import LimitProxyIcon from '@/components/icons/LimitProxyIcon.vue'
import LimitTimeIcon from '@/components/icons/LimitTimeIcon.vue'
import SecurityBoxDiagram from '@/components/icons/SecurityBoxDiagram.vue'
import { useLocale } from '@/composables/useLocale'
import { formatDuration, formatUsd } from '@/data/format'
import { sandboxFile } from '@/data/types'
import { EVIDENCE } from '@/config/evidence'
import { AGENT_BUDGET_USD, AGENT_TIMEOUT_MS, PROXY_CAP_USD } from '@/config/limits'

const { locale, t } = useLocale()

const boxLimits = computed(() => {
  const l = t.value.security.boxLimits
  return [
    {
      icon: LimitBudgetIcon as Component,
      value: formatUsd(AGENT_BUDGET_USD, locale.value),
      label: l.budget,
      file: EVIDENCE.workflow,
    },
    {
      icon: LimitProxyIcon as Component,
      value: formatUsd(PROXY_CAP_USD, locale.value),
      label: l.cap,
      file: EVIDENCE.workflow,
    },
    {
      icon: LimitTimeIcon as Component,
      value: formatDuration(AGENT_TIMEOUT_MS, locale.value),
      label: l.time,
      file: EVIDENCE.agent,
    },
    { icon: LimitOfflineIcon as Component, value: '0', label: l.internet, file: EVIDENCE.agent },
  ]
})
const spending = computed(() => Object.values(t.value.security.spending))
</script>

<template>
  <section class="page">
    <PageBand :title="t.security.title" :intro="t.security.intro" />

    <section class="security__section">
      <h2 class="security__heading">{{ t.security.boxTitle }}</h2>
      <p class="security__muted">{{ t.security.boxIntro }}</p>
      <SecurityBoxDiagram
        :label="t.security.boxDiagram"
        class="security__diagram"
        data-testid="box-diagram"
      />
      <ul class="security__limits">
        <li v-for="limit in boxLimits" :key="limit.label" data-testid="box-limit">
          <component :is="limit.icon" class="security__icon" />
          <strong>{{ limit.value }}</strong>
          <span>{{ limit.label }}</span>
          <a :href="sandboxFile(limit.file)" rel="noopener" class="security__code">{{
            t.security.codeLink
          }}</a>
        </li>
      </ul>
      <details class="security__details">
        <summary>{{ t.security.spendingTitle }}</summary>
        <ul>
          <li v-for="line in spending" :key="line">{{ line }}</li>
        </ul>
      </details>
    </section>

    <div class="security__pair">
      <section class="security__card">
        <h2 class="security__heading">{{ t.security.startTitle }}</h2>
        <p>{{ t.security.ownerOnly }}</p>
      </section>
      <section class="security__card">
        <h2 class="security__heading">{{ t.security.reviewTitle }}</h2>
        <p>{{ t.security.review }}</p>
      </section>
    </div>

    <section class="security__section">
      <h2 class="security__heading">{{ t.security.limitsTitle }}</h2>
      <ul class="security__known">
        <li v-for="limit in t.security.limits" :key="limit" data-testid="known-limit">
          {{ limit }}
        </li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
.security__section {
  margin-bottom: var(--space-12);
}

.security__heading {
  margin: 0 0 var(--space-3);
  font: 600 var(--text-lg) var(--font-sans);
  color: var(--color-text);
}

.security__muted {
  margin: 0 0 var(--space-4);
  color: var(--color-text-muted);
}

.security__limits {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.security__limits li {
  display: grid;
  align-content: start;
  gap: var(--space-1);
  padding: var(--space-4);
  border-left: 1px solid var(--color-border);
}

.security__limits li:first-child {
  border-left: 0;
}

.security__diagram {
  margin-bottom: var(--space-6);
}

.security__icon {
  margin-bottom: var(--space-2);
  color: var(--color-text-muted);
}

.security__limits strong {
  font: 600 var(--text-2xl) / 1.2 var(--font-sans);
  color: var(--color-text);
}

.security__limits span {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.security__details {
  margin-top: var(--space-4);
}

.security__details summary {
  font-weight: 600;
  cursor: pointer;
}

.security__pair {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-12);
}

.security__card {
  padding: var(--space-4) var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.security__card p {
  margin: 0;
  line-height: 1.6;
}

.security__known {
  display: grid;
  gap: var(--space-2);
  padding-left: var(--space-6);
  color: var(--color-text-muted);
}

.security__code {
  font-size: var(--text-sm);
  color: var(--color-accent);
}

@media (max-width: 760px) {
  .security__limits li {
    border-left: 0;
    border-top: 1px solid var(--color-border);
  }

  .security__limits li:first-child {
    border-top: 0;
  }
}
</style>
