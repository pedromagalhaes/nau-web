import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import HomePage from '../HomePage.vue'
import fixture from '@/data/fixture.json'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import type { SiteData } from '@/data/types'
import { SANDBOX_REPO_URL } from '@/config/links'
import { routes } from '@/router'
import { formatShare, formatUsd } from '@/data/format'
import { useLocale } from '@/composables/useLocale'

const data = fixture as SiteData
const HAIKU_MODEL = 'claude-haiku-5-5'

async function mountHome(siteData: SiteData = data) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/')
  await router.isReady()
  return mount(HomePage, { global: { plugins: [router], provide: { siteData } } })
}

const statValues = (wrapper: Awaited<ReturnType<typeof mountHome>>) =>
  wrapper.findAll('[data-testid="stat-card"] .stat-card__value').map((value) => value.text())

describe('HomePage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('shows the pitch, the stats, the latest run and the capture date', async () => {
    const wrapper = await mountHome()
    expect(wrapper.find('h1').text()).toBe(en.home.pitch)
    expect(statValues(wrapper)).toEqual(['8', formatUsd(0.65 / 6, 'en'), formatShare(0.25, 'en')])
    const runs = wrapper.findAll('[data-testid="run-summary"]')
    expect(runs).toHaveLength(1)
    expect(runs[0]?.attributes('href')).toContain('/runs/9008-1')
    expect(wrapper.find('[data-testid="captured-at"]').isVisible()).toBe(true)
    expect(wrapper.find('[data-testid="no-production-runs"]').exists()).toBe(false)
  })

  it('links to the runs page and to the sandbox repository', async () => {
    const wrapper = await mountHome()
    const links = wrapper.findAll('a')
    const seeRuns = links.find((a) => a.text() === en.home.seeRuns)
    const github = links.find((a) => a.text() === en.home.viewOnGitHub)
    expect(seeRuns?.attributes('href')).toBe('#/runs')
    expect(github?.attributes('href')).toBe(SANDBOX_REPO_URL)
  })

  it('shows dashes and no latest run when there are no runs', async () => {
    const wrapper = await mountHome({ ...data, runs: [] })
    expect(statValues(wrapper)).toEqual(['-', '-', '-'])
    expect(wrapper.find('[data-testid="no-production-runs"]').isVisible()).toBe(true)
    expect(wrapper.find('[data-testid="run-summary"]').exists()).toBe(false)
  })

  it('shows dashes but the latest run when only dry runs on another model exist', async () => {
    const haikuOnly = data.runs.filter((run) => run.model === HAIKU_MODEL)
    const wrapper = await mountHome({ ...data, runs: haikuOnly })
    expect(statValues(wrapper)).toEqual(['-', '-', '-'])
    expect(wrapper.find('[data-testid="no-production-runs"]').isVisible()).toBe(true)
    expect(wrapper.findAll('[data-testid="run-summary"]')).toHaveLength(1)
  })

  it('switches to the Portuguese copy with the locale', async () => {
    const wrapper = await mountHome()
    useLocale().setLocale('pt')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('h1').text()).toBe(pt.home.pitch)
  })

  it('keeps the headline short enough to read on a phone in both languages', () => {
    for (const pitch of [en.home.pitch, pt.home.pitch]) {
      expect(pitch.length).toBeLessThanOrEqual(80)
    }
    expect(en.home.pitch).toContain('AI')
    expect(pt.home.pitch).toContain('IA')
  })
})
