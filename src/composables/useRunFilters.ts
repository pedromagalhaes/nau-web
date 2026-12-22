import { computed, ref, type ComputedRef, type Ref } from 'vue'
import type { RiskLevel, RunEntry, RunOutcome } from '@/data/types'

export const scopes = ['all', 'real', 'examples'] as const
type Scope = (typeof scopes)[number]
export type RunSortKey = 'date' | 'cost' | 'duration'
export type SortDirection = 'asc' | 'desc'

function sortValue(run: RunEntry, key: RunSortKey): number | null {
  if (key === 'cost') return run.costUsd
  if (key === 'duration') return run.durationMs
  return Date.parse(run.createdAt)
}

// Nulls go last whatever the direction, so a missing value never tops the list.
function compareRuns(a: RunEntry, b: RunEntry, key: RunSortKey, direction: SortDirection) {
  const left = sortValue(a, key)
  const right = sortValue(b, key)
  if (left === null && right === null) return 0
  if (left === null) return 1
  if (right === null) return -1
  return direction === 'asc' ? left - right : right - left
}

export function useRunFilters(runs: Ref<RunEntry[]>): {
  scope: Ref<Scope>
  search: Ref<string>
  outcome: Ref<RunOutcome | 'all'>
  risk: Ref<RiskLevel | 'none' | 'all'>
  model: Ref<string | 'all'>
  sort: Ref<RunSortKey>
  direction: Ref<SortDirection>
  visible: ComputedRef<RunEntry[]>
  models: ComputedRef<string[]>
  reset: () => void
} {
  const scope = ref<Scope>('all')
  const search = ref('')
  const outcome = ref<RunOutcome | 'all'>('all')
  const risk = ref<RiskLevel | 'none' | 'all'>('all')
  const model = ref<string | 'all'>('all')
  const sort = ref<RunSortKey>('date')
  const direction = ref<SortDirection>('desc')

  const models = computed(() => [...new Set(runs.value.map((run) => run.model))].sort())

  const visible = computed(() => {
    const query = search.value.trim().toLowerCase()
    const filtered = runs.value.filter((run) => {
      if (scope.value !== 'all' && Boolean(run.demo) !== (scope.value === 'examples')) return false
      if (query) {
        const id = run.issue.source === 'jira' ? run.issue.key : '#' + run.issue.number
        if (
          ![id, run.issue.title, run.targetRepo].some((value) =>
            value.toLowerCase().includes(query),
          )
        )
          return false
      }
      if (outcome.value !== 'all' && run.outcome !== outcome.value) return false
      if (risk.value === 'none' && run.risk !== null) return false
      if (risk.value !== 'all' && risk.value !== 'none' && run.risk !== risk.value) return false
      if (model.value !== 'all' && run.model !== model.value) return false
      return true
    })
    return filtered.sort((a, b) => compareRuns(a, b, sort.value, direction.value))
  })

  function reset() {
    scope.value = 'all'
    search.value = ''
    outcome.value = 'all'
    risk.value = 'all'
    model.value = 'all'
  }

  return { scope, search, outcome, risk, model, sort, direction, visible, models, reset }
}
