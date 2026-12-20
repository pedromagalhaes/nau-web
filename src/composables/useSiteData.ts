import { inject } from 'vue'
import { SITE_DATA_KEY, siteData } from '@/data'
import type { SiteData } from '@/data/types'

export function useSiteData(): SiteData {
  return inject<SiteData>(SITE_DATA_KEY, siteData)
}
