import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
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

  it('serves the landing page, Runs, Roadmap and Installation', async () => {
    expect(routes.filter((route) => route.component).map((route) => route.path)).toEqual([
      '/',
      '/runs',
      '/roadmap',
      '/install',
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
    const items = en.roadmap.phases.flatMap((phase) => phase.items)
    expect(main.findAll('dt')).toHaveLength(items.length)
    for (const item of items) expect(main.text()).toContain(item.title)
    expect(main.text()).not.toMatch(/NAU-\d+|https?:\/\/|@|\$\d/i)
    expect(main.find('a').exists()).toBe(false)
  })

  it('keeps roadmap priorities and states consistent across locales', () => {
    for (const [index, phase] of en.roadmap.phases.entries()) {
      const labels = phase.items.map(({ status, priority }) => [status, priority])
      expect(
        pt.roadmap.phases[index]?.items.map(({ status, priority }) => [status, priority]),
      ).toEqual(labels)
      for (const item of phase.items) {
        expect(Object.keys(en.roadmap.states)).toContain(item.status)
        const priorities = item.status === 'available' ? [''] : Object.keys(en.roadmap.priorities)
        expect(priorities).toContain(item.priority)
      }
    }
  })

  it('filters roadmap categories by priority and state and restores all milestones', async () => {
    const main = (await mountAt('/roadmap')).get('main')
    const buttons = main.findAll('.toolbar button')
    await buttons[4]!.trigger('click')
    expect(main.findAll('details[open]')).toHaveLength(4)
    expect(main.text()).toContain('Delivery Events')
    expect(main.text()).toContain('Workflow Profiles')
    expect(main.text()).toContain('QA handoff')
    expect(main.text()).toContain('Jira updates')
    expect(main.text()).toContain('Protect approved requests')
    expect(main.text()).toContain('Engine and controller separation')
    expect(main.text()).toContain('Vue and React')
    expect(main.text()).toContain('Installation in another Vue project')
    expect(main.text()).toContain('Ready for QA')
    expect(main.text()).not.toContain('Repository selection')
    await buttons[1]!.trigger('click')
    expect(main.findAll('details[open]')).toHaveLength(4)
    expect(main.text()).not.toContain('QA handoff')
    await main.get('select').setValue('high')
    expect(main.text()).toContain('Reasons for blocked requests')
    expect(main.text()).toContain('Regression tests')
    expect(main.text()).toContain('Ticket checks before spending')
    expect(main.text()).toContain('Test profiles')
    expect(main.text()).toContain('Repository profiles')
    expect(main.text()).not.toContain('Autonomy on complex tasks')
    await main.get('select').setValue('low')
    expect(main.get('[role="status"]').text()).toBe(en.roadmap.empty)
    await buttons[0]!.trigger('click')
    expect(main.findAll('dt').length).toBeGreaterThan(0)
    for (const tag of main.findAll('dt .priority')) expect(tag.text()).toContain('Low')
    await main.get('select').setValue('')
    expect(main.findAll('details')).toHaveLength(4)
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
