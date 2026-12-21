import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import RunsPage from '../RunsPage.vue'
import fixture from '@/data/fixture.json'
import en from '@/i18n/en.json'
import type { SiteData } from '@/data/types'
import { routes } from '@/router'
import { formatShare, formatUsd } from '@/data/format'
import { useLocale } from '@/composables/useLocale'

const data = fixture as SiteData

async function mountRuns(siteData: SiteData = data) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/runs')
  await router.isReady()
  return mount(RunsPage, { global: { plugins: [router], provide: { siteData } } })
}

const rowCount = (wrapper: Awaited<ReturnType<typeof mountRuns>>) =>
  wrapper.findAll('tbody tr').length

const statValues = (wrapper: Awaited<ReturnType<typeof mountRuns>>) =>
  wrapper.findAll('[data-testid="stat-card"] .stat-card__value').map((value) => value.text())

describe('RunsPage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('opens with a band of production-model numbers', async () => {
    const wrapper = await mountRuns()
    expect(wrapper.find('.band h1').text()).toBe(en.runs.title)
    expect(statValues(wrapper)).toEqual(['8', formatUsd(0.65 / 6, 'en'), formatShare(0.25, 'en')])
    expect(wrapper.find('[data-testid="no-production-runs"]').exists()).toBe(false)
  })

  it('shows dashes and a note when no production runs exist', async () => {
    const haikuOnly = data.runs.filter((run) => run.model !== data.productionModel)
    const wrapper = await mountRuns({ ...data, runs: haikuOnly })
    expect(statValues(wrapper)).toEqual(['-', '-', '-'])
    expect(wrapper.find('[data-testid="no-production-runs"]').text()).toBe(en.runs.noProductionRuns)
  })

  it('highlights the latest run above the table', async () => {
    const wrapper = await mountRuns()
    const latest = wrapper.find('[data-testid="latest-run"] [data-testid="run-summary"]')
    expect(latest.attributes('href')).toContain('/runs/50839273707-1')
  })

  it('shows the empty message and restores every row with clear filters', async () => {
    const wrapper = await mountRuns()
    expect(rowCount(wrapper)).toBe(data.runs.length)

    await wrapper.find('[data-testid="filter-outcome"]').setValue('needs_info')
    await wrapper.find('[data-testid="filter-model"]').setValue('claude-haiku-5-5')
    expect(rowCount(wrapper)).toBe(0)
    expect(wrapper.text()).toContain(en.runs.empty)

    const clear = wrapper.findAll('button').find((button) => button.text() === en.runs.clearFilters)
    expect(clear).toBeDefined()
    await clear?.trigger('click')
    expect(rowCount(wrapper)).toBe(data.runs.length)
    expect(wrapper.text()).not.toContain(en.runs.empty)
  })

  it('formats costs with a comma decimal in pt', async () => {
    useLocale().setLocale('pt')
    const wrapper = await mountRuns()
    const cost = wrapper.find('tbody tr [data-testid="cost"]').text()
    expect(cost).toBe(formatUsd(0.00963026, 'pt'))
    expect(cost).toMatch(/^0,\d+/)
  })
})
