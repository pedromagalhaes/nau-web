<script setup lang="ts">
import { computed, toRef } from 'vue'
import PageTitle from '@/components/PageTitle.vue'
import CapturedAt from '@/components/CapturedAt.vue'
import RunFilters from '@/components/RunFilters.vue'
import RunsTable from '@/components/RunsTable.vue'
import { useLocale } from '@/composables/useLocale'
import { useRunFilters, type RunSortKey } from '@/composables/useRunFilters'
import { useSiteData } from '@/composables/useSiteData'

const data = useSiteData()
const { t } = useLocale()

const { outcome, risk, model, sort, direction, visible, models, reset } = useRunFilters(
  toRef(data, 'runs'),
)

const active = computed(
  () => outcome.value !== 'all' || risk.value !== 'all' || model.value !== 'all',
)

function onSort(key: RunSortKey) {
  if (sort.value === key) {
    direction.value = direction.value === 'asc' ? 'desc' : 'asc'
    return
  }
  sort.value = key
  direction.value = 'desc'
}
</script>

<template>
  <section class="page">
    <PageTitle :title="t.runs.title" />
    <p class="runs__intro">{{ t.runs.intro }}</p>

    <RunFilters
      v-model:outcome="outcome"
      v-model:risk="risk"
      v-model:model="model"
      :models="models"
      :active="active"
      @reset="reset"
    />

    <p v-if="visible.length === 0" class="runs__empty">{{ t.runs.empty }}</p>
    <RunsTable v-else :runs="visible" :sort="sort" :direction="direction" @sort="onSort" />

    <CapturedAt :iso="data.capturedAt" />
  </section>
</template>

<style scoped>
.runs__intro {
  max-width: 60ch;
  margin: var(--space-3) 0 var(--space-6);
  color: var(--color-text-muted);
}

.runs__empty {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
