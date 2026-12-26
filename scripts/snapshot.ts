// Capture both run logs, their issues and PRs, and package versions at build time.
import { writeFileSync } from 'node:fs'
import { validateSiteData } from '../src/data/validate.ts'
import type { PackageEntry, RunEntry, SiteData } from '../src/data/types.ts'
import { CONTROLLER, SANDBOX, OWNER } from '../src/data/types.ts'
import { resolveRun, combineHistory } from './snapshot-lib.ts'

const PACKAGES = ['@pedromagalhaes/nau-lib-core', '@pedromagalhaes/nau-lib-ui']
const OUT = 'src/data/data.json'

const headers: Record<string, string> = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'nau-web-snapshot',
}
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

async function getText(url: string): Promise<string> {
  const isApi = new URL(url).origin === 'https://api.github.com'
  const res = await fetch(url, { headers: isApi ? headers : {} })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`)
  return res.text()
}

async function getJson<T>(url: string): Promise<T> {
  const text = await getText(url)
  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error(`Not JSON: ${url}`)
  }
}

async function runs(repo: typeof SANDBOX | typeof CONTROLLER): Promise<RunEntry[]> {
  // The run log exists, so a 404 here means it moved: fail rather than publish an empty site.
  const files = await getJson<{ name: string; path: string; download_url: string }[]>(
    `https://api.github.com/repos/${OWNER}/${repo}/contents/runs?ref=run-log`,
  )
  const entries: RunEntry[] = []
  for (const file of files.filter((f) => f.name.endsWith('.json'))) {
    try {
      entries.push(await resolveRun(await getText(file.download_url), file.path, getJson, repo))
    } catch {
      throw new Error(`Invalid run record in ${repo} at index ${entries.length}`)
    }
  }
  return entries
}

async function packages(): Promise<PackageEntry[]> {
  return Promise.all(
    PACKAGES.map(async (name) => {
      const meta = await getJson<{ 'dist-tags': { latest: string } }>(
        `https://registry.npmjs.org/${name.replace('/', '%2f')}`,
      )
      const repo = name.split('/')[1]
      return {
        name,
        version: meta['dist-tags'].latest,
        npmUrl: `https://www.npmjs.com/package/${name}`,
        repoUrl: `https://github.com/pedromagalhaes/${repo}`,
      }
    }),
  )
}

const data: SiteData = {
  capturedAt: new Date().toISOString(),
  runs: combineHistory(await runs(SANDBOX), await runs(CONTROLLER)),
  packages: await packages(),
}
writeFileSync(OUT, `${JSON.stringify(validateSiteData(data), null, 2)}\n`)
console.log(`snapshot: ${data.runs.length} runs, ${data.packages.length} packages -> ${OUT}`)
