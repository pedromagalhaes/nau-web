import type { ThemeSwitcherLabels } from '@pedromagalhaes/nau-lib-ui'
import type { LandingTone } from '@/components/landing/tones'
import type { EvidenceKey } from '@/config/evidence'
import type { RiskLevel, RunOutcome } from '@/data/types'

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
  reposNotYet: string
  packagesLink: string
  risk: {
    title: string
    intro: string
    levels: Record<RiskLevel, { what: string; outcome: string }>
  }
  evidence: { title: string; intro: string; items: Record<EvidenceKey, string> }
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
  codeLink: string
  spendingTitle: string
  spending: { cli: string; proxy: string; timeout: string; monthly: string }
  reviewTitle: string
  review: string
  startTitle: string
  ownerOnly: string
  limitsTitle: string
  limits: string[]
}

export interface TeamCopy extends PageTitle {
  intro: string
  needs: { title: string; items: string[] }
  member: { title: string; text: string }
  human: { title: string; items: string[] }
  cost: { title: string; average: string; cap: string; runner: string }
  notYet: { title: string; text: string; link: string }
  contact: string
}

export interface ProofCopy {
  title: string
  text: string
  link: string
}

export type ExampleStep = 'ticket' | 'approval' | 'sealed' | 'risk' | 'checks' | 'pr'

export interface LandingCopy {
  common: { seeRealPr: string }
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
  proofs: {
    title: string
    sealed: ProofCopy
    verified: ProofCopy
    real: ProofCopy & { evidence: string }
  }
  example: {
    title: string
    steps: Record<ExampleStep, string>
    approved: string
    link: string
  }
  team: { title: string; text: string; link: string }
  closing: { title: string; code: string; linkedin: string; honesty: string }
}

export interface SiteCopy {
  meta: { siteName: string }
  nav: {
    label: string
    home: string
    pipeline: string
    runs: string
    team: string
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
  team: TeamCopy
  notFound: { title: string; text: string; back: string }
  landing: LandingCopy
}
