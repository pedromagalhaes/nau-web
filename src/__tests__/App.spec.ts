import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../App.vue'
import { routes } from '@/router'
import { stubIntersectionObserver, stubMatchMedia } from '@/composables/__tests__/browserStubs'

async function mountAt(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router] } })
  await flushPromises()
  return wrapper
}

describe('App', () => {
  beforeEach(() => {
    stubIntersectionObserver()
    stubMatchMedia(true)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('serves the landing page, Runs and Roadmap', async () => {
    expect(routes.filter((route) => route.component).map((route) => route.path)).toEqual([
      '/',
      '/runs',
      '/roadmap',
    ])
    for (const path of ['/pipeline', '/security', '/security/details', '/runs/9008-1']) {
      const router = createRouter({ history: createMemoryHistory(), routes })
      await router.push(path)
      expect(router.currentRoute.value.fullPath).toBe('/')
    }
  })

  it('keeps roadmap milestones independent of individual tickets and run data', async () => {
    const main = (await mountAt('/roadmap')).get('main')
    expect(main.get('h1').text()).toBe('Roadmap')
    expect(main.findAll('details')).toHaveLength(4)
    expect(main.findAll('dt')).toHaveLength(19)
    expect(main.text()).not.toMatch(/NAU-\d+|https?:\/\/|@|\$\d/i)
    expect(main.find('a').exists()).toBe(false)
  })

  it('shares one container across the header, page content and footer', async () => {
    const home = await mountAt('/')
    expect(home.findAll('.landing-section > .site-container')).toHaveLength(4)
    expect(home.get('main').classes()).not.toContain('site-container')
    const runs = await mountAt('/runs')
    for (const selector of ['header.nav > div', 'main', 'footer.footer > div']) {
      expect(runs.get(selector).classes()).toContain('site-container')
    }
  })

  it('uses a full-bleed main on the landing only', async () => {
    expect((await mountAt('/')).find('main').classes()).toContain('main--bleed')
    expect((await mountAt('/runs')).find('main').classes()).not.toContain('main--bleed')
  })
})
