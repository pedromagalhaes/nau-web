<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue'
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()

const RISK_LEVELS = ['R0', 'R1', 'R2', 'R3'] as const
</script>

<template>
  <section class="page">
    <PageTitle :title="t.security.title" />
    <p class="security__intro">{{ t.security.intro }}</p>

    <section class="security__section">
      <h2 class="security__heading">{{ t.security.risksTitle }}</h2>
      <dl class="security__risks">
        <template v-for="level in RISK_LEVELS" :key="level">
          <dt data-testid="risk-level">{{ level }}</dt>
          <dd>{{ t.security.risks[level] }}</dd>
        </template>
      </dl>
    </section>

    <section class="security__section">
      <h2 class="security__heading">{{ t.security.spendingTitle }}</h2>
      <ul class="security__list">
        <li>{{ t.security.spending.cli }}</li>
        <li>{{ t.security.spending.proxy }}</li>
        <li>{{ t.security.spending.timeout }}</li>
        <li>{{ t.security.spending.monthly }}</li>
      </ul>
    </section>

    <section class="security__section">
      <h2 class="security__heading">{{ t.security.reviewTitle }}</h2>
      <p class="security__text">{{ t.security.review }}</p>
    </section>

    <section class="security__section">
      <h2 class="security__heading">{{ t.security.startTitle }}</h2>
      <p class="security__text">{{ t.security.ownerOnly }}</p>
    </section>

    <section class="security__section">
      <h2 class="security__heading">{{ t.security.limitsTitle }}</h2>
      <ul class="security__list">
        <li v-for="limit in t.security.limits" :key="limit" data-testid="known-limit">
          {{ limit }}
        </li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
.security__intro {
  max-width: 65ch;
  margin: var(--space-3) 0 var(--space-8);
  color: var(--color-text-muted);
}

.security__section {
  margin-bottom: var(--space-8);
}

.security__heading {
  margin: 0 0 var(--space-4);
  font: 700 var(--text-lg) var(--font-display);
  color: var(--color-text);
}

.security__text {
  max-width: 65ch;
  margin: 0;
  color: var(--color-text);
}

.security__risks {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--space-3) var(--space-4);
  margin: 0;
}

.security__risks dt {
  font-weight: 700;
  color: var(--color-text);
}

.security__risks dd {
  margin: 0;
  color: var(--color-text);
}

.security__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding-left: var(--space-6);
  color: var(--color-text);
}

@media (max-width: 480px) {
  .security__risks {
    grid-template-columns: 1fr;
  }
}
</style>
