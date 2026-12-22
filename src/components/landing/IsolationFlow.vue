<script setup lang="ts">
import { computed, ref } from 'vue'
import FlowRule from './FlowRule.vue'
import AgentDiagram from './AgentDiagram.vue'
import './landing-colors.css'
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()
const copy = computed(() => t.value.pipeline.isolation)
type Node = 'agent' | 'proxy' | 'model'
const selected = ref<Node>('agent')
const returning = ref(false)
const manual = ref(false)

function arrive(node: Node) {
  if (node !== 'proxy') returning.value = node === 'model'
  manual.value = false
  selected.value = node
}
</script>

<template>
  <section class="isolation" data-testid="isolation-flow">
    <div class="diagram">
      <AgentDiagram
        v-model:selected="selected"
        active
        @arrive="arrive"
        @update:selected="manual = true"
      />
      <div id="isolation-info" :aria-live="manual ? 'polite' : 'off'">
        <FlowRule class="barrier">
          <template v-if="selected === 'agent'"
            ><b>{{ copy.blocked }}</b
            >. <span>{{ t.pipeline.steps.box.does }}</span></template
          >
          <template v-else-if="selected === 'proxy'">{{
            returning && !manual ? copy.reply : copy.proxy
          }}</template>
          <template v-else>{{ copy.model }}</template>
        </FlowRule>
      </div>
    </div>
  </section>
</template>

<style scoped>
.isolation {
  grid-column: 1/-1;
  min-width: 0;
  container-type: inline-size;
  font-size: var(--text-sm);
  line-height: 1.45;
}
.diagram {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  text-align: center;
}
@container (max-width: 700px) {
  .barrier {
    min-height: calc(2lh + var(--space-6) + 1px);
  }
}
@container (max-width: 420px) {
  .barrier {
    min-height: calc(3lh + var(--space-6) + 1px);
  }
}
@container (max-width: 320px) {
  .barrier {
    min-height: calc(4lh + var(--space-6) + 1px);
  }
}
</style>
