<script setup lang="ts">
import { computed } from 'vue'
import PageTitle from '@/components/PageTitle.vue'
import PipelineDiagram from '@/components/PipelineDiagram.vue'
import { useLocale } from '@/composables/useLocale'
import type { PipelineJobKey } from '@/i18n/types'

const { t } = useLocale()

const JOB_KEYS: PipelineJobKey[] = ['intake', 'agent', 'gate', 'checks', 'publish']

const jobs = computed(() => JOB_KEYS.map((key) => ({ key, ...t.value.pipeline.jobs[key] })))
const steps = computed(() => jobs.value.map((job) => job.name))
</script>

<template>
  <section class="page">
    <PageTitle :title="t.pipeline.title" />
    <p class="pipeline__intro">{{ t.pipeline.intro }}</p>

    <PipelineDiagram :steps="steps" :label="t.pipeline.diagramLabel" />

    <div class="pipeline__jobs">
      <article v-for="job in jobs" :key="job.key" class="pipeline__job" data-testid="job">
        <h2 class="pipeline__name">{{ job.name }}</h2>
        <dl class="pipeline__facts">
          <div>
            <dt>{{ t.pipeline.labels.does }}</dt>
            <dd>{{ job.does }}</dd>
          </div>
          <div>
            <dt>{{ t.pipeline.labels.may }}</dt>
            <dd>{{ job.may }}</dd>
          </div>
          <div>
            <dt>{{ t.pipeline.labels.never }}</dt>
            <dd data-testid="never">{{ job.never }}</dd>
          </div>
        </dl>
      </article>
    </div>
  </section>
</template>

<style scoped>
.pipeline__intro {
  max-width: 65ch;
  margin: var(--space-3) 0 var(--space-6);
  color: var(--color-text-muted);
}

.pipeline__jobs {
  display: grid;
  gap: var(--space-4);
}

.pipeline__job {
  padding: var(--space-4) var(--space-6);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.pipeline__name {
  margin: 0 0 var(--space-3);
  font: 700 var(--text-lg) var(--font-display);
  color: var(--color-text);
}

.pipeline__facts {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}

.pipeline__facts dt {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.pipeline__facts dd {
  margin: var(--space-1) 0 0;
  color: var(--color-text);
  overflow-wrap: anywhere;
}
</style>
