<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageBand from '@/components/PageBand.vue'
import PipelineDiagram from '@/components/PipelineDiagram.vue'
import { CASE_STUDY_RUN } from '@/data/featured'
import type { RunEntry } from '@/data/types'
import IsolationFlow from '@/components/landing/IsolationFlow.vue'
import ApprovalFlow from '@/components/landing/ApprovalFlow.vue'
import ReviewFlow from '@/components/landing/ReviewFlow.vue'
import RiskFlow from '@/components/landing/RiskFlow.vue'
import { useLocale } from '@/composables/useLocale'
import PullRequestFlow from '@/components/landing/PullRequestFlow.vue'
import type { PipelineStep, PipelineStepKey } from '@/i18n/types'

const { t } = useLocale()

const STEP_KEYS: PipelineStepKey[] = ['jira', 'box', 'shield', 'pr', 'review']
const steps = computed<PipelineStep[]>(() => {
  const labels = t.value.pipeline.steps
  return STEP_KEYS.map((key) => ({ key, ...labels[key] }))
})
const router = useRouter()
const isolationPath = '/#isolation'
const selected = ref<PipelineStepKey | null>(
  router.currentRoute.value.fullPath === isolationPath ? 'box' : null,
)
onUnmounted(
  router.afterEach((to) => {
    if (to.fullPath === isolationPath) selected.value = 'box'
  }),
)

async function selectStep(key: PipelineStepKey) {
  selected.value = selected.value === key ? null : key
  if (!selected.value) return
  await nextTick()
  const trigger = document.getElementById('stage-title-' + STEP_KEYS.indexOf(key))
  if (!trigger) return
  const bounds = trigger.getBoundingClientRect()
  if (bounds.top <= 0 || bounds.bottom > window.innerHeight * 0.55)
    trigger.scrollIntoView({ block: 'start' })
}

const props = defineProps<{ embedded?: boolean; run?: RunEntry | null }>()
const example = computed(() =>
  props.run?.id === CASE_STUDY_RUN && !props.run.demo ? props.run : null,
)
</script>

<template>
  <section class="page">
    <PageBand
      :embedded="embedded"
      scene="pipeline"
      :title="t.pipeline.title"
      :kicker="t.pipeline.kicker"
    />

    <PipelineDiagram
      v-slot="{ step, active }"
      :steps="steps"
      :label="t.pipeline.diagramLabel"
      :selected="selected"
      @select="selectStep"
    >
      <div class="step">
        <ApprovalFlow v-if="active && step.key === 'jira'" :run="example" />
        <IsolationFlow v-else-if="active && step.key === 'box'" />
        <RiskFlow v-else-if="active && step.key === 'shield'" :run="example" />
        <PullRequestFlow v-else-if="active && step.key === 'pr'" :run="example" />
        <ReviewFlow v-else-if="active && step.key === 'review'" />
      </div>
    </PipelineDiagram>
  </section>
</template>

<style scoped>
.step {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: var(--space-6);
  padding: var(--space-6);
}
@media (max-width: 760px) {
  .step {
    padding: var(--space-4);

    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-4);
  }
}
.page :deep(.band) {
  margin-bottom: var(--space-4);
}
.page :deep(.band__banner) {
  padding: 0;
  border: 0;
  background: none;
}
.page :deep(.band__banner svg) {
  justify-self: end;
  width: auto;
  height: var(--space-16);
}
@media (max-width: 760px) {
  .page :deep(.band__banner) {
    padding: 0;
    grid-template-columns: 1fr auto;
  }
  .page :deep(.band__banner svg) {
    width: var(--space-24);
    height: auto;
  }
}
</style>
