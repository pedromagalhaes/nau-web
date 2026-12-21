import type { ThemeSwitcherLabels } from '@pedromagalhaes/nau-lib-ui'

export type Locale = 'en' | 'pt'

export interface PageTitle {
  title: string
}

export interface HomeCopy extends PageTitle {
  pitch: string
  intro: string
  seeRuns: string
  viewOnGitHub: string
  stats: { tickets: string; averageCost: string; merged: string }
  statsNote: string
  noProductionRuns: string
  latestRun: string
  outcomes: {
    pr: string
    pr_draft: string
    needs_info: string
    out_of_scope: string
    blocked: string
    failed: string
  }
}

export interface RunsCopy extends PageTitle {
  intro: string
  caption: string
  empty: string
  clearFilters: string
  filters: { outcome: string; risk: string; model: string; all: string; noRisk: string }
  columns: {
    date: string
    issue: string
    outcome: string
    risk: string
    model: string
    cost: string
    duration: string
  }
  outcomes: HomeCopy['outcomes']
}

export interface RunCopy extends PageTitle {
  backToRuns: string
  notFound: string
  issue: string
  target: string
  sources: { jira: string; 'github-issue': string }
  pullRequest: string
  noPr: string
  prState: { open: string; merged: string; closed: string }
  outcome: string
  reason: string
  risk: string
  checks: string
  noChecks: string
  passed: string
  failed: string
  model: string
  turns: string
  cost: string
  duration: string
  date: string
  actions: string
}

export type PipelineJobKey = 'intake' | 'agent' | 'gate' | 'checks' | 'publish'

export interface PipelineCopy extends PageTitle {
  intro: string
  diagramLabel: string
  labels: { does: string; may: string; never: string }
  jobs: Record<PipelineJobKey, { name: string; does: string; may: string; never: string }>
}

export interface PackagesCopy extends PageTitle {
  intro: string
  version: string
  install: string
  npm: string
  repo: string
  components: string
  descriptions: { core: string; ui: string }
}

export interface SecurityCopy extends PageTitle {
  intro: string
  risksTitle: string
  risks: Record<'R0' | 'R1' | 'R2' | 'R3', string>
  spendingTitle: string
  spending: { cli: string; proxy: string; timeout: string; monthly: string }
  reviewTitle: string
  review: string
  startTitle: string
  ownerOnly: string
  limitsTitle: string
  limits: string[]
}

export interface SiteCopy {
  meta: { siteName: string }
  nav: {
    label: string
    home: string
    pipeline: string
    runs: string
    packages: string
    security: string
  }
  language: { label: string; en: string; pt: string }
  theme: ThemeSwitcherLabels
  footer: { text: string; repo: string }
  common: { notRecorded: string; capturedAt: string }
  home: HomeCopy
  pipeline: PipelineCopy
  runs: RunsCopy
  run: RunCopy
  packages: PackagesCopy
  security: SecurityCopy
  notFound: { title: string; text: string; back: string }
}
