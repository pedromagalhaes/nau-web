<script setup lang="ts">
import { computed } from 'vue'
import { RevealOnScroll } from '@pedromagalhaes/nau-lib-ui'
import { RouterLink } from 'vue-router'
import PageBand from '@/components/PageBand.vue'
import PipelineDiagram from '@/components/PipelineDiagram.vue'
import { useLocale } from '@/composables/useLocale'
import { EVIDENCE, type EvidenceKey } from '@/config/evidence'
import { RISK_LEVELS, sandboxFile } from '@/data/types'
import type { PipelineJobKey, PipelineStepKey } from '@/i18n/types'

const { t } = useLocale()

const STEP_KEYS: PipelineStepKey[] = ['jira', 'approval', 'box', 'shield', 'pr', 'review']
const JOB_KEYS: PipelineJobKey[] = ['access', 'agent', 'gate', 'checks', 'publish']

const steps = computed(() => STEP_KEYS.map((key) => ({ key, ...t.value.pipeline.steps[key] })))
const names = computed(() => steps.value.map((step) => step.name))
const jobs = computed(() => JOB_KEYS.map((key) => ({ key, ...t.value.pipeline.jobs[key] })))
const risks = computed(() =>
  RISK_LEVELS.map((level) => ({ level, ...t.value.pipeline.risk.levels[level] })),
)
const evidence = computed(() =>
  (Object.keys(EVIDENCE) as EvidenceKey[]).map((key) => ({
    key,
    label: t.value.pipeline.evidence.items[key],
    path: EVIDENCE[key],
    href: sandboxFile(EVIDENCE[key]),
  })),
)
</script>

<template>
  <section class="page">
    <PageBand :title="t.pipeline.title" :kicker="t.pipeline.kicker" :intro="t.pipeline.intro">
      <PipelineDiagram :steps="names" :label="t.pipeline.diagramLabel" />
    </PageBand>

    <ol class="pipeline__steps">
      <li v-for="(step, index) in steps" :key="step.key">
        <RevealOnScroll>
          <article class="pipeline__step" data-testid="step">
            <span class="pipeline__number" aria-hidden="true">{{ index + 1 }}</span>
            <div>
              <h2 class="pipeline__name">{{ step.name }}</h2>
              <p class="pipeline__does">{{ step.does }}</p>
              <dl class="pipeline__facts">
                <div>
                  <dt>{{ t.pipeline.labels.may }}</dt>
                  <dd data-testid="may">{{ step.may }}</dd>
                </div>
                <div>
                  <dt>{{ t.pipeline.labels.never }}</dt>
                  <dd data-testid="never">{{ step.never }}</dd>
                </div>
              </dl>
            </div>
          </article>
        </RevealOnScroll>
      </li>
    </ol>

    <RevealOnScroll>
      <section class="pipeline__repos" data-testid="repos">
        <h2 class="pipeline__heading">{{ t.pipeline.reposTitle }}</h2>
        <p class="pipeline__muted">{{ t.pipeline.reposIntro }}</p>
        <div class="pipeline__map">
          <div class="pipeline__libs">
            <div class="pipeline__node">
              <b>nau-lib-ui</b><span>{{ t.pipeline.repos.ui }}</span>
            </div>
            <div class="pipeline__node">
              <b>nau-lib-core</b><span>{{ t.pipeline.repos.core }}</span>
            </div>
          </div>
          <span class="pipeline__arrow" aria-hidden="true">→</span>
          <div class="pipeline__node pipeline__node--site">
            <b>nau-web</b><span>{{ t.pipeline.repos.web }}</span>
          </div>
        </div>
        <p class="pipeline__muted pipeline__note">{{ t.pipeline.reposNotYet }}</p>
        <RouterLink to="/packages" class="pipeline__link"
          >{{ t.pipeline.packagesLink }} →</RouterLink
        >
      </section>
    </RevealOnScroll>

    <section class="pipeline__block" data-testid="risk">
      <h2 class="pipeline__heading">{{ t.pipeline.risk.title }}</h2>
      <p class="pipeline__muted">{{ t.pipeline.risk.intro }}</p>
      <ul class="pipeline__risks">
        <li v-for="risk in risks" :key="risk.level" class="pipeline__risk" data-testid="risk-level">
          <b>{{ risk.level }}</b>
          <span>{{ risk.what }}</span>
          <span class="pipeline__outcome" data-testid="risk-outcome">{{ risk.outcome }}</span>
        </li>
      </ul>
    </section>

    <section class="pipeline__block" data-testid="jobs">
      <h2 class="pipeline__heading">{{ t.pipeline.jobsTitle }}</h2>
      <div class="pipeline__table">
        <table>
          <thead>
            <tr>
              <th scope="col">{{ t.pipeline.jobsColumns.job }}</th>
              <th scope="col">{{ t.pipeline.jobsColumns.runsCode }}</th>
              <th scope="col">{{ t.pipeline.jobsColumns.credentials }}</th>
              <th scope="col">{{ t.pipeline.jobsColumns.does }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="job in jobs" :key="job.key">
              <th scope="row">{{ job.name }}</th>
              <td>{{ job.runsCode }}</td>
              <td>{{ job.credentials }}</td>
              <td>{{ job.does }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="pipeline__block" data-testid="evidence">
      <h2 class="pipeline__heading">{{ t.pipeline.evidence.title }}</h2>
      <p class="pipeline__muted">{{ t.pipeline.evidence.intro }}</p>
      <ul class="pipeline__evidence">
        <li v-for="item in evidence" :key="item.key">
          <a :href="item.href" rel="noopener">{{ item.label }}</a>
          <code>{{ item.path }}</code>
        </li>
      </ul>
    </section>
  </section>
</template>

<style scoped>
.pipeline__steps {
  display: grid;
  gap: var(--space-6);
  margin: 0 0 var(--space-16);
  padding: 0;
  list-style: none;
}

.pipeline__step {
  display: grid;
  grid-template-columns: 3rem 1fr;
  gap: var(--space-6);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.pipeline__number {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--color-accent-wash);
  color: var(--color-accent);
  font: 700 var(--text-xl) var(--font-display);
}

.pipeline__name,
.pipeline__heading {
  margin: 0;
  font: 700 var(--text-xl) var(--font-display);
  color: var(--color-text);
}

.pipeline__does {
  margin: var(--space-2) 0 var(--space-4);
  font-size: var(--text-lg);
  color: var(--color-text);
}

.pipeline__facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: var(--space-4);
  margin: 0;
}

.pipeline__facts dt {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.pipeline__facts dd {
  margin: var(--space-1) 0 0;
}

.pipeline__muted {
  margin: var(--space-2) 0 var(--space-6);
  color: var(--color-text-muted);
}

.pipeline__repos {
  margin-bottom: var(--space-16);
}

.pipeline__map {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: var(--space-6);
  align-items: center;
}

.pipeline__libs {
  display: grid;
  gap: var(--space-4);
}

.pipeline__node {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.pipeline__node b {
  font-family: ui-monospace, monospace;
}

.pipeline__node span {
  color: var(--color-text-muted);
}

.pipeline__node--site {
  border-color: var(--color-accent);
}

.pipeline__arrow {
  font-size: var(--text-2xl);
  color: var(--color-accent);
}

.pipeline__block {
  margin-bottom: var(--space-16);
}

.pipeline__note {
  margin-top: var(--space-6);
  margin-bottom: var(--space-2);
}

.pipeline__link,
.pipeline__evidence a {
  color: var(--color-accent);
  font-weight: 600;
  text-decoration: none;
}

.pipeline__link:hover,
.pipeline__evidence a:hover {
  text-decoration: underline;
}

.pipeline__risks,
.pipeline__evidence {
  margin: 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.pipeline__risk,
.pipeline__evidence li {
  display: grid;
  grid-template-columns: 3rem 1fr auto;
  gap: var(--space-4);
  align-items: baseline;
  padding: var(--space-3) var(--space-4);
  border-top: 1px solid var(--color-border);
}

.pipeline__evidence li {
  grid-template-columns: 1fr auto;
}

.pipeline__risk:first-child,
.pipeline__evidence li:first-child {
  border-top: 0;
}

.pipeline__outcome {
  padding: 0 var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.pipeline__evidence code {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  overflow-wrap: anywhere;
}

.pipeline__table {
  margin-top: var(--space-4);
  overflow-x: auto;
}

.pipeline__table table {
  width: 100%;
  border-collapse: collapse;
}

.pipeline__table th,
.pipeline__table td {
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  vertical-align: top;
}

@media (max-width: 760px) {
  .pipeline__step {
    grid-template-columns: 1fr;
  }

  .pipeline__map,
  .pipeline__evidence li {
    grid-template-columns: 1fr;
  }

  .pipeline__arrow {
    justify-self: center;
    transform: rotate(90deg);
  }
}
</style>
