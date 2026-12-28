import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import HomePage from '../HomePage.vue'
import fixture from '@/data/fixture.json'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import type { SiteData } from '@/data/types'
import { routes } from '@/router'
import { useLocale } from '@/composables/useLocale'
import { stubIntersectionObserver, stubMatchMedia } from '@/composables/__tests__/browserStubs'

const data = fixture as SiteData

async function mountHome(siteData: SiteData = data, attachTo?: HTMLElement) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/')
  await router.isReady()
  return mount(HomePage, { attachTo, global: { plugins: [router], provide: { siteData } } })
}

describe('HomePage', () => {
  it('places the five tools between the hero and the process', async () => {
    const home = await mountHome()
    expect(home.findAll('#s-hero + .works-with [data-testid="tool"]')).toHaveLength(5)
    expect(home.find('.works-with + #s-pipeline').exists()).toBe(true)
  })

  beforeEach(() => {
    stubIntersectionObserver()
    stubMatchMedia(true)
  })
  afterEach(() => {
    useLocale().setLocale('en')
    vi.unstubAllGlobals()
  })

  it('leads with the isolation headline as the only h1', async () => {
    const wrapper = await mountHome()
    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.find('h1').text()).toBe(en.landing.hero.title)
  })

  it('starts with the hero section', async () => {
    const wrapper = await mountHome()
    expect(wrapper.find('section.landing-section').attributes('id')).toBe('s-hero')
  })

  it('renders four sections in order', async () => {
    const wrapper = await mountHome()
    const ids = wrapper
      .findAll('section.landing-section')
      .map((section) => section.attributes('id'))
    expect(ids).toEqual(['s-hero', 's-pipeline', 's-security', 's-roadmap'])
  })

  it('renders without a featured run', async () => {
    const wrapper = await mountHome({ ...data, runs: [] })
    expect(wrapper.find('h1').text()).toBe(en.landing.hero.title)
    expect(wrapper.find('[data-testid="real-pr"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="example-link"]').exists()).toBe(false)
    expect(wrapper.find('.case').exists()).toBe(false)
    expect(wrapper.findAll('[data-testid="pipeline-diagram"] button')).toHaveLength(5)
  })

  it('switches to the Portuguese copy with the locale', async () => {
    const wrapper = await mountHome()
    useLocale().setLocale('pt')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('h1').text()).toBe(pt.landing.hero.title)
  })

  it('keeps the headline short enough to read on a phone in both languages', () => {
    for (const pitch of [en.home.pitch, pt.home.pitch]) {
      expect(pitch.length).toBeLessThanOrEqual(80)
    }
    expect(en.home.pitch).toContain('AI')
    expect(pt.home.pitch).toContain('IA')
  })
})

it('lets readers explore every step and keeps delivery limits and plans explicit', async () => {
  stubIntersectionObserver()
  stubMatchMedia(true)
  const wrapper = await mountHome()
  const controls = wrapper.get('#s-pipeline').findAll('[data-testid="pipeline-diagram"] button')
  expect(controls).toHaveLength(5)
  for (const button of controls) {
    await button.trigger('click')
    const panel = wrapper.get('#' + button.attributes('aria-controls'))
    expect(panel.attributes('aria-labelledby')).toBe(button.attributes('aria-labelledby'))
    expect(panel.findAll('[data-dimension]')).toHaveLength(0)
    expect(panel.find('[data-testid="example-link"]').exists()).toBe(false)
    expect(panel.find('.scene').exists()).toBe(true)
  }
  expect(wrapper.get('#s-security').text()).not.toContain(en.security.gap)
  expect(wrapper.get('#s-security').text()).not.toContain(en.security.assurance)
  expect(wrapper.find('#s-security .timeline').exists()).toBe(false)
  expect(wrapper.find('#s-team').exists()).toBe(false)
  expect(wrapper.get('#s-security a').attributes('href')).toContain('cheatsheetseries.owasp.org')
  const guards = wrapper.findAll('#s-security .control')
  expect(guards).toHaveLength(6)
  for (const [i, guard] of guards.entries()) {
    await guard.trigger('click')
    expect(wrapper.get('#guardrail-info').text()).toBe(en.security.guardrails.items[i]!.text)
  }
  const items = en.landing.team.plans
  const topic = wrapper.get('#s-roadmap')
  expect(topic.findAll('details')).toHaveLength(1)
  const buttons = topic.findAll('ol button')
  expect(buttons).toHaveLength(items.length)
  for (const [index, button] of buttons.entries()) {
    await button.trigger('click')
    expect(topic.findAll('ol [aria-pressed=true]')).toHaveLength(1)
    expect(topic.get('.timeline [aria-live]').text()).toBe(items[index]!.text)
  }
  expect(wrapper.get('#s-roadmap').findAll('li')).toHaveLength(4)
  expect(items[0]?.text).toContain('Ready for QA')
  expect(pt.landing.team.plans[0]?.text).toContain('Ready for QA')
  expect(items[3]?.text).toContain('Encrypt patches')
  expect(pt.landing.team.plans[3]?.text).toContain('Cifrar os patches')
  wrapper.unmount()
  vi.unstubAllGlobals()
})

it('opens only security on the initial visit', async () => {
  stubIntersectionObserver()
  stubMatchMedia(true)
  const wrapper = await mountHome(data, document.body)
  for (const trigger of wrapper.findAll<HTMLElement>('[data-testid="pipeline-diagram"] button'))
    trigger.element.scrollIntoView = vi.fn<HTMLElement['scrollIntoView']>()
  expect(wrapper.get('#s-security details').attributes('open')).toBeDefined()
  expect(wrapper.get('#s-roadmap details').attributes('open')).toBeUndefined()
  expect(wrapper.find('#s-roadmap summary .toggle').exists()).toBe(true)
  for (const button of wrapper.findAll('[data-testid="pipeline-diagram"] button')) {
    const step = wrapper.get('#' + button.attributes('aria-controls'))
    expect(button.get('.summary').text()).toBeTruthy()
    expect(button.get('svg').attributes('aria-hidden')).toBe('true')
    expect(step.isVisible()).toBe(false)
    await button.trigger('click')
    expect(step.isVisible()).toBe(true)
    await button.trigger('click')
    expect(step.isVisible()).toBe(false)
  }
  wrapper.unmount()
  vi.unstubAllGlobals()
})
