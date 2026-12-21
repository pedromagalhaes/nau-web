import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import fixture from '@/data/fixture.json'
import { featuredRun } from '@/data/featured'
import type { RunEntry, SiteData } from '@/data/types'

export const nau4 = featuredRun((fixture as SiteData).runs) as RunEntry
export const runNow = (fn: () => void) => fn()

export function mountSection(
  component: Component,
  props: {
    run?: RunEntry | null
    active?: boolean
    later?: (fn: () => void, ms: number) => void
  } = {},
) {
  return mount(component, {
    props: { run: nau4, active: true, later: runNow, ...props },
  })
}
