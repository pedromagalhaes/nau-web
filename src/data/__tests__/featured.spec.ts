import { describe, expect, it } from 'vitest'
import fixture from '../fixture.json'
import type { RunEntry, SiteData } from '../types'
import { FEATURED_TICKET, featuredRun } from '../featured'

const data = fixture as SiteData

const jira = (key: string, overrides: Partial<RunEntry>): RunEntry => ({
  id: 'x',
  targetRepo: 'nau-web',
  createdAt: '2026-12-01T10:00:00Z',
  issue: { source: 'jira', key, title: key, url: null },
  pr: null,
  outcome: 'pr',
  reason: '',
  risk: 'R1',
  model: 'claude-haiku-5-5',
  turns: 1,
  costUsd: 0.01,
  durationMs: 1000,
  checks: [],
  runUrl: 'u',
  ...overrides,
})
const pr = {
  number: 1,
  url: 'https://github.com/pedromagalhaes/nau-web/pull/1',
  state: 'open' as const,
}

describe('featuredRun', () => {
  it('features NAU-4 by default', () => {
    expect(FEATURED_TICKET).toBe('NAU-4')
  })

  it('returns the NAU-4 run from the fixture', () => {
    const run = featuredRun(data.runs)
    expect(run?.id).toBe('50839273707-1')
    expect(run?.risk).toBe('R1')
    expect(run?.pr?.number).toBe(4)
  })

  it('returns null when the ticket is absent', () => {
    expect(featuredRun(data.runs, 'NAU-999')).toBeNull()
    expect(featuredRun([])).toBeNull()
  })

  it('prefers a run with a PR, then the newest', () => {
    const newerNoPr = jira('NAU-7', { id: 'a', createdAt: '2026-12-05T10:00:00Z' })
    const olderPr = jira('NAU-7', { id: 'b', createdAt: '2026-12-01T10:00:00Z', pr })
    const newerPr = jira('NAU-7', { id: 'c', createdAt: '2026-12-03T10:00:00Z', pr })
    expect(featuredRun([newerNoPr, olderPr], 'NAU-7')?.id).toBe('b')
    expect(featuredRun([olderPr, newerPr, newerNoPr], 'NAU-7')?.id).toBe('c')
  })

  it('never presents a demo as the real case study', () => {
    expect(featuredRun([jira(FEATURED_TICKET, { demo: true })])).toBeNull()
  })

  it('ignores GitHub issue runs', () => {
    const issueRun = jira('NAU-7', {
      issue: { source: 'github-issue', number: 7, title: 'NAU-7', url: 'u' },
    })
    expect(featuredRun([issueRun], 'NAU-7')).toBeNull()
  })
})
