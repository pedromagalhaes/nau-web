import {
  SANDBOX,
  CONTROLLER,
  controllerUrl,
  engineRunBases,
  TARGETS,
  OWNER,
  github,
  positiveId,
  jiraKey,
  type Target,
  RISK_LEVELS,
  RUN_OUTCOMES,
  type PrState,
  type RunEntry,
} from '../src/data/types.ts'

type RunRecord = Record<string, unknown>

const numOrNull = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null

export function issueNumberOf(ticket: string): number {
  const n = Number(ticket.replace(/^#/, ''))
  if (!/^#?[1-9]\d*$/.test(ticket) || !positiveId(n)) throw new Error('Not an issue number')
  return n
}

export function prNumberOf(url: string): number {
  const match = /\/pull\/(\d+)$/.exec(url)
  if (!match || !positiveId(Number(match[1]))) throw new Error('Not a pull request URL')
  return Number(match[1])
}

// Checks one run-log file before any field is used, so every error names the file.
export function parseRunRecord(text: string, file: string) {
  let record: unknown
  try {
    record = JSON.parse(text)
  } catch {
    throw new Error(`${file}: not valid JSON`)
  }
  if (typeof record !== 'object' || record === null || Array.isArray(record)) {
    throw new Error(`${file}: not a JSON object`)
  }
  const r = record as RunRecord
  for (const key of ['ticket', 'outcome', 'model', 'runUrl', 'createdAt']) {
    if (typeof r[key] !== 'string') throw new Error(`${file}: missing ${key}`)
  }
  if (!(RUN_OUTCOMES as readonly string[]).includes(r.outcome as string)) {
    throw new Error(`${file}: unknown outcome`)
  }
  if (r.risk != null && !(RISK_LEVELS as readonly string[]).includes(r.risk as string)) {
    throw new Error(`${file}: unknown risk`)
  }
  try {
    const legacy = !('source' in r) && !('targetRepo' in r)
    const source = legacy ? 'github-issue' : r.source
    const targetRepo = legacy ? SANDBOX : r.targetRepo
    if (!TARGETS.some((repo) => repo === targetRepo)) throw new Error('Invalid targetRepo')
    if (source === 'jira') {
      if (
        !['claude-haiku-5-5', 'claude-sonnet-5-5', 'gpt-5.3-codex', 'gpt-5.4-mini'].includes(
          r.model as string,
        )
      )
        throw new Error('Unapproved Jira model')
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(r.createdAt as string))
        throw new Error('Invalid Jira timestamp')
      const run = /^runs\/([1-9]\d*)(?:-[1-9]\d*)?\.json$/.exec(file)
      if (!run || !engineRunBases.some((base) => r.runUrl === base + run[1]))
        throw new Error('Invalid Jira run reference')
      if (!jiraKey(r.ticket) || targetRepo === SANDBOX)
        throw new Error('Invalid Jira ticket or target')
    } else if (source === 'github-issue') {
      const number = issueNumberOf(r.ticket as string)
      if (r.issueUrl !== github(SANDBOX) + '/issues/' + number) throw new Error('Invalid issueUrl')
    } else throw new Error('Invalid source')
    if (
      r.prUrl != null &&
      (typeof r.prUrl !== 'string' || !r.prUrl.startsWith(github(targetRepo as Target) + '/pull/'))
    )
      throw new Error('Invalid prUrl')
    const prNumber = r.prNumber ?? (r.prUrl ? prNumberOf(r.prUrl as string) : null)
    if (prNumber !== null && !positiveId(prNumber)) throw new Error('Invalid prNumber')
    if (r.prUrl && r.prUrl !== github(targetRepo as Target) + '/pull/' + prNumber)
      throw new Error('Invalid prUrl')
    return {
      ...r,
      source,
      targetRepo: targetRepo as Target,
      prNumber,
      runUrl: r.runUrl as string,
      ticket: r.ticket as string,
    }
  } catch (err) {
    throw new Error(`${file}: ${(err as Error).message}`)
  }
}

export function prStateOf(pr: { state: string; merged_at: string | null }): PrState {
  if (pr.merged_at) return 'merged'
  return pr.state === 'open' ? 'open' : 'closed'
}

export function toRunEntry(
  record: RunRecord,
  file: string,
  issue: { title: string } | null,
  pr: RunEntry['pr'],
): RunEntry {
  for (const key of ['ticket', 'outcome', 'model', 'runUrl', 'createdAt']) {
    if (typeof record[key] !== 'string') throw new Error(`${file}: missing ${key}`)
  }
  const jira = record.source === 'jira'
  if (!jira && !issue) throw new Error(file + ': missing GitHub issue')
  const checks = Array.isArray(record.checks) ? record.checks : []
  return {
    id: file.replace(/^.*\//, '').replace(/\.json$/, ''),
    createdAt: record.createdAt as string,
    targetRepo: (record.targetRepo ?? SANDBOX) as Target,
    issue: jira
      ? { source: 'jira', key: record.ticket as string, title: record.ticket as string, url: null }
      : {
          source: 'github-issue',
          number: issueNumberOf(record.ticket as string),
          title: issue?.title ?? '',
          url: record.issueUrl as string,
        },
    pr,
    outcome: record.outcome as RunEntry['outcome'],
    reason: !jira && typeof record.reason === 'string' ? record.reason : '',
    risk: (record.risk ?? null) as RunEntry['risk'],
    model: record.model as string,
    turns: numOrNull(record.turns),
    costUsd: numOrNull(record.costUsd),
    durationMs: numOrNull(record.durationMs),
    checks: checks
      .filter(
        (c) =>
          !jira ||
          [
            'lint',
            'type-check',
            'format:check',
            'test',
            'build',
            'build-only',
            'verify:dist',
            'e2e',
            'test:e2e',
          ].includes(c.name),
      )
      .map((c: { name: unknown; passed: unknown }) => ({
        name: String(c.name),
        passed: c.passed === true,
      })),
    runUrl: record.runUrl as string,
  }
}

export async function resolveRun(
  text: string,
  file: string,
  getJson: (url: string) => Promise<unknown>,
  repo: typeof SANDBOX | typeof CONTROLLER = SANDBOX,
) {
  const record = parseRunRecord(text, file)
  const controllerRun =
    typeof record.runUrl === 'string' && record.runUrl.startsWith(controllerUrl + '/actions/runs/')
  if (controllerRun !== (repo === CONTROLLER) || (controllerRun && record.source !== 'jira'))
    throw new Error(file + ': unexpected run origin')
  const base = 'https://api.github.com/repos/' + OWNER + '/'
  let issue: { title: string } | null = null
  if (record.source === 'github-issue') {
    const data = await getJson(base + SANDBOX + '/issues/' + issueNumberOf(record.ticket))
    if (!data || typeof data !== 'object' || !('title' in data) || typeof data.title !== 'string')
      throw new Error(file + ': invalid issue response')
    issue = { title: data.title }
  }
  let pr: RunEntry['pr'] = null
  const number = record.prNumber
  if (number !== null) {
    const data = await getJson(base + record.targetRepo + '/pulls/' + number)
    if (
      !data ||
      typeof data !== 'object' ||
      !('state' in data) ||
      (data.state !== 'open' && data.state !== 'closed') ||
      !('merged_at' in data) ||
      (data.merged_at !== null && typeof data.merged_at !== 'string')
    )
      throw new Error(file + ': invalid PR response')
    pr = {
      number,
      url: github(record.targetRepo) + '/pull/' + number,
      state: prStateOf({ state: data.state, merged_at: data.merged_at }),
    }
  }
  return toRunEntry(record, file, issue, pr)
}

export function combineHistory(archive: RunEntry[], current: RunEntry[]) {
  const all = [...archive, ...current]
  if (new Set(all.map((run) => run.id)).size !== all.length) throw new Error('Duplicate run record')
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
