import type { RiskLevel, RunOutcome } from './types'

export type StatusTone = 'success' | 'accent' | 'attention' | 'severe' | 'danger' | 'neutral'

const RISK_TONES: Record<RiskLevel, StatusTone> = {
  R0: 'success',
  R1: 'accent',
  R2: 'attention',
  R3: 'danger',
}

const OUTCOME_TONES: Record<RunOutcome, StatusTone> = {
  pr: 'success',
  pr_draft: 'neutral',
  needs_info: 'attention',
  out_of_scope: 'neutral',
  blocked: 'danger',
  failed: 'severe',
}

export const riskTone = (level: RiskLevel): StatusTone => RISK_TONES[level]

export const outcomeTone = (outcome: RunOutcome): StatusTone => OUTCOME_TONES[outcome]

export const mergedShareTone = (share: number | null): StatusTone | undefined =>
  share === null ? undefined : share >= 0.5 ? 'success' : 'attention'
