<script setup lang="ts">
import { BaseIcon, StatusLabel, DataTable } from '@pedromagalhaes/nau-lib-ui'
import { computed } from 'vue'
import { useLocale } from '@/composables/useLocale'
import type { RunSortKey, SortDirection } from '@/composables/useRunFilters'
import { formatDate, formatDuration, formatUsd } from '@/data/format'
import { outcomeTone, riskTone } from '@/data/status'
import type { RunEntry } from '@/data/types'
import ExampleTag from './ExampleTag.vue'

const props = defineProps<{
  runs: RunEntry[]
  sort: RunSortKey
  direction: SortDirection
}>()
const emit = defineEmits<{ sort: [key: RunSortKey] }>()
const { locale, t } = useLocale()

const columns = [
  'date',
  'issue',
  'targetRepo',
  'outcome',
  'risk',
  'model',
  'cost',
  'duration',
] as const
type Column = (typeof columns)[number]

const sortable = ['date', 'cost', 'duration'] as const satisfies readonly RunSortKey[]
const labels = computed(() => ({
  ...t.value.runs.columns,
  targetRepo: t.value.run.target,
}))
function onSort(key: Column) {
  if (key === 'date' || key === 'cost' || key === 'duration') emit('sort', key)
}
const rows = computed(() =>
  props.runs.map((run) => ({
    run,
    source:
      t.value.run.sources[run.issue.source] +
      (run.issue.source === 'github-issue' ? ' #' + run.issue.number : ''),
    date: formatDate(run.createdAt, locale.value),
    outcome: t.value.runs.outcomes[run.outcome],
    cost: formatUsd(run.costUsd, locale.value),
    duration: formatDuration(run.durationMs, locale.value),
  })),
)
</script>

<template>
  <DataTable
    :caption="t.runs.caption"
    :labels="labels"
    :columns="columns"
    :sortable="sortable"
    :sort="sort"
    :direction="direction"
    @sort="onSort"
  >
    <tr v-for="row in rows" :key="row.run.id">
      <td :data-label="t.runs.columns.date">{{ row.date }}</td>
      <td :data-label="t.runs.columns.issue">
        <div>
          <a
            v-if="!row.run.demo && row.run.runUrl"
            :href="row.run.runUrl"
            target="_blank"
            rel="noopener noreferrer"
            :title="t.run.actions"
            :aria-label="row.run.issue.title + ' · ' + t.run.actions"
          >
            {{ row.run.issue.title }}
            <BaseIcon name="external"><path d="M5 19 19 5M6 5h13v13" /></BaseIcon>
          </a>
          <span v-else>{{ row.run.issue.title }}</span>
          <ExampleTag v-if="row.run.demo" class="runs-table__tag" />
          <span class="runs-table__source">{{ row.source }}</span>
        </div>
      </td>
      <td :data-label="t.run.target" class="runs-table__repo">{{ row.run.targetRepo }}</td>
      <td :data-label="t.runs.columns.outcome">
        <StatusLabel :tone="outcomeTone(row.run.outcome)" :text="row.outcome" />
      </td>
      <td :data-label="t.runs.columns.risk">
        <StatusLabel v-if="row.run.risk" :tone="riskTone(row.run.risk)" :text="row.run.risk" />
        <template v-else>-</template>
      </td>
      <td :data-label="t.runs.columns.model">{{ row.run.model }}</td>
      <td class="numeric" :data-label="t.runs.columns.cost" data-testid="cost">{{ row.cost }}</td>
      <td class="numeric" :data-label="t.runs.columns.duration" data-testid="duration">
        {{ row.duration }}
      </td>
    </tr>
  </DataTable>
</template>
<style scoped>
a {
  font-weight: 600;
  text-decoration: none;
}
a svg {
  width: 1em;
  height: 1em;
  vertical-align: middle;
}
a:hover {
  text-decoration: underline;
}
.runs-table__tag {
  margin-left: var(--space-2);
}

.runs-table__repo {
  white-space: nowrap;
}

.runs-table__source {
  display: block;
  margin-top: var(--space-1);
  color: var(--color-text-muted);
}
</style>
