<script setup lang="ts">
import { computed, ref } from 'vue'
import PageBand from '@/components/PageBand.vue'
import FlowIcon from '@/components/landing/FlowIcon.vue'
import LimitBudgetIcon from '@/components/icons/LimitBudgetIcon.vue'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { AGENT_BUDGET_USD } from '@/config/limits'
import { formatCount, formatUsd } from '@/data/format'
import { headlineStats } from '@/data/stats'
import { LINKEDIN } from '@/data/types'

const data = useSiteData()
const { locale, t } = useLocale()
const team = computed(() => t.value.team)
const checked = ref<number[]>([])
const total = computed(() => team.value.needs.items.length)
const progress = computed(() =>
  team.value.needs.progress
    .replace('{count}', formatCount(checked.value.length, locale.value))
    .replace('{total}', formatCount(total.value, locale.value)),
)
const volume = ref(10)
const average = computed(() => headlineStats(data.runs).averageCostUsd)
const estimate = computed(() => (average.value === null ? null : average.value * volume.value))
const expenses = ref<Record<'fixed' | 'hours' | 'rate', number | ''>>({
  fixed: '',
  hours: '',
  rate: '',
})
const monthly = computed(() => {
  const { fixed, hours, rate } = expenses.value
  if (
    estimate.value === null ||
    fixed === '' ||
    hours === '' ||
    rate === '' ||
    Math.min(fixed, hours, rate) < 0
  )
    return null
  const total = estimate.value + fixed + hours * rate
  return Number.isFinite(total) ? total : null
})
const decisions = ['approval', 'checks', 'pr'] as const
defineProps<{ embedded?: boolean }>()
</script>

<template>
  <section class="page">
    <PageBand v-if="!embedded" scene="team" :title="team.title" :intro="team.intro" />
    <div class="team">
      <div class="split fit">
        <article v-for="item in team.fit" :key="item.title" class="panel">
          <h2>{{ item.title }}</h2>
          <p>{{ item.text }}</p>
        </article>
      </div>
      <div class="split">
        <section class="panel needs" data-testid="needs">
          <h2>{{ team.needs.title }}</h2>
          <p>{{ team.needs.hint }}</p>
          <ul>
            <li v-for="(item, index) in team.needs.items" :key="index">
              <label class="requirement">
                <input v-model="checked" type="checkbox" :value="index" />
                {{ item }}
              </label>
            </li>
          </ul>
          <div class="progress">
            <svg viewBox="0 0 40 40" fill="none" stroke-width="4" aria-hidden="true">
              <circle cx="20" cy="20" r="17" stroke="var(--color-border)" />
              <circle
                class="meter"
                cx="20"
                cy="20"
                r="17"
                stroke="currentColor"
                transform="rotate(-90 20 20)"
                pathLength="100"
                stroke-dasharray="100"
                :stroke-dashoffset="100 - (100 * checked.length) / total"
              />
              <path
                v-if="checked.length === total"
                d="M12 20l5 5 11-11"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <strong role="status">{{ progress }}</strong>
            <button type="button" :disabled="!checked.length" @click="checked = []">
              {{ team.needs.reset }}
            </button>
          </div>
        </section>

        <div class="story panel">
          <section data-testid="member">
            <h2><FlowIcon step="ticket" />{{ team.member.title }}</h2>
            <p>{{ team.member.text }}</p>
          </section>
          <section class="human" data-testid="human">
            <h2>{{ team.human.title }}</h2>
            <ul>
              <li v-for="(step, index) in decisions" :key="step">
                <FlowIcon :step="step" />{{ team.human.items[index] }}
              </li>
            </ul>
          </section>
        </div>
      </div>
      <section id="monthly" tabindex="-1" class="panel split cost" data-testid="cost">
        <div>
          <h2><LimitBudgetIcon />{{ team.cost.title }}</h2>
          <dl>
            <div>
              <dt>{{ team.cost.average }}</dt>
              <dd>{{ formatUsd(average, locale) }}</dd>
            </div>
            <div>
              <dt>{{ team.cost.cap }}</dt>
              <dd>{{ formatUsd(AGENT_BUDGET_USD, locale) }}</dd>
            </div>
          </dl>
          <p>{{ team.cost.note }} {{ team.cost.runner }}</p>
        </div>
        <div class="calculator">
          <label for="volume"
            >{{ team.cost.volume }} <strong>{{ formatCount(volume, locale) }}</strong></label
          >
          <input id="volume" v-model.number="volume" type="range" min="1" max="100" />
          <output for="volume">
            <span
              >{{ team.cost.estimate
              }}<strong data-testid="estimate">{{ formatUsd(estimate, locale) }}</strong></span
            >
            <span
              >{{ team.cost.budget
              }}<strong>{{ formatUsd(AGENT_BUDGET_USD * volume, locale) }}</strong></span
            >
          </output>
        </div>
      </section>
      <details class="panel monthly">
        <summary>{{ team.cost.monthly }}</summary>
        <p>{{ team.cost.explain }}</p>
        <div class="fields">
          <label v-for="(_, key) in expenses" :key="key"
            >{{ team.cost[key] }}
            <input
              v-model.number="expenses[key]"
              :name="key"
              type="number"
              step="any"
              min="0"
              inputmode="decimal"
            />
          </label>
        </div>
        <p role="status">
          {{ team.cost.total }} ·
          <strong>{{
            monthly !== null
              ? formatUsd(monthly, locale)
              : estimate === null
                ? team.cost.noData
                : team.cost.pending
          }}</strong>
        </p>
      </details>
      <section id="repositories" tabindex="-1" class="panel repos" data-testid="repos">
        <div>
          <h2>{{ t.pipeline.reposTitle }}</h2>
          <p>{{ t.pipeline.reposIntro }}</p>
          <p class="note">{{ t.pipeline.reposNotYet }}</p>
        </div>
        <div class="map">
          <div class="libs">
            <div class="node"><b>nau-lib-ui</b>{{ t.pipeline.repos.ui }}</div>
            <div class="node"><b>nau-lib-core</b>{{ t.pipeline.repos.core }}</div>
          </div>
          <svg
            viewBox="0 0 48 120"
            stroke="currentColor"
            fill="none"
            stroke-width="2"
            aria-hidden="true"
          >
            <path d="M0 1h8q10 0 10 10v98q0 10-10 10H0M18 60h48m-7-7 7 7-7 7" />
          </svg>
          <div class="node site"><b>nau-web</b>{{ t.pipeline.repos.web }}</div>
        </div>
      </section>

      <section class="panel cross">
        <h2>{{ t.pipeline.crossTitle }}</h2>
        <p>{{ t.pipeline.crossIntro }}</p>
        <ol>
          <li v-for="item in t.pipeline.cross" :key="item.title">
            <strong>{{ item.title }}</strong>
            <p>{{ item.text }}</p>
          </li>
        </ol>
        <p>{{ t.pipeline.future }}</p>
      </section>

      <section class="limits" data-testid="not-yet">
        <FlowIcon step="risk" />
        <div>
          <h2>{{ team.notYet.title }}</h2>
          <p>{{ team.notYet.text }}</p>
        </div>
      </section>
      <a v-if="!embedded" :href="LINKEDIN" rel="noopener" class="team__button" data-testid="contact"
        >{{ team.contact }} <span aria-hidden="true">↗</span></a
      >
    </div>
  </section>
</template>

<style scoped>
.team,
.split,
.story,
ul,
.needs {
  display: grid;
  gap: var(--space-6);
}
.split {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.panel {
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}
h2,
p,
ul,
dl,
dd {
  margin: 0;
}
h2,
.progress,
.human li,
.requirement,
.calculator label,
.limits {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
h2 {
  font: 600 var(--text-xl)/1.2 var(--font-display);
  letter-spacing: -0.025em;
}
p,
dt,
output {
  color: var(--color-text-muted);
  line-height: 1.55;
}
p {
  margin-top: var(--space-3);
}
ul {
  list-style: none;
  padding: 0;
  gap: var(--space-2);
}
.needs {
  gap: var(--space-3);
  grid-template-rows: auto auto 1fr auto;
}
.needs p {
  margin: 0;
}
.requirement {
  height: 100%;
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
  line-height: 1.4;
}
.requirement input {
  flex: none;
  margin: 0;
  width: var(--space-4);
  height: var(--space-4);
  accent-color: var(--color-success);
  cursor: pointer;
}
.requirement:hover,
.requirement:focus-within,
.requirement:has(:checked) {
  border-color: var(--color-success);
}
.requirement:has(:checked) {
  background: var(--color-success-subtle);
}
.progress {
  font-size: var(--text-sm);
}
.progress svg {
  width: var(--space-8);
  color: var(--color-success);
}
button {
  margin-left: auto;
  background: none;
  border: none;
  padding: var(--space-2);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  color: var(--color-accent);
}
button:disabled {
  color: var(--color-text-muted);
  cursor: default;
}
.story {
  align-content: center;
  gap: var(--space-6);
}
.story h2 svg,
.cost h2 svg,
.human svg,
.limits > svg {
  box-sizing: content-box;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  background: var(--color-accent-wash);
  color: var(--color-accent);
}
.human {
  padding-top: var(--space-6);
  border-top: 1px solid var(--color-border);
}
.human ul {
  margin-top: var(--space-4);
}
.human svg {
  color: var(--color-success);
  background: var(--color-success-subtle);
  border-radius: var(--radius-pill);
  width: var(--space-4);
  height: var(--space-4);
}
.cost {
  align-items: center;
}
.cost p,
dt,
output {
  font-size: var(--text-sm);
}
dl,
output {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
  margin-top: var(--space-4);
}
dl div,
output span {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
}
dd,
.calculator strong {
  font: 600 var(--text-2xl)/1.3 var(--font-display);
  letter-spacing: -0.025em;
  color: var(--color-accent-strong);
  font-variant-numeric: tabular-nums;
}
.calculator {
  padding: var(--space-6);
  border-radius: var(--radius-md);
  background: var(--color-accent-wash);
}
.calculator label {
  justify-content: space-between;
  font-weight: 600;
}
.calculator input {
  display: block;
  width: 100%;
  margin: var(--space-2) 0;
  height: var(--space-8);
  accent-color: var(--color-accent);
  cursor: pointer;
}
.limits {
  align-items: flex-start;
  padding: var(--space-6);
  border-top: 1px solid var(--color-border);
}
.limits > svg {
  background: var(--color-attention-subtle);
  color: var(--color-attention);
}
a {
  display: inline-block;
  margin-top: var(--space-3);
  text-decoration: none;
  font-weight: 600;
  color: var(--color-accent);
}
.limits a:hover,
button:enabled:hover {
  text-decoration: underline;
}
.team__button {
  justify-self: center;
  margin: 0;
  padding: var(--space-3) var(--space-6);
  background: var(--color-accent);
  color: var(--color-on-accent);
  border-radius: var(--radius-sm);
}
@media (prefers-reduced-motion: no-preference) {
  .meter {
    transition: stroke-dashoffset var(--transition);
  }
  .requirement {
    transition:
      background var(--transition),
      border-color var(--transition);
  }
  a span {
    display: inline-block;
    transition: transform var(--transition);
  }
  a:hover span {
    transform: translateX(var(--space-1));
  }
  .team__button:hover span {
    transform: translate(var(--space-1), calc(-1 * var(--space-1)));
  }
}
@media (max-width: 800px) {
  .split {
    grid-template-columns: minmax(0, 1fr);
  }
  .panel,
  .calculator {
    padding: var(--space-4);
  }
  .limits {
    padding: var(--space-4) 0;
  }
  dd,
  .calculator strong {
    font-size: var(--text-xl);
  }
}

.fit h2 {
  font-size: var(--text-lg);
}
.fit article {
  border-left: 3px solid var(--color-accent);
}
.fit article:first-child {
  border-color: var(--color-success);
}
.fit article:nth-child(2) {
  border-color: var(--color-attention);
}
.monthly summary {
  cursor: pointer;
  color: var(--color-accent);
  font-weight: 600;
}
.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: var(--space-4);
  margin-top: var(--space-4);
  align-items: end;
}
.fields label {
  font-size: var(--text-sm);
}
.fields input {
  display: block;
  width: 100%;
  margin-top: var(--space-2);
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-3);
  font: inherit;
}
.monthly strong {
  color: var(--color-accent-strong);
}
.repos {
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: var(--space-8);
  align-items: center;
}
.note {
  font-size: var(--text-sm);
  margin-bottom: var(--space-4);
}
.map {
  display: grid;
  grid-template-columns: 1fr var(--space-12) 1fr;
  align-items: center;
}
.map svg {
  color: var(--color-accent);
  width: 100%;
}
.libs {
  display: grid;
  gap: var(--space-3);
}
.node {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
  font-size: var(--text-sm);
  line-height: 1.5;
  color: var(--color-text-muted);
  background: var(--color-surface);
}
.node b {
  font-family: var(--font-mono);
  color: var(--color-text);
}

.node,
.cross li {
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-bg);
}
.node.site {
  border-color: var(--color-accent);
  background: var(--color-accent-wash);
}
.cross ol {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
  padding: 0;
  list-style: none;
}
.cross li {
  font-size: var(--text-sm);
  padding: var(--space-4);
}
.cross strong {
  color: var(--color-accent-strong);
}
@media (max-width: 900px) {
  .repos,
  .cross ol {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 540px) {
  .map {
    grid-template-columns: minmax(0, 1fr);
  }
  .map svg {
    justify-self: center;
    transform: rotate(90deg);
    height: var(--space-8);
  }
}
</style>
