import {
  SANDBOX,
  engineRunBases,
  TARGETS,
  github,
  positiveId,
  jiraKey,
  type Target,
  RISK_LEVELS,
  RUN_OUTCOMES,
  type SiteData,
} from './types.ts'

type Check = (value: unknown) => boolean

const isString: Check = (v) => typeof v === 'string'
const isNumber: Check = (v) => typeof v === 'number' && Number.isFinite(v)
const isBool: Check = (v) => typeof v === 'boolean'
const isDate: Check = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v))
const startsWith =
  (...prefixes: string[]): Check =>
  (v) =>
    typeof v === 'string' && prefixes.some((prefix) => v.startsWith(prefix))
// Snapshot links end up in hrefs, so they must point where the site says they do.
const isRunUrl: Check = (url) =>
  typeof url === 'string' &&
  engineRunBases.some((base) => url.startsWith(base) && /^[1-9]\d*$/.test(url.slice(base.length)))
const orNull =
  (check: Check): Check =>
  (v) =>
    v === null || check(v)
const oneOf =
  (values: readonly string[]): Check =>
  (v) =>
    typeof v === 'string' && values.includes(v)
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function field(obj: Record<string, unknown>, key: string, check: Check, path: string) {
  if (!(key in obj) || !check(obj[key])) throw new Error(`Invalid site data at ${path}.${key}`)
}

function list(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`Invalid site data at ${path}`)
  return value
}

function object(value: unknown, path: string): Record<string, unknown> {
  if (!isObject(value)) throw new Error(`Invalid site data at ${path}`)
  return value
}

// Checks the snapshot at build time, so a bad capture fails the deploy instead of the page.
// Demo runs are allowed only in the preview build; a snapshot must hold real runs only.
export function validateSiteData(value: unknown, options: { allowDemo?: boolean } = {}): SiteData {
  const data = object(value, 'root')
  field(data, 'capturedAt', isDate, 'root')

  const runs = list(data.runs, 'runs').map((item, i) => {
    const path = `runs[${i}]`
    const raw = object(item, path)
    const original = object(raw.issue, `${path}.issue`)
    const legacy = !('source' in original) && !('targetRepo' in raw)
    const run: Record<string, unknown> = legacy
      ? { ...raw, targetRepo: SANDBOX, issue: { ...original, source: 'github-issue' } }
      : raw
    field(run, 'targetRepo', oneOf(TARGETS), path)
    field(run, 'id', isString, path)
    const demo = 'demo' in run
    if (demo) {
      if (!options.allowDemo)
        throw new Error(`Invalid site data at ${path}.demo: demo runs are not allowed`)
      field(run, 'demo', (v) => v === true, path)
    }
    const link = (check: Check): Check => (demo ? orNull(check) : check)
    field(run, 'createdAt', isDate, path)
    const issue = object(run.issue, `${path}.issue`)
    field(issue, 'source', oneOf(['jira', 'github-issue']), `${path}.issue`)
    if (issue.source === 'jira') {
      field(run, 'targetRepo', (v) => v !== SANDBOX, path)
      field(issue, 'key', jiraKey, `${path}.issue`)
      field(issue, 'title', (v) => v === issue.key, `${path}.issue`)
      field(issue, 'url', (v) => v === null, `${path}.issue`)
      field(run, 'reason', (v) => v === '', path)
    } else {
      field(issue, 'number', positiveId, `${path}.issue`)
      field(issue, 'title', isString, `${path}.issue`)
      field(issue, 'url', (v) => v === `${github(SANDBOX)}/issues/${issue.number}`, `${path}.issue`)
    }
    if (run.pr !== null) {
      const pr = object(run.pr, `${path}.pr`)
      field(pr, 'number', positiveId, `${path}.pr`)
      field(
        pr,
        'url',
        link((v) => v === `${github(run.targetRepo as Target)}/pull/${pr.number}`),
        `${path}.pr`,
      )
      field(pr, 'state', oneOf(['open', 'merged', 'closed']), `${path}.pr`)
    }
    field(run, 'outcome', oneOf(RUN_OUTCOMES), path)
    field(run, 'reason', isString, path)
    field(run, 'risk', orNull(oneOf(RISK_LEVELS)), path)
    field(run, 'model', isString, path)
    field(run, 'turns', orNull(isNumber), path)
    field(run, 'costUsd', orNull(isNumber), path)
    field(run, 'durationMs', orNull(isNumber), path)
    field(run, 'runUrl', link(isRunUrl), path)
    list(run.checks, `${path}.checks`).forEach((c, j) => {
      const check = object(c, `${path}.checks[${j}]`)
      field(check, 'name', isString, `${path}.checks[${j}]`)
      field(check, 'passed', isBool, `${path}.checks[${j}]`)
    })
    return run
  })

  list(data.packages, 'packages').forEach((item, i) => {
    const path = `packages[${i}]`
    const pkg = object(item, path)
    for (const key of ['name', 'version']) field(pkg, key, isString, path)
    field(pkg, 'npmUrl', startsWith('https://www.npmjs.com/package/'), path)
    field(pkg, 'repoUrl', startsWith('https://github.com/pedromagalhaes/'), path)
  })

  return { ...data, runs } as unknown as SiteData
}
