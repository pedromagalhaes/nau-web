import { describe, expect, it } from 'vitest'
import fixture from '../fixture.json'
import type { RunEntry, SiteData } from '../types'
import { headlineStats, realModels, realRuns } from '../stats'

const data = fixture as SiteData
const MODEL = 'claude-haiku-5-5'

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

describe('real runs', () => {
  it('ignores demo runs and counts every real model', () => {
    const stats = headlineStats(data.runs)
    expect(stats.tickets).toBe(1)
    expect(stats.averageCostUsd).toBeCloseTo(0.00963026, 10)
    expect(realModels(data.runs)).toEqual(['claude-haiku-5-5'])
  })

  it('keeps only runs without the demo flag', () => {
    expect(realRuns([run({ id: 'a' }), run({ id: 'b', demo: true })]).map((r) => r.id)).toEqual([
      'a',
    ])
  })

  it('lists each real model once, sorted', () => {
    const runs = [
      run({ model: 'm-b' }),
      run({ model: 'm-a' }),
      run({ model: 'm-b' }),
      run({ model: 'm-c', demo: true }),
    ]
    expect(realModels(runs)).toEqual(['m-a', 'm-b'])
  })
})

describe('headlineStats', () => {
  it('returns null for all stats when there are no runs', () => {
    expect(headlineStats([])).toEqual({
      tickets: null,
      averageCostUsd: null,
      mergedShare: null,
    })
  })

  it('separates sources and repositories while deduplicating repeated runs', () => {
    const pr = { number: 7, state: 'merged' as const, url: 'u' }
    const git = run({ pr })
    const jira = run({
      targetRepo: 'nau-web',
      issue: { source: 'jira', key: 'NAU-1', title: 'NAU-1', url: null },
      pr: { ...pr, state: 'open' },
    })
    expect(headlineStats([git, jira, jira])).toMatchObject({ tickets: 2, mergedShare: 0.5 })
  })

  it('counts real runs from every model', () => {
    const other = run({
      model: 'claude-sonnet-5-5',
      issue: { source: 'github-issue', number: 2, title: 't', url: 'u' },
    })
    expect(headlineStats([run({}), other]).tickets).toBe(2)
  })

  it('excludes a null cost from the average but still counts its issue', () => {
    const stats = headlineStats([
      run({ issue: { source: 'github-issue', number: 5, title: 't', url: 'u' }, costUsd: 0.2 }),
      run({ issue: { source: 'github-issue', number: 6, title: 't', url: 'u' }, costUsd: null }),
    ])
    expect(stats.tickets).toBe(2)
    expect(stats.averageCostUsd).toBeCloseTo(0.2, 10)
  })

  it('returns null average when every cost is null', () => {
    expect(headlineStats([run({ costUsd: null })]).averageCostUsd).toBeNull()
  })

  it('counts each merged pull request once, however many runs updated it', () => {
    const merged = { number: 5, url: 'u', state: 'merged' as const }
    const open = { number: 6, url: 'u', state: 'open' as const }
    const stats = headlineStats([run({ pr: merged }), run({ pr: merged }), run({ pr: open })])
    expect(stats.mergedShare).toBe(0.5)
  })
})
