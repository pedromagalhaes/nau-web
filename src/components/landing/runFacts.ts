import type { RunEntry } from '@/data/types'

export function passedChecks(run: RunEntry | null): { passed: number; total: number } | null {
  if (!run || run.checks.length === 0) return null
  return { passed: run.checks.filter((check) => check.passed).length, total: run.checks.length }
}

export const ticketKey = (run: RunEntry | null) =>
  run?.issue.source === 'jira' ? run.issue.key : '-'
