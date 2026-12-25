import { describe, expect, it } from 'vitest'
import fixture from '../fixture.json'
import { validateSiteData } from '../validate'
import { RUN_OUTCOMES } from '../types'

// The fixture holds labelled demo runs, which only the preview build allows.
const validate = (value: unknown) => validateSiteData(value, { allowDemo: true })

const clone = () =>
  structuredClone(fixture) as Record<string, unknown> & { runs: Record<string, unknown>[] }

describe('validateSiteData', () => {
  it('recognises the new engine run URL and rejects other owners', () => {
    const data = clone()
    const run = data.runs.find((r) => !r.demo)!
    run.runUrl = 'https://github.com/pedromagalhaes/nau-engine/actions/runs/99'
    expect(validate(data)).toEqual(data)
    run.runUrl = 'https://github.com/other/nau-engine/actions/runs/99'
    expect(() => validate(data)).toThrow(/runUrl/)
  })
  it('accepts the fixture', () => {
    expect(validate(fixture)).toEqual(fixture)
  })

  it('names the missing field', () => {
    const data = clone()
    delete data.runs[0]!.model
    expect(() => validate(data)).toThrow('runs[0].model')
  })

  it('rejects a cost that is not a number', () => {
    const data = clone()
    data.runs[1]!.costUsd = '0.18'
    expect(() => validate(data)).toThrow('runs[1].costUsd')
  })

  it('accepts a missing cost recorded as null', () => {
    const data = clone()
    data.runs[1]!.costUsd = null
    expect(() => validate(data)).not.toThrow()
  })

  it('rejects demo runs unless allowed', () => {
    expect(() => validateSiteData(clone())).toThrow(/demo/)
    const data = validateSiteData(clone(), { allowDemo: true })
    expect(data.runs.some((r) => r.demo)).toBe(true)
  })

  it('allows null links only on demo runs', () => {
    const real = clone()
    real.runs.find((r) => !r.demo)!.runUrl = null
    expect(() => validateSiteData(real, { allowDemo: true })).toThrow(/runUrl/)
    const demo = clone()
    const run = demo.runs.find((r) => r.demo && r.pr) as { runUrl: unknown; pr: { url: unknown } }
    run.runUrl = null
    run.pr.url = null
    expect(() => validateSiteData(demo, { allowDemo: true })).not.toThrow()
  })

  it('rejects a demo flag that is not true', () => {
    const data = clone()
    data.runs[0]!.demo = false
    expect(() => validateSiteData(data, { allowDemo: true })).toThrow('runs[0].demo')
  })

  it('rejects an unknown outcome', () => {
    const data = clone()
    data.runs[0]!.outcome = 'merged'
    expect(() => validate(data)).toThrow('runs[0].outcome')
  })
})

describe('fixture', () => {
  const data = validate(fixture)

  it('covers every outcome and both models', () => {
    expect(new Set(data.runs.map((r) => r.outcome))).toEqual(new Set(RUN_OUTCOMES))
    expect(new Set(data.runs.map((r) => r.model))).toEqual(
      new Set(['claude-sonnet-5-5', 'claude-haiku-5-5']),
    )
  })

  it('has runs with missing values', () => {
    expect(data.runs.some((r) => r.pr === null)).toBe(true)
    expect(data.runs.some((r) => r.risk === null)).toBe(true)
    expect(data.runs.some((r) => r.costUsd === null)).toBe(true)
  })

  it('checks sandbox and target links and lists two packages', () => {
    const urls = data.runs.flatMap((r) => [r.issue.url, r.runUrl].filter(Boolean))
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\/github\.com\/pedromagalhaes\/ai-delivery-sandbox\//)
    }
    for (const run of data.runs) {
      if (!run.pr) continue
      expect(run.pr.url).toBe(
        'https://github.com/pedromagalhaes/' + run.targetRepo + '/pull/' + run.pr.number,
      )
    }
    expect(data.packages.map((p) => p.name)).toEqual([
      '@pedromagalhaes/nau-lib-core',
      '@pedromagalhaes/nau-lib-ui',
    ])
  })

  it('normalizes historical snapshots and rejects mismatched repositories', () => {
    const input = clone()
    const index = fixture.runs.findIndex((run) => run.issue.source === 'github-issue')
    const first = input.runs[index]!
    delete first.targetRepo
    delete (first.issue as Record<string, unknown>).source
    expect(validate(input).runs[index]).toEqual(fixture.runs[index])
    const mismatch = clone()
    mismatch.runs[0]!.targetRepo = 'nau-lib-ui'
    expect(() => validate(mismatch)).toThrow('.pr.url')
    const invalid = clone()
    invalid.runs[0]!.runUrl = 'https://github.com/pedromagalhaes/nau-web/actions/runs/123'
    expect(() => validate(invalid)).toThrow('.runUrl')
  })

  it('rejects a date that does not parse', () => {
    const data = clone()
    data.runs[2]!.createdAt = '2026-13-45'
    expect(() => validate(data)).toThrow('runs[2].createdAt')
  })

  it('rejects a capture time that does not parse', () => {
    const data = clone()
    data.capturedAt = ''
    expect(() => validate(data)).toThrow('root.capturedAt')
  })

  it('rejects links outside the sandbox repo', () => {
    const data = clone()
    data.runs[0]!.runUrl = 'https://other.example/actions/runs/1'
    expect(() => validate(data)).toThrow('runs[0].runUrl')
    const pr = clone()
    ;(pr.runs.find((r) => r.pr) as { pr: { url: string } }).pr.url = 'javascript:x//pull/1'
    expect(() => validate(pr)).toThrow('.pr.url')
  })
})
