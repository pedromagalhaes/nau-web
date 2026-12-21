import { describe, expect, it } from 'vitest'
import fixture from '../fixture.json'
import type { RunEntry, SiteData } from '../types'
import { headlineStats } from '../stats'

const data = fixture as SiteData
const MODEL = data.productionModel

const run = (overrides: Partial<RunEntry>): RunEntry => ({
  id: 'x',
  targetRepo: 'ai-delivery-sandbox',
  createdAt: '2026-11-28T10:15:00Z',
  issue: { source: 'github-issue', number: 1, title: 't', url: 'u' },
  pr: null,
  outcome: 'pr',
  reason: '',
  risk: 'R0',
  model: MODEL,
  turns: 1,
  costUsd: 0.1,
  durationMs: 1000,
  checks: [],
  runUrl: 'u',
  ...overrides,
})

describe('headlineStats', () => {
  it('returns null for all stats when there are no runs', () => {
    expect(headlineStats([], 'claude-sonnet-5-5')).toEqual({
      tickets: null,
      averageCostUsd: null,
      mergedShare: null,
    })
  })

  it('computes the fixture values by hand', () => {
    // Sonnet runs: 8 distinct issues; costs 0.12+0.21+0.04+0.09+0.03+0.16 = 0.65 over 6 runs;
    // 4 runs have a PR (4 with a PR, 1 merged) -> 0.25.
    const stats = headlineStats(data.runs, MODEL)
    expect(stats.tickets).toBe(8)
    expect(stats.averageCostUsd).toBeCloseTo(0.65 / 6, 10)
    expect(stats.mergedShare).toBe(0.25)
  })

  it('separates sources and repositories while deduplicating repeated runs', () => {
    const pr = { number: 7, state: 'merged' as const, url: 'u' }
    const git = run({ pr })
    const jira = run({
      targetRepo: 'nau-web',
      issue: { source: 'jira', key: 'NAU-1', title: 'NAU-1', url: null },
      pr: { ...pr, state: 'open' },
    })
    expect(headlineStats([git, jira, jira], MODEL)).toMatchObject({ tickets: 2, mergedShare: 0.5 })
  })

  it('ignores runs from other models', () => {
    const withoutHaiku = data.runs.filter((r) => r.model !== 'claude-haiku-5-5')
    expect(data.runs.length).toBeGreaterThan(withoutHaiku.length)
    expect(headlineStats(withoutHaiku, MODEL)).toEqual(headlineStats(data.runs, MODEL))
  })

  it('excludes a null cost from the average but still counts its issue', () => {
    const stats = headlineStats(
      [
        run({ issue: { source: 'github-issue', number: 5, title: 't', url: 'u' }, costUsd: 0.2 }),
        run({ issue: { source: 'github-issue', number: 6, title: 't', url: 'u' }, costUsd: null }),
      ],
      MODEL,
    )
    expect(stats.tickets).toBe(2)
    expect(stats.averageCostUsd).toBeCloseTo(0.2, 10)
  })

  it('returns null average when every cost is null', () => {
    expect(headlineStats([run({ costUsd: null })], MODEL).averageCostUsd).toBeNull()
  })

  it('counts each merged pull request once, however many runs updated it', () => {
    const merged = { number: 5, url: 'u', state: 'merged' as const }
    const open = { number: 6, url: 'u', state: 'open' as const }
    const stats = headlineStats(
      [run({ pr: merged }), run({ pr: merged }), run({ pr: open })],
      MODEL,
    )
    expect(stats.mergedShare).toBe(0.5)
  })
})
