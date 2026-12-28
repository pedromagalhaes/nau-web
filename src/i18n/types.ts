import type { CountdownLabels, ThemeSwitcherLabels } from '@pedromagalhaes/nau-lib-ui'
import type { LandingTone } from '@/components/landing/tones'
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
  search: string
  checksPassed: string
  overview: string
  history: string
  scope: string
  real: string
  examples: string
  count: string
  open: string
  caption: string
  costSummary: { title: string; total: string; average: string; coverage: string }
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
  explore: string
  agent: string
  origin: string
  summary: string
  modelInfo: string
  noTurns: string
  costInfo: string
  missingCost: string
  prInfo: Record<'open' | 'closed' | 'merged', string>
  checkInfo: Record<'lint' | 'format' | 'types' | 'test' | 'build' | 'dist' | 'e2e', string>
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

export type PipelineStepKey = 'jira' | 'box' | 'shield' | 'pr' | 'review'

type Topic = { title: string; text: string }
type StepCopy = { summary: string; owner: string; example: string; name: string; does: string }
export type PipelineStep = StepCopy & { key: PipelineStepKey }

export interface PipelineCopy extends PageTitle {
  isolation: {
    title: string
    proxy: string
    model: string
    reply: string
    blocked: string
    ubuntu: string
    docker: string
    api: string
    limits: string
    cpu: string
    memory: string
    modelName: string
    filter: string
  }
  approval: {
    move: string
    owner: string
    does: string
    todo: string
    ready: string
    actions: string
    automatic: string
    checks: string[]
    window: string
  }
  ticket: {
    title: string
    description: string
    target: string
    acceptance: string
    criteria: string[]
  }
  kicker: string
  intro: string
  multiple: string
  crossTitle: string
  crossIntro: string
  cross: Topic[]
  future: string
  diagramLabel: string
  steps: Record<PipelineStepKey, StepCopy>
  review: {
    code: string
    tests: string
    title: string
    choices: Record<'changes' | 'reject' | 'merge', Topic>
  }
  reposTitle: string
  reposIntro: string
  repos: { ui: string; core: string; web: string }
  reposNotYet: string
  risk: {
    title: string
    testing: string
    passed: string
    opened: string
    blocked: string
    labels: Record<string, string>
    levels: Record<RiskLevel, { what: string; outcome: string }>
  }
  publication: {
    branch: string
    base: string
    additions: string
    deletions: string
    checks: string
    title: string
  }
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
  copy: string
  copied: string
  failed: string
  validation: string
  sample: string
  valid: string
  invalid: string
  heading: string
  replay: string
  countdown: CountdownLabels
  hints: Record<
    'BaseButton' | 'CountdownTimer' | 'RevealOnScroll' | 'SectionHeading' | 'ThemeSwitcher',
    string
  >
}

export interface SecurityCopy extends PageTitle {
  guardrails: {
    title: string
    pause: string
    resume: string
    reference: string
    guide: string
    items: Topic[]
  }
  teaser: string
  intro: string
  assurance: string
  gap: string
  response: Topic[]
  boxTitle: string
  boxIntro: string
  boxDiagram: string
  nodes: Record<'agent' | 'proxy' | 'model', { title: string; text: string }>
  limitTitles: string[]
  controls: string
  budgetNote: string
  people: string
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
  teaser: string
  intro: string
  fit: Topic[]
  needs: { title: string; hint: string; progress: string; reset: string; items: string[] }
  member: { title: string; text: string }
  human: { title: string; items: string[] }
  cost: {
    title: string
    average: string
    cap: string
    runner: string
    monthly: string
    explain: string
    fixed: string
    hours: string
    rate: string
    total: string
    pending: string
    noData: string
    volume: string
    estimate: string
    budget: string
    note: string
  }
  notYet: { title: string; text: string }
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
    topics: Record<'repos' | 'response' | 'cost' | 'plan', string>
    howItWorks: string
    worksWith: string
    replay: string
    boxLabel: string
    agent: string
    barriers: { internet: string; secrets: string }
  }
  proofs: {
    title: string
    sealed: ProofCopy
    verified: ProofCopy
    real: ProofCopy & { evidence: string }
  }
  example: {
    steps: Record<'ticket' | 'pr', string>
    facts: Record<PipelineStepKey, string>
    link: string
  }
  team: { title: string; text: string; plans: (Topic & { phase: string })[] }
  closing: { title: string; code: string; linkedin: string; honesty: string }
}

export interface SiteCopy {
  meta: { siteName: string }
  nav: {
    label: string
    github: string
    home: string
    pipeline: string
    install: string
    roadmap: string
    runs: string
    security: string
  }
  language: { label: string; en: string; pt: string }
  theme: ThemeSwitcherLabels
  footer: {
    text: string
    repo: string
    explore: string
    resources: string
    site: string
    linkedin: string
    top: string
  }
  common: { notRecorded: string; example: string; capturedAt: string }
  install: {
    intro: string
    scope: string
    checkLabel: string
    steps: { title: string; text: string; summary: string; details: string[]; check: string }[]
    kit: string
    controller: string
    target: string
    guide: string
    limit: string
  }
  roadmap: {
    intro: string
    statusLabel: string
    priorityLabel: string
    all: string
    allPriorities: string
    empty: string
    states: Record<string, string>
    priorities: Record<string, string>
    phases: {
      label: string
      title: string
      text: string
      items: { status: string; priority: string; title: string; detail: string }[]
    }[]
  }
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
