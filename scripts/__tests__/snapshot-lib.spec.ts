import { describe, expect, it } from 'vitest'
import { issueNumberOf, parseRunRecord, prNumberOf, prStateOf, toRunEntry } from '../snapshot-lib'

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
