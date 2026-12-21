<script setup lang="ts">
import { computed } from 'vue'
import { RevealOnScroll } from '@pedromagalhaes/nau-lib-ui'
import PageBand from '@/components/PageBand.vue'
import PipelineDiagram from '@/components/PipelineDiagram.vue'
import { useLocale } from '@/composables/useLocale'
import type { PipelineJobKey, PipelineStepKey } from '@/i18n/types'

const { t } = useLocale()

const STEP_KEYS: PipelineStepKey[] = ['jira', 'approval', 'box', 'shield', 'pr', 'review']
const JOB_KEYS: PipelineJobKey[] = ['access', 'agent', 'gate', 'checks', 'publish']

const steps = computed(() => STEP_KEYS.map((key) => ({ key, ...t.value.pipeline.steps[key] })))
const names = computed(() => steps.value.map((step) => step.name))
const jobs = computed(() => JOB_KEYS.map((key) => ({ key, ...t.value.pipeline.jobs[key] })))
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
      </section>
    </RevealOnScroll>

    <details class="pipeline__details" data-testid="jobs">
      <summary>{{ t.pipeline.jobsTitle }}</summary>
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
    </details>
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

.pipeline__details summary {
  font: 700 var(--text-lg) var(--font-display);
  cursor: pointer;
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

  .pipeline__map {
    grid-template-columns: 1fr;
  }

  .pipeline__arrow {
    justify-self: center;
    transform: rotate(90deg);
  }
}
</style>
