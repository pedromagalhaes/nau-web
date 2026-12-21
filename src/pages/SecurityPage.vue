<script setup lang="ts">
import { computed } from 'vue'
import { RevealOnScroll } from '@pedromagalhaes/nau-lib-ui'
import PageBand from '@/components/PageBand.vue'
import { useLocale } from '@/composables/useLocale'
import { formatDuration, formatUsd } from '@/data/format'
import { RISK_LEVELS, sandboxFile } from '@/data/types'
import { EVIDENCE } from '@/config/evidence'
import { AGENT_BUDGET_USD, AGENT_TIMEOUT_MS, PROXY_CAP_USD } from '@/config/limits'

const { locale, t } = useLocale()

const levels = computed(() => {
  const s = t.value.security
  const outcome = {
    R0: s.outcomes.pr,
    R1: s.outcomes.pr,
    R2: s.outcomes.draft,
    R3: s.outcomes.blocked,
  }
  return RISK_LEVELS.map((level) => ({ level, text: s.risks[level], outcome: outcome[level] }))
})

const boxLimits = computed(() => {
  const l = t.value.security.boxLimits
  return [
    { value: formatUsd(AGENT_BUDGET_USD, locale.value), label: l.budget, file: EVIDENCE.workflow },
    { value: formatUsd(PROXY_CAP_USD, locale.value), label: l.cap, file: EVIDENCE.workflow },
    {
      value: formatDuration(AGENT_TIMEOUT_MS, locale.value),
      label: l.time,
      file: EVIDENCE.agent,
    },
    { value: '0', label: l.internet, file: EVIDENCE.agent },
  ]
})
const spending = computed(() => Object.values(t.value.security.spending))
</script>

<template>
  <section class="page">
    <PageBand :title="t.security.title" :intro="t.security.intro" />

    <RevealOnScroll>
      <section class="security__section">
        <h2 class="security__heading">{{ t.security.risksTitle }}</h2>
        <ol class="security__scale">
          <li
            v-for="item in levels"
            :key="item.level"
            class="security__level"
            data-testid="risk-level"
            :data-level="item.level"
          >
            <b class="security__badge">{{ item.level }}</b>
            <span>{{ item.text }}</span>
            <span class="security__outcome" data-testid="risk-outcome">{{ item.outcome }}</span>
          </li>
        </ol>
      </section>
    </RevealOnScroll>

    <RevealOnScroll>
      <section class="security__section security__box">
        <h2 class="security__heading">{{ t.security.boxTitle }}</h2>
        <p class="security__muted">{{ t.security.boxIntro }}</p>
        <ul class="security__limits">
          <li v-for="limit in boxLimits" :key="limit.label" data-testid="box-limit">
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
    </RevealOnScroll>

    <div class="security__pair">
      <RevealOnScroll>
        <section class="security__card">
          <h2 class="security__heading">{{ t.security.startTitle }}</h2>
          <p>{{ t.security.ownerOnly }}</p>
        </section>
      </RevealOnScroll>
      <RevealOnScroll>
        <section class="security__card">
          <h2 class="security__heading">{{ t.security.reviewTitle }}</h2>
          <p>{{ t.security.review }}</p>
        </section>
      </RevealOnScroll>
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
  margin-bottom: var(--space-16);
}

.security__heading {
  margin: 0 0 var(--space-4);
  font: 700 var(--text-xl) var(--font-display);
  color: var(--color-text);
}

.security__muted {
  margin: 0 0 var(--space-6);
  color: var(--color-text-muted);
}

.security__scale {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.security__level {
  display: grid;
  grid-template-columns: 3rem 1fr auto;
  gap: var(--space-4);
  align-items: center;
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-left-width: 4px;
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.security__level[data-level='R3'] {
  border-left-color: var(--color-error);
}

.security__level[data-level='R0'],
.security__level[data-level='R1'] {
  border-left-color: var(--color-success);
}

.security__level[data-level='R2'] {
  border-left-color: var(--color-accent);
}

.security__badge {
  font: 700 var(--text-xl) var(--font-display);
}

.security__outcome {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  background: var(--color-surface-raised);
  font-size: var(--text-sm);
  font-weight: 700;
  white-space: nowrap;
}

.security__box {
  padding: var(--space-8);
  border-radius: var(--radius-md);
  background:
    radial-gradient(circle at 15% 0%, var(--color-glow-2), transparent 60%), var(--color-surface);
  border: 1px solid var(--color-border);
}

.security__limits {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: var(--space-6);
  margin: 0;
  padding: 0;
  list-style: none;
}

.security__limits li {
  display: grid;
  gap: var(--space-1);
}

.security__limits strong {
  font: 700 var(--text-hero) / 1 var(--font-display);
  color: var(--color-accent);
}

.security__limits span {
  color: var(--color-text-muted);
}

.security__details {
  margin-top: var(--space-6);
}

.security__details summary {
  font-weight: 700;
  cursor: pointer;
}

.security__pair {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: var(--space-6);
  margin-bottom: var(--space-16);
}

.security__card {
  height: 100%;
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.security__known {
  display: grid;
  gap: var(--space-3);
  padding-left: var(--space-6);
  color: var(--color-text-muted);
}

@media (max-width: 760px) {
  .security__level {
    grid-template-columns: 2.5rem 1fr;
  }

  .security__outcome {
    grid-column: 2;
    justify-self: start;
  }
}
.security__code {
  font-size: var(--text-sm);
  color: var(--color-accent);
}
</style>
