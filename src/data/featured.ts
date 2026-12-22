import type { RunEntry } from './types'

export const CASE_STUDY_RUN = '50839273707-1'
export const FEATURED_TICKET = 'NAU-4'

// Published diff for CASE_STUDY_RUN at e820c47.
export const CASE_STUDY_DIFF = {
  branch: 'ai/jira-NAU-4-10045',
  files: [
    { path: 'src/i18n/en.json', added: 1, removed: 1 },
    { path: 'src/i18n/pt.json', added: 1, removed: 1 },
    { path: 'src/pages/__tests__/HomePage.spec.ts', added: 8, removed: 0 },
  ],
} as const

export function featuredRun(
  runs: readonly RunEntry[],
  key: string = FEATURED_TICKET,
): RunEntry | null {
  const matches = runs.filter(
    (run) => !run.demo && run.issue.source === 'jira' && run.issue.key === key,
  )
  const ranked = [...matches].sort(
    (a, b) =>
      Number(b.pr !== null) - Number(a.pr !== null) || b.createdAt.localeCompare(a.createdAt),
  )
  return ranked[0] ?? null
}
