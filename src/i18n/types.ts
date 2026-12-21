import type { ThemeSwitcherLabels } from '@pedromagalhaes/nau-lib-ui'
import type { LandingTone } from '@/components/landing/tones'
import type { PrState, RiskLevel, RunOutcome } from '@/data/types'

export type Locale = 'en' | 'pt'

export interface PageTitle {
  title: string
}

export interface HomeCopy extends PageTitle {
  pitch: string
}

export interface RunsCopy extends PageTitle {
  intro: string
  stats: { tickets: string; averageCost: string; merged: string }
  statsNote: string
  noRealRuns: string
  models: string
  latestRun: string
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
  outcomes: Record<RunOutcome, string>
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

export type PipelineStepKey = 'jira' | 'approval' | 'box' | 'shield' | 'pr' | 'review'
export type PipelineJobKey = 'access' | 'agent' | 'gate' | 'checks' | 'publish'

export interface PipelineCopy extends PageTitle {
  kicker: string
  intro: string
  diagramLabel: string
  labels: { does: string; may: string; never: string }
  steps: Record<PipelineStepKey, { name: string; does: string; may: string; never: string }>
  reposTitle: string
  reposIntro: string
  repos: { ui: string; core: string; web: string }
  jobsTitle: string
  jobsColumns: { job: string; runsCode: string; credentials: string; does: string }
  jobs: Record<
    PipelineJobKey,
    { name: string; runsCode: string; credentials: string; does: string }
  >
}

export interface PackagesCopy extends PageTitle {
  intro: string
  version: string
  install: string
  npm: string
  repo: string
  components: string
  descriptions: { core: string; ui: string }
  preview: string
  previewButton: string
}

export interface SecurityCopy extends PageTitle {
  intro: string
  risksTitle: string
  risks: Record<'R0' | 'R1' | 'R2' | 'R3', string>
  outcomes: { pr: string; draft: string; blocked: string }
  boxTitle: string
  boxIntro: string
  boxLimits: { budget: string; cap: string; time: string; internet: string }
  spendingTitle: string
  spending: { cli: string; proxy: string; timeout: string; monthly: string }
  reviewTitle: string
  review: string
  startTitle: string
  ownerOnly: string
  limitsTitle: string
  limits: string[]
}

export interface TeamTicketCopy {
  department: string
  request: string
  type: string
}

export interface LayerCopy {
  name: string
  text: string
}

export type KeyJob = 'access' | 'agent' | 'gate' | 'checks' | 'publish'

export interface LandingCopy {
  common: {
    example: string
    planned: string
    real: string
    seeRealPr: string
  }
  sections: Record<LandingTone, string>
  hero: {
    kicker: string
    title: string
    lead: string
    howItWorks: string
    boxLabel: string
    agent: string
    barriers: { internet: string; secrets: string; budget: string; time: string }
  }
  story: {
    department: string
    title: string
    type: string
    criteria: string
    prTitle: string
    branch: string
    files: { en: string; pt: string; test: string }
    headlineBefore: string
  }
  input: {
    kicker: string
    title: string
    fields: string
    notSure: string
    tickets: {
      marketing: { department: string; request: string }
      support: TeamTicketCopy
      design: TeamTicketCopy
      product: TeamTicketCopy
    }
  }
  box: {
    kicker: string
    title: string
    layers: { container: LayerCopy; network: LayerCopy; proxy: LayerCopy; patch: LayerCopy }
    meter: string
    of: string
    shareBelow: string
    share: string
  }
  shield: {
    kicker: string
    title: string
    lead: string
    levels: Record<RiskLevel, string>
    outcomes: { pr: string; draft: string; blocked: string }
    checksTitle: string
  }
  keys: {
    kicker: string
    title: string
    lead: string
    columns: { job: string; code: string; key: string }
    yes: string
    no: string
    jobs: Record<KeyJob, { name: string; credential: string }>
  }
  output: {
    kicker: string
    title: string
    openedBy: string
    checks: string
    states: Record<PrState, string>
    changed: string
    note: string
  }
  repos: {
    kicker: string
    title: string
    notYet: string
    nodes: { ui: string; core: string; web: string }
    hops: { pr: string; release: string; site: string }
  }
  results: {
    kicker: string
    title: string
    labels: { cost: string; duration: string; checks: string; turns: string }
    allRuns: string
    code: string
    honesty: string
  }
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
  common: { notRecorded: string; example: string; capturedAt: string }
  home: HomeCopy
  pipeline: PipelineCopy
  runs: RunsCopy
  run: RunCopy
  packages: PackagesCopy
  security: SecurityCopy
  notFound: { title: string; text: string; back: string }
  landing: LandingCopy
}
