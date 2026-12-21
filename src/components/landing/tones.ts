export const LANDING_TONES = [
  'hero',
  'input',
  'box',
  'shield',
  'keys',
  'output',
  'repos',
  'results',
] as const

export type LandingTone = (typeof LANDING_TONES)[number]
