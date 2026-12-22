export const LANDING_TONES = [
  'hero',
  'pipeline',
  'proofs',
  'security',
  'team',
  'roadmap',
  'closing',
] as const

export type LandingTone = (typeof LANDING_TONES)[number]
