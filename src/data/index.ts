import fixture from './fixture.json'
import demo from './demo.json'
import { validateSiteData } from './validate'

// data.json exists only after `pnpm snapshot` (in CI); everything else runs on the fixture.
const snapshots = import.meta.glob<{ default: unknown }>('./data.json', { eager: true })
const snapshot = snapshots['./data.json']?.default

// Without a snapshot the site previews on the fixture plus labelled demo runs.
const preview = {
  ...fixture,
  runs: [...fixture.runs, ...demo.runs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
}

export const siteData = snapshot
  ? validateSiteData(snapshot)
  : validateSiteData(preview, { allowDemo: true })
export const SITE_DATA_KEY = 'siteData'
export type { PackageEntry, RunEntry, SiteData } from './types'
