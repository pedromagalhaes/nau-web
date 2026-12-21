import type { RunEntry } from './types'

export const FEATURED_TICKET = 'NAU-4'

export function featuredRun(
  runs: readonly RunEntry[],
  key: string = FEATURED_TICKET,
): RunEntry | null {
  const matches = runs.filter((run) => run.issue.source === 'jira' && run.issue.key === key)
  const ranked = [...matches].sort(
    (a, b) =>
      Number(b.pr !== null) - Number(a.pr !== null) || b.createdAt.localeCompare(a.createdAt),
  )
  return ranked[0] ?? null
}
