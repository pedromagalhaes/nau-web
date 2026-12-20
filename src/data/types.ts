export type RunOutcome = 'pr' | 'pr_draft' | 'needs_info' | 'out_of_scope' | 'blocked' | 'failed'
export type RiskLevel = 'R0' | 'R1' | 'R2' | 'R3'
export type PrState = 'open' | 'merged' | 'closed'

export interface RunEntry {
  id: string
  createdAt: string
  issue: { number: number; title: string; url: string }
  pr: { number: number; url: string; state: PrState } | null
  outcome: RunOutcome
  reason: string
  risk: RiskLevel | null
  model: string
  turns: number | null
  costUsd: number | null
  durationMs: number | null
  checks: { name: string; passed: boolean }[]
  runUrl: string
}

export interface PackageEntry {
  name: string
  version: string
  npmUrl: string
  repoUrl: string
}

export interface SiteData {
  capturedAt: string
  productionModel: string
  runs: RunEntry[]
  packages: PackageEntry[]
}

export const RUN_OUTCOMES: readonly RunOutcome[] = [
  'pr',
  'pr_draft',
  'needs_info',
  'out_of_scope',
  'blocked',
  'failed',
]
export const RISK_LEVELS: readonly RiskLevel[] = ['R0', 'R1', 'R2', 'R3']
