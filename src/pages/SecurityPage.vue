<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import BaseIcon from '@/components/icons/BaseIcon.vue'
import ProofVerifiedIcon from '@/components/icons/ProofVerifiedIcon.vue'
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

const nodes = ['agent', 'proxy', 'model'] as const
const selected = ref<(typeof nodes)[number]>('proxy')
const security = computed(() => t.value.security)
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
defineProps<{ embedded?: boolean }>()
</script>

<template>
  <section class="page">
    <PageBand
      v-if="!embedded"
      scene="security"
      :title="t.security.title"
      :intro="t.security.intro"
    />

    <section class="isolation">
      <div class="intro">
        <h2>{{ security.boxTitle }}</h2>
        <p>{{ security.boxIntro }}</p>
      </div>
      <SecurityBoxDiagram
        :key="selected"
        :label="security.boxDiagram"
        :selected="selected"
        class="diagram"
        data-testid="box-diagram"
      />
      <div class="explorer">
        <div class="choices" role="group" :aria-label="security.boxTitle">
          <button
            v-for="node in nodes"
            :key="node"
            type="button"
            :aria-pressed="selected === node"
            aria-controls="node-info"
            @click="selected = node"
          >
            {{ security.nodes[node].title }}
          </button>
        </div>
        <p id="node-info" aria-live="polite">{{ security.nodes[selected].text }}</p>
      </div>
      <div class="controls">
        <h2>{{ security.controls }}</h2>
        <p>{{ security.budgetNote }}</p>
      </div>
      <ul class="limits">
        <li v-for="limit in boxLimits" :key="limit.label" data-testid="box-limit">
          <component :is="limit.icon" />
          <div>
            <strong>{{ limit.value }}</strong> <span>{{ limit.label }}</span>
          </div>
          <a
            :href="sandboxFile(limit.file)"
            rel="noopener"
            :aria-label="security.codeLink + ' · ' + limit.label"
            >{{ security.codeLink }} <span aria-hidden="true">↗</span></a
          >
        </li>
      </ul>
      <details class="spending">
        <summary>{{ security.spendingTitle }}</summary>
        <ul>
          <li v-for="line in spending" :key="line">{{ line }}</li>
        </ul>
      </details>
    </section>

    <section class="people">
      <h2>{{ security.people }}</h2>
      <div class="decisions">
        <article>
          <BaseIcon name="authorise">
            <circle cx="9" cy="7" r="4" />
            <path d="M2 21v-2a7 7 0 0 1 13-3m0-5 2 2 5-6" />
          </BaseIcon>
          <div>
            <h3>{{ security.startTitle }}</h3>
            <p>{{ security.ownerOnly }}</p>
          </div>
        </article>
        <article>
          <ProofVerifiedIcon />
          <div>
            <h3>{{ security.reviewTitle }}</h3>
            <p>{{ security.review }}</p>
          </div>
        </article>
      </div>
    </section>
    <section id="response" tabindex="-1" class="people assurance">
      <h2>{{ security.assurance }}</h2>
      <p>{{ security.gap }}</p>
      <div class="decisions">
        <article v-for="item in security.response" :key="item.title">
          <div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
          </div>
        </article>
      </div>
    </section>
    <section class="known">
      <h2>{{ security.limitsTitle }}</h2>
      <div>
        <details v-for="(limit, index) in security.limits" :key="index" data-testid="known-limit">
          <summary>{{ security.limitTitles[index] }}</summary>
          <p>{{ limit }}</p>
        </details>
      </div>
    </section>
  </section>
</template>
<style scoped>
h2,
h3,
p {
  margin: 0;
}
h2 {
  font: 600 var(--text-xl)/1.2 var(--font-display);
  letter-spacing: -0.025em;
}
h3 {
  font-size: var(--text-lg);
  line-height: 1.3;
}
p,
.spending ul {
  line-height: 1.6;
  color: var(--color-text-muted);
}
.controls p,
.intro p,
article p {
  margin-top: var(--space-2);
}
.isolation {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  grid-template-areas: 'intro controls' 'diagram limits' 'explorer limits' 'explorer spending';
  grid-template-rows: auto 1fr auto auto;
  column-gap: var(--space-12);
}
.intro {
  grid-area: intro;
  margin-bottom: var(--space-4);
}
.diagram {
  grid-area: diagram;
  align-self: stretch;
  min-height: 0;
  height: 100%;
  padding: var(--space-3) var(--space-4) 0;
  background:
    radial-gradient(var(--color-border) 0.85px, transparent 1px) center / var(--space-4)
      var(--space-4),
    var(--color-surface);
  border: 1px solid var(--color-border);
  border-bottom: none;
  border-radius: var(--radius-md) var(--radius-md) 0 0;
}
.explorer {
  grid-area: explorer;
  border: 1px solid var(--color-border);
  border-top: none;
  border-radius: 0 0 var(--radius-md) var(--radius-md);
}
.choices {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: var(--space-2) var(--space-4) var(--space-4);
  gap: var(--space-2);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}
button {
  font: 600 var(--text-sm) var(--font-sans);
  color: var(--color-text);
  padding: var(--space-3) var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg);
  cursor: pointer;
}
button:hover {
  border-color: var(--color-accent);
}
button[aria-pressed='true'] {
  color: var(--color-accent-strong);
  background: var(--color-accent-wash);
  border-color: var(--color-accent);
}
.explorer p {
  padding: var(--space-4) var(--space-6);
  min-height: calc(4.8em + var(--space-8));
}
.controls {
  grid-area: controls;
}
.limits {
  grid-area: limits;
  list-style: none;
  padding: 0;
  margin: var(--space-2) 0 0;
  display: grid;
}
.limits li {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
}
.limits svg {
  color: var(--color-accent);
}
.limits strong {
  display: block;
  font: 600 var(--text-lg) var(--font-sans);
}
.limits div span {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
.limits a {
  margin-left: auto;
  flex: none;
  font-size: var(--text-sm);
  font-weight: 600;
  text-decoration: none;
}
.limits a:hover {
  text-decoration: underline;
}
.spending {
  grid-area: spending;
}
.spending ul {
  padding-left: var(--space-6);
  margin: 0 0 var(--space-4);
  font-size: var(--text-sm);
}
summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) 0;
  cursor: pointer;
  font-weight: 600;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
summary::after {
  content: '';
  width: var(--space-2);
  height: var(--space-2);
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(45deg);
  margin-right: var(--space-1);
  flex: none;
}
details[open] summary::after {
  transform: rotate(225deg);
}
summary:hover,
details[open] summary {
  color: var(--color-accent);
}
.people,
.known {
  margin-top: var(--space-12);
}
.decisions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-6);
  margin-top: var(--space-6);
}
article {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}
article svg {
  box-sizing: content-box;
  padding: var(--space-2);
  background: var(--color-success-subtle);
  color: var(--color-success);
  border-radius: var(--radius-sm);
}
.known {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: var(--space-6);
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-8);
}
.known h2 {
  padding-top: var(--space-3);
}
.known details {
  border-bottom: 1px solid var(--color-border);
}
.known summary {
  justify-content: flex-start;
}
.known summary::before {
  content: '';
  width: var(--space-2);
  height: var(--space-2);
  border-radius: var(--radius-pill);
  background: var(--color-attention);
}
.known summary::after {
  margin-left: auto;
}
.known p {
  padding: 0 var(--space-6) var(--space-4) 0;
}
@media (min-width: 901px) {
  .spending[open] {
    grid-column: 2;
    grid-row: 4/6;
  }
  .isolation:has(.spending[open]) .explorer {
    align-self: start;
  }
}
@media (max-width: 900px) {
  .isolation,
  .decisions,
  .known {
    display: flex;
    flex-direction: column;
  }
  .diagram {
    height: auto;
  }
  .controls {
    margin-top: var(--space-8);
  }
  .known {
    gap: var(--space-2);
  }
}
@media (max-width: 540px) {
  .choices,
  .diagram {
    padding-inline: var(--space-2);
  }
  .limits li {
    gap: var(--space-2);
    overflow-wrap: anywhere;
  }
  article,
  .explorer p {
    padding: var(--space-4);
  }
  article {
    flex-direction: column;
  }
  .limits a span {
    display: none;
  }
}
.assurance .decisions {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}
.assurance article {
  border-top: 3px solid var(--color-attention);
}
</style>
