import { RISK_LEVELS, RUN_OUTCOMES, type PrState, type RunEntry } from '../src/data/types.ts'

type RunRecord = Record<string, unknown>

const numOrNull = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null

export function issueNumberOf(ticket: string): number {
  const n = Number(ticket.replace(/^#/, ''))
  if (!Number.isInteger(n) || n <= 0) throw new Error(`Not an issue number: ${ticket}`)
  return n
}

export function prNumberOf(url: string): number {
  const match = /\/pull\/(\d+)$/.exec(url)
  if (!match) throw new Error(`Not a pull request URL: ${url}`)
  return Number(match[1])
}

// Checks one run-log file before any field is used, so every error names the file.
export function parseRunRecord(text: string, file: string): RunRecord {
  let record: unknown
  try {
    record = JSON.parse(text)
  } catch (err) {
    throw new Error(`${file}: not valid JSON (${(err as Error).message})`)
  }
  if (typeof record !== 'object' || record === null || Array.isArray(record)) {
    throw new Error(`${file}: not a JSON object`)
  }
  const r = record as RunRecord
  for (const key of ['ticket', 'outcome', 'model', 'runUrl', 'createdAt', 'issueUrl']) {
    if (typeof r[key] !== 'string') throw new Error(`${file}: missing ${key}`)
  }
  if (!(RUN_OUTCOMES as readonly string[]).includes(r.outcome as string)) {
    throw new Error(`${file}: unknown outcome ${String(r.outcome)}`)
  }
  if (r.risk != null && !(RISK_LEVELS as readonly string[]).includes(r.risk as string)) {
    throw new Error(`${file}: unknown risk ${String(r.risk)}`)
  }
  try {
    issueNumberOf(r.ticket as string)
  } catch (err) {
    throw new Error(`${file}: ${(err as Error).message}`)
  }
  return r
}

export function prStateOf(pr: { state: string; merged_at: string | null }): PrState {
  if (pr.merged_at) return 'merged'
  return pr.state === 'open' ? 'open' : 'closed'
}

export function toRunEntry(
  record: RunRecord,
  file: string,
  issue: { title: string },
  pr: RunEntry['pr'],
): RunEntry {
  for (const key of ['ticket', 'outcome', 'model', 'runUrl', 'createdAt', 'issueUrl']) {
    if (typeof record[key] !== 'string') throw new Error(`${file}: missing ${key}`)
  }
  const checks = Array.isArray(record.checks) ? record.checks : []
  return {
    id: file.replace(/^.*\//, '').replace(/\.json$/, ''),
    createdAt: record.createdAt as string,
    issue: {
      number: issueNumberOf(record.ticket as string),
      title: issue.title,
      url: record.issueUrl as string,
    },
    pr,
    outcome: record.outcome as RunEntry['outcome'],
    reason: typeof record.reason === 'string' ? record.reason : '',
    risk: (record.risk ?? null) as RunEntry['risk'],
    model: record.model as string,
    turns: numOrNull(record.turns),
    costUsd: numOrNull(record.costUsd),
    durationMs: numOrNull(record.durationMs),
    checks: checks.map((c: { name: unknown; passed: unknown }) => ({
      name: String(c.name),
      passed: c.passed === true,
    })),
    runUrl: record.runUrl as string,
  }
}
