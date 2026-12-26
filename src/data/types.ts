export type RunOutcome = 'pr' | 'pr_draft' | 'needs_info' | 'out_of_scope' | 'blocked' | 'failed'
export type RiskLevel = 'R0' | 'R1' | 'R2' | 'R3'
export type PrState = 'open' | 'merged' | 'closed'

export const SANDBOX = 'ai-delivery-sandbox'
export const TARGETS = [SANDBOX, 'nau-web', 'nau-lib-ui', 'nau-lib-core'] as const
export type Target = (typeof TARGETS)[number]
export const OWNER = 'pedromagalhaes'
export const github = (repo: Target) => `https://github.com/${OWNER}/${repo}`
export const CONTROLLER = 'nau-controller'
export const controllerUrl = 'https://github.com/' + OWNER + '/' + CONTROLLER
export const engineRunBases = [
  github(SANDBOX),
  'https://github.com/' + OWNER + '/nau-engine',
  controllerUrl,
].map((repo) => repo + '/actions/runs/')
export const sandboxFile = (path: string) => `${github(SANDBOX)}/blob/main/${path}`
export const LINKEDIN = 'https://www.linkedin.com/in/pedroalexandremagalhaes/'
export const jiraKey = (key: unknown) => typeof key === 'string' && /^NAU-[1-9]\d*$/.test(key)
export const positiveId = (id: unknown): id is number =>
  typeof id === 'number' && Number.isSafeInteger(id) && id > 0

export interface RunEntry {
  id: string
  // Invented for the site preview; never counted as a real run.
  demo?: true
  createdAt: string
  targetRepo: Target
  issue:
    | { source: 'github-issue'; number: number; title: string; url: string }
    | { source: 'jira'; key: string; title: string; url: null }
  pr: { number: number; url: string | null; state: PrState } | null
  outcome: RunOutcome
  reason: string
  risk: RiskLevel | null
  model: string
  turns: number | null
  costUsd: number | null
  durationMs: number | null
  checks: { name: string; passed: boolean }[]
  runUrl: string | null
}

export interface PackageEntry {
  name: string
  version: string
  npmUrl: string
  repoUrl: string
}

export interface SiteData {
  capturedAt: string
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
