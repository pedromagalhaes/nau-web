import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import fixture from '@/data/fixture.json'
import { featuredRun } from '@/data/featured'
import type { RunEntry, SiteData } from '@/data/types'
import { routes } from '@/router'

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
  const router = createRouter({ history: createMemoryHistory(), routes })
  return mount(component, {
    props: { run: nau4, active: true, later: runNow, ...props },
    global: { plugins: [router] },
  })
}
