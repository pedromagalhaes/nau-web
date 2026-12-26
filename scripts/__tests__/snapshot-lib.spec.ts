import { describe, expect, it, vi } from 'vitest'
import {
  resolveRun,
  combineHistory,
  issueNumberOf,
  parseRunRecord,
  prNumberOf,
  prStateOf,
  toRunEntry,
} from '../snapshot-lib'

const record = {
  ticket: '#12',
  model: 'claude-sonnet-5-5',
  runUrl: 'https://github.com/pedromagalhaes/ai-delivery-sandbox/actions/runs/99',
  runtime: 'claude-code',
  turns: 9,
  costUsd: 0.18,
  durationMs: 78000,
  decision: 'implement',
  outcome: 'pr',
  reason: 'ready for review',
  risk: 'R1',
  checks: [{ name: 'lint', passed: true }],
  createdAt: '2026-12-20T13:00:00Z',
  issueUrl: 'https://github.com/pedromagalhaes/ai-delivery-sandbox/issues/12',
  prUrl: 'https://github.com/pedromagalhaes/ai-delivery-sandbox/pull/13',
}

describe('snapshot helpers', () => {
  it('reads issue and PR numbers', () => {
    expect(issueNumberOf('#12')).toBe(12)
    expect(issueNumberOf('12')).toBe(12)
    expect(prNumberOf(record.prUrl)).toBe(13)
  })

  it('maps a run record to a run entry', () => {
    const pr = { number: 13, url: record.prUrl, state: 'merged' as const }
    const entry = toRunEntry(record, 'runs/99-1.json', { title: 'Fix the menu' }, pr)
    expect(entry).toMatchObject({
      id: '99-1',
      createdAt: '2026-12-20T13:00:00Z',
      issue: { number: 12, title: 'Fix the menu', url: record.issueUrl },
      pr,
      outcome: 'pr',
      risk: 'R1',
      model: 'claude-sonnet-5-5',
      costUsd: 0.18,
    })
  })

  it('records missing numbers as null', () => {
    const entry = toRunEntry(
      { ...record, turns: undefined, costUsd: null, durationMs: undefined, risk: null },
      'runs/99-1.json',
      { title: 'x' },
      null,
    )
    expect(entry).toMatchObject({
      turns: null,
      costUsd: null,
      durationMs: null,
      risk: null,
      pr: null,
    })
  })

  it('names the file when a record has no outcome', () => {
    const { outcome: _outcome, ...broken } = record
    expect(() => toRunEntry(broken, 'runs/7-1.json', { title: 'x' }, null)).toThrow('runs/7-1.json')
  })

  it('works out the PR state', () => {
    expect(prStateOf({ state: 'closed', merged_at: '2026-12-20T14:00:00Z' })).toBe('merged')
    expect(prStateOf({ state: 'closed', merged_at: null })).toBe('closed')
    expect(prStateOf({ state: 'open', merged_at: null })).toBe('open')
  })

  it('names the file when a run file is not JSON or not an object', () => {
    expect(() => parseRunRecord('{oops', 'runs/7.json')).toThrow('runs/7.json')
    expect(() => parseRunRecord('null', 'runs/7.json')).toThrow('runs/7.json')
  })

  it('names the file when the outcome, risk or ticket is invalid', () => {
    const text = (extra: object) => JSON.stringify({ ...record, ...extra })
    expect(() => parseRunRecord(text({ outcome: 'weird' }), 'runs/8.json')).toThrow('runs/8.json')
    expect(() => parseRunRecord(text({ risk: 'R9' }), 'runs/8.json')).toThrow('runs/8.json')
    expect(() => parseRunRecord(text({ ticket: undefined }), 'runs/8.json')).toThrow('runs/8.json')
  })

  it('accepts a valid run file', () => {
    expect(parseRunRecord(JSON.stringify(record), 'runs/9.json').ticket).toBe('#12')
  })
})

describe('multi-repository run log', () => {
  const jira = {
    ...record,
    source: 'jira',
    ticket: 'NAU-4',
    targetRepo: 'nau-web',
    prNumber: 13,
    prUrl: undefined,
    issueUrl: undefined,
  }
  it('preserves both histories and binds each record to its own repository', async () => {
    const get = vi.fn<(url: string) => Promise<unknown>>()
    const old = { ...jira, prNumber: null, outcome: 'blocked', createdAt: '2026-01-01T00:00:00Z' }
    const current = {
      ...old,
      runUrl: 'https://github.com/pedromagalhaes/nau-controller/actions/runs/100',
      createdAt: '2026-02-01T00:00:00Z',
    }
    const first = await resolveRun(JSON.stringify(old), 'runs/99-1.json', get)
    const second = await resolveRun(
      JSON.stringify(current),
      'runs/100-1.json',
      get,
      'nau-controller',
    )
    expect(combineHistory([first], [])).toEqual([first])
    expect(combineHistory([first], [second]).map((r) => r.runUrl)).toEqual([
      current.runUrl,
      old.runUrl,
    ])
    expect(() => combineHistory([first], [first])).toThrow('Duplicate')
    await expect(
      resolveRun(JSON.stringify(old), 'runs/99-1.json', get, 'nau-controller'),
    ).rejects.toThrow('origin')
    await expect(resolveRun(JSON.stringify(current), 'runs/100-1.json', get)).rejects.toThrow(
      'origin',
    )
    expect(get).not.toHaveBeenCalled()
  })

  it('accepts a renamed engine only for the same run and owner', () => {
    const runUrl = 'https://github.com/pedromagalhaes/nau-engine/actions/runs/99'
    const parse = (url: string) =>
      parseRunRecord(JSON.stringify({ ...jira, runUrl: url }), 'runs/99.json')
    expect(parse(runUrl)).toMatchObject({ runUrl })
    for (const url of [runUrl + '1', runUrl.replace('pedromagalhaes', 'other'), runUrl + '?id=99'])
      expect(() => parse(url)).toThrow('run reference')
  })
  it.each(['nau-web', 'nau-lib-ui', 'nau-lib-core'])(
    'looks up only the target PR for Jira in %s',
    async (targetRepo) => {
      const get = vi
        .fn<(url: string) => Promise<unknown>>()
        .mockResolvedValue({ state: 'open', merged_at: null })
      const entry = await resolveRun(
        JSON.stringify({
          ...jira,
          targetRepo,
          title: 'private',
          description: 'private',
          reason: 'private',
          checks: [{ name: 'private', passed: true }],
        }),
        'runs/99.json',
        get,
      )
      expect(get.mock.calls).toEqual([
        ['https://api.github.com/repos/pedromagalhaes/' + targetRepo + '/pulls/13'],
      ])
      expect(entry.issue).toEqual({ source: 'jira', key: 'NAU-4', title: 'NAU-4', url: null })
      expect(entry.pr?.url).toBe('https://github.com/pedromagalhaes/' + targetRepo + '/pull/13')
      expect(JSON.stringify(entry)).not.toContain('private')
    },
  )

  it('accepts only the current and historical Codex models for Jira deliveries', () => {
    const parse = (model: string) =>
      parseRunRecord(JSON.stringify({ ...jira, model }), 'runs/99.json')
    expect(parse('gpt-5.3-codex')).toMatchObject({ model: 'gpt-5.3-codex' })
    expect(parse('gpt-5.4-mini')).toMatchObject({ model: 'gpt-5.4-mini' })
    expect(() => parse('gpt-5.4-mini-extra')).toThrow('Unapproved Jira model')
    expect(() => parse('gpt-5.3-codex-extra')).toThrow('Unapproved Jira model')
  })

  it('keeps rejected Jira data out of diagnostics and published fields', () => {
    const marker = 'SYNTHETIC_PRIVATE_TEXT'
    for (const key of ['model', 'createdAt', 'risk', 'outcome', 'runUrl', 'prUrl']) {
      const parse = () => parseRunRecord(JSON.stringify({ ...jira, [key]: marker }), 'runs/99.json')
      expect(parse).toThrow('runs/99.json')
      expect(parse).not.toThrow(marker)
    }
    expect(() => parseRunRecord(JSON.stringify(jira), 'runs/100.json')).toThrow('run reference')
    expect(() => parseRunRecord(marker, 'runs/99.json')).toThrow('runs/99.json: not valid JSON')
  })

  it('resolves both legacy URLs in the sandbox', async () => {
    const get = vi
      .fn<(url: string) => Promise<unknown>>()
      .mockResolvedValueOnce({ title: 'Legacy' })
      .mockResolvedValueOnce({ state: 'closed', merged_at: null })
    const entry = await resolveRun(JSON.stringify(record), 'runs/99.json', get)
    expect(entry).toMatchObject({
      targetRepo: 'ai-delivery-sandbox',
      issue: { source: 'github-issue', number: 12, title: 'Legacy' },
      pr: { number: 13, state: 'closed' },
    })
    expect(get.mock.calls.map(([url]) => url)).toEqual(
      [record.issueUrl, record.prUrl.replace('/pull/', '/pulls/')].map((url) =>
        url.replace('github.com', 'api.github.com/repos'),
      ),
    )
  })

  it('rejects malformed GitHub responses', async () => {
    const get = vi.fn<(url: string) => Promise<unknown>>().mockResolvedValue({})
    await expect(resolveRun(JSON.stringify(record), 'runs/99.json', get)).rejects.toThrow(
      'invalid issue response',
    )
    await expect(resolveRun(JSON.stringify(jira), 'runs/99.json', get)).rejects.toThrow(
      'invalid PR response',
    )
  })

  it('makes no request for a Jira run without a PR', async () => {
    const get = vi.fn<(url: string) => Promise<unknown>>()
    const entry = await resolveRun(
      JSON.stringify({ ...jira, prNumber: null, outcome: 'blocked' }),
      'runs/99.json',
      get,
    )
    expect(entry.pr).toBeNull()
    expect(get).not.toHaveBeenCalled()
  })

  it.each([
    { targetRepo: 'other/nau-web' },
    { targetRepo: undefined },
    { source: 'unknown' },
    { ticket: '#4' },
    { prNumber: 0 },
    { prNumber: 1.5 },
    { prUrl: record.prUrl },
    { prUrl: 'https://github.com/pedromagalhaes/nau-web/pull/12' },
  ])('rejects invalid routing before any request %o', async (extra) => {
    const get = vi.fn<(url: string) => Promise<unknown>>()
    await expect(
      resolveRun(JSON.stringify({ ...jira, ...extra }), 'runs/bad.json', get),
    ).rejects.toThrow('runs/bad.json')
    expect(get).not.toHaveBeenCalled()
  })
})
