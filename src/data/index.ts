import fixture from './fixture.json'
import { validateSiteData } from './validate'

// data.json exists only after `pnpm snapshot` (in CI); everything else runs on the fixture.
const snapshots = import.meta.glob<{ default: unknown }>('./data.json', { eager: true })
const snapshot = snapshots['./data.json']?.default

export const siteData = validateSiteData(snapshot ?? fixture)
export const SITE_DATA_KEY = 'siteData'
export type { PackageEntry, RunEntry, SiteData } from './types'
