// Captures the site data at build time: runs from the sandbox's run-log branch, their issues and PRs, and package versions.
import { writeFileSync } from 'node:fs'
import { validateSiteData } from '../src/data/validate.ts'
import type { PackageEntry, RunEntry, SiteData } from '../src/data/types.ts'
import { issueNumberOf, parseRunRecord, prNumberOf, prStateOf, toRunEntry } from './snapshot-lib.ts'

const REPO = 'pedromagalhaes/ai-delivery-sandbox'
const PACKAGES = ['@pedromagalhaes/nau-lib-core', '@pedromagalhaes/nau-lib-ui']
const PRODUCTION_MODEL = 'claude-sonnet-5-5'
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

async function runs(): Promise<RunEntry[]> {
  // The run log exists, so a 404 here means it moved: fail rather than publish an empty site.
  const files = await getJson<{ name: string; path: string; download_url: string }[]>(
    `https://api.github.com/repos/${REPO}/contents/runs?ref=run-log`,
  )
  const entries: RunEntry[] = []
  for (const file of files.filter((f) => f.name.endsWith('.json'))) {
    try {
      const record = parseRunRecord(await getText(file.download_url), file.path)
      const issueNumber = issueNumberOf(record.ticket as string)
      const issue = await getJson<{ title: string }>(
        `https://api.github.com/repos/${REPO}/issues/${issueNumber}`,
      )
      let pr: RunEntry['pr'] = null
      if (typeof record.prUrl === 'string' && record.prUrl) {
        const number = prNumberOf(record.prUrl)
        const data = await getJson<{ state: string; merged_at: string | null }>(
          `https://api.github.com/repos/${REPO}/pulls/${number}`,
        )
        pr = { number, url: record.prUrl, state: prStateOf(data) }
      }
      entries.push(toRunEntry(record, file.path, issue, pr))
    } catch (err) {
      throw new Error(`${file.path}: ${(err as Error).message}`)
    }
  }
  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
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
  productionModel: PRODUCTION_MODEL,
  runs: await runs(),
  packages: await packages(),
}
writeFileSync(OUT, `${JSON.stringify(validateSiteData(data), null, 2)}\n`)
console.log(`snapshot: ${data.runs.length} runs, ${data.packages.length} packages -> ${OUT}`)
