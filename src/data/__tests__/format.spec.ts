import { describe, expect, it } from 'vitest'
import { formatDate, formatDuration, formatShare, formatUsd } from '../format'

describe('formatUsd', () => {
  it('formats in English and Portuguese', () => {
    expect(formatUsd(0.18, 'en')).toBe('$0.18')
    expect(formatUsd(0.18, 'pt')).toContain('0,18')
  })

  it('keeps small values from showing as $0.00', () => {
    expect(formatUsd(0.007, 'en')).not.toBe('$0.00')
    expect(formatUsd(0.007, 'en')).toContain('0.007')
  })

  it('returns a dash for null', () => {
    expect(formatUsd(null, 'en')).toBe('-')
  })
})

describe('formatDuration', () => {
  it('shows minutes and seconds at or above 60 s', () => {
    const text = formatDuration(78000, 'en')
    expect(text).toContain('1')
    expect(text).toContain('18')
  })

  it('drops zero seconds on whole minutes', () => {
    expect(formatDuration(15 * 60_000, 'en')).toBe('15 mins')
    expect(formatDuration(15 * 60_000, 'pt')).toBe('15 min')
  })

  it('shows seconds only under 60 s', () => {
    const text = formatDuration(46000, 'en')
    expect(text).toContain('46')
    expect(text).not.toContain('min')
  })

  it('returns a dash for null', () => {
    expect(formatDuration(null, 'pt')).toBe('-')
  })
})

describe('formatDate', () => {
  it('shows the date and UTC time', () => {
    const text = formatDate('2026-11-28T10:15:00Z', 'en')
    expect(text).toContain('2026')
    expect(text).toContain('10:15')
  })
})

describe('formatShare', () => {
  it('formats a percentage', () => {
    expect(formatShare(0.5, 'pt')).toContain('50')
  })

  it('returns a dash for null', () => {
    expect(formatShare(null, 'en')).toBe('-')
  })
})
