<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from './icons/BaseIcon.vue'
import { useLocale } from '@/composables/useLocale'
import type { RunSortKey, SortDirection } from '@/composables/useRunFilters'
import { formatDate, formatDuration, formatUsd } from '@/data/format'
import { outcomeTone, riskTone } from '@/data/status'
import type { RunEntry } from '@/data/types'
import ExampleTag from './ExampleTag.vue'
import StatusLabel from './StatusLabel.vue'

const props = defineProps<{
  runs: RunEntry[]
  sort: RunSortKey
  direction: SortDirection
}>()
const emit = defineEmits<{ sort: [key: RunSortKey] }>()
const { locale, t } = useLocale()

const columns = ['date', 'issue', 'outcome', 'risk', 'model', 'cost', 'duration'] as const
type Column = (typeof columns)[number]

function isSortKey(key: Column): key is RunSortKey {
  return key === 'date' || key === 'cost' || key === 'duration'
}

function ariaSort(key: RunSortKey) {
  if (props.sort !== key) return 'none'
  return props.direction === 'asc' ? 'ascending' : 'descending'
}

const rows = computed(() =>
  props.runs.map((run) => ({
    run,
    date: formatDate(run.createdAt, locale.value),
    outcome: t.value.runs.outcomes[run.outcome],
    cost: formatUsd(run.costUsd, locale.value),
    duration: formatDuration(run.durationMs, locale.value),
  })),
)
</script>

<template>
  <div class="runs-table">
    <table class="runs-table__table">
      <caption class="runs-table__caption">
        {{
          t.runs.caption
        }}
      </caption>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column"
            scope="col"
            :aria-sort="isSortKey(column) ? ariaSort(column) : undefined"
          >
            <button
              v-if="isSortKey(column)"
              type="button"
              class="runs-table__sort"
              @click="emit('sort', column)"
            >
              {{ t.runs.columns[column] }}
              <span aria-hidden="true" class="runs-table__arrow">
                {{ sort === column ? (direction === 'asc' ? '↑' : '↓') : '' }}
              </span>
            </button>
            <template v-else>{{ t.runs.columns[column] }}</template>
          </th>
        </tr>
      </thead>
      <tbody>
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
              <span class="runs-table__source"
                >{{ t.run.sources[row.run.issue.source]
                }}<template v-if="row.run.issue.source === 'github-issue'">
                  #{{ row.run.issue.number }}</template
                >
                · {{ row.run.targetRepo }}</span
              >
            </div>
          </td>
          <td :data-label="t.runs.columns.outcome">
            <StatusLabel :tone="outcomeTone(row.run.outcome)" :text="row.outcome" />
          </td>
          <td :data-label="t.runs.columns.risk">
            <StatusLabel v-if="row.run.risk" :tone="riskTone(row.run.risk)" :text="row.run.risk" />
            <template v-else>-</template>
          </td>
          <td :data-label="t.runs.columns.model">{{ row.run.model }}</td>
          <td :data-label="t.runs.columns.cost" data-testid="cost">{{ row.cost }}</td>
          <td :data-label="t.runs.columns.duration" data-testid="duration">{{ row.duration }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.runs-table {
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.runs-table__table {
  width: 100%;
  min-width: 720px;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

.runs-table__caption {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

th,
td {
  padding: var(--space-3) var(--space-4);
  text-align: left;
  vertical-align: middle;
  border-top: 1px solid var(--color-border);
  color: var(--color-text);
}

tbody tr:hover,
tbody tr:focus-within {
  background: var(--color-accent-wash);
}
tbody a {
  font-weight: 600;
  text-decoration: none;
}
tbody a svg {
  width: 1em;
  height: 1em;
  vertical-align: middle;
}
tbody a:hover {
  text-decoration: underline;
}
td {
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}
th[aria-sort]:not([aria-sort='none']),
.runs-table__sort:hover {
  color: var(--color-accent);
}
th {
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-weight: 600;
}

.runs-table__tag {
  margin-left: var(--space-2);
}

.runs-table__source {
  display: block;
  margin-top: var(--space-1);
  color: var(--color-text-muted);
}

.runs-table__sort,
td:nth-last-child(-n + 2) {
  white-space: nowrap;
}
.runs-table__sort {
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.runs-table__sort:focus-visible {
  outline: 2px solid var(--color-accent-strong);
  outline-offset: 2px;
}

.runs-table__arrow {
  display: inline-block;
  min-width: 1ch;
}

/* Narrow screens: each row becomes a card, labelled from data-label. */
@media (max-width: 960px) {
  .runs-table {
    border: none;
  }

  .runs-table__table {
    min-width: 0;
  }

  .runs-table__table,
  tbody,
  tr,
  td {
    display: block;
  }

  th:not([aria-sort]) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  thead tr {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  th {
    border-radius: var(--radius-sm);
    border: none;
    padding: var(--space-1) var(--space-2);
  }

  tbody tr {
    margin-top: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
  }

  td {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    justify-items: start;
    gap: var(--space-3);
    border-top: none;
    padding: var(--space-2) var(--space-4);
  }

  td .status-label {
    white-space: normal;
  }
  td::before {
    content: attr(data-label);
    color: var(--color-text-muted);
  }
}
</style>
