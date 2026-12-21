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

async function mountHome(siteData: SiteData = data) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/')
  await router.isReady()
  return mount(HomePage, { global: { plugins: [router], provide: { siteData } } })
}

describe('HomePage', () => {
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

  it('renders eight sections in order', async () => {
    const wrapper = await mountHome()
    const ids = wrapper
      .findAll('section.landing-section')
      .map((section) => section.attributes('id'))
    expect(ids).toEqual([
      's-hero',
      's-input',
      's-box',
      's-shield',
      's-keys',
      's-output',
      's-repos',
      's-results',
    ])
  })

  it('renders without a featured run', async () => {
    const wrapper = await mountHome({ ...data, runs: [] })
    expect(wrapper.find('h1').text()).toBe(en.landing.hero.title)
    expect(wrapper.find('[data-testid="real-pr"]').exists()).toBe(false)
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
