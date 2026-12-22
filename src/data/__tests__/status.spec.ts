import { describe, expect, it } from 'vitest'
import { mergedShareTone, outcomeTone, riskTone } from '../status'

describe('status tones', () => {
  it('colours the risk scale from safe to forbidden', () => {
    expect(['R0', 'R1', 'R2', 'R3'].map((level) => riskTone(level as never))).toEqual([
      'success',
      'accent',
      'attention',
      'danger',
    ])
  })

  it('colours each run outcome by what it means for the ticket', () => {
    expect(outcomeTone('pr')).toBe('success')
    expect(outcomeTone('pr_draft')).toBe('neutral')
    expect(outcomeTone('needs_info')).toBe('attention')
    expect(outcomeTone('out_of_scope')).toBe('neutral')
    expect(outcomeTone('blocked')).toBe('danger')
    expect(outcomeTone('failed')).toBe('severe')
  })

  it('colours the merged share only when there is one', () => {
    expect(mergedShareTone(1)).toBe('success')
    expect(mergedShareTone(0.5)).toBe('success')
    expect(mergedShareTone(0.49)).toBe('attention')
    expect(mergedShareTone(null)).toBeUndefined()
  })
})
