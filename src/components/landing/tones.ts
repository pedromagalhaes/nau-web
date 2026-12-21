export const LANDING_TONES = ['hero', 'proofs', 'example', 'team', 'closing'] as const

export type LandingTone = (typeof LANDING_TONES)[number]
