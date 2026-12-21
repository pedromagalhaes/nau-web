import type { RunEntry } from './types'

export interface HeadlineStats {
  tickets: number | null
  averageCostUsd: number | null
  mergedShare: number | null
}

export function realRuns(runs: readonly RunEntry[]): RunEntry[] {
  return runs.filter((run) => !run.demo)
}

export function realModels(runs: readonly RunEntry[]): string[] {
  return [...new Set(realRuns(runs).map((run) => run.model))].sort()
}

export function headlineStats(runs: readonly RunEntry[]): HeadlineStats {
  const production = realRuns(runs)

  const tickets = new Set(
    production.map(({ issue }) =>
      issue.source === 'jira' ? 'jira:' + issue.key : 'github-issue:' + issue.number,
    ),
  ).size

  const costs = production.flatMap((run) => (run.costUsd === null ? [] : [run.costUsd]))
  const averageCostUsd = costs.length
    ? costs.reduce((sum, cost) => sum + cost, 0) / costs.length
    : null

  // Re-runs update the same PR, so count PRs, not runs.
  const prs = new Map(
    production.flatMap((run) =>
      run.pr ? [[run.targetRepo + '#' + run.pr.number, run.pr.state]] : [],
    ),
  )
  const merged = [...prs.values()].filter((state) => state === 'merged').length
  const mergedShare = prs.size ? merged / prs.size : null

  return {
    tickets: production.length ? tickets : null,
    averageCostUsd,
    mergedShare,
  }
}
