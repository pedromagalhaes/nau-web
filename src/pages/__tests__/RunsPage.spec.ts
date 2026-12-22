import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import RunsPage from '../RunsPage.vue'
import fixture from '@/data/fixture.json'
import { siteData as preview } from '@/data'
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

  it('mentions examples only when the table has some', async () => {
    const withExamples = await mountRuns()
    expect(withExamples.find('[data-testid="stats-note"]').text()).toBe(en.runs.statsNote)
    const realOnly = await mountRuns({ ...data, runs: data.runs.filter((run) => !run.demo) })
    expect(realOnly.find('[data-testid="stats-note"]').exists()).toBe(false)
  })

  it('colours the merged share and the latest outcome', async () => {
    const wrapper = await mountRuns()
    const merged = wrapper.findAll('[data-testid="stat-card"]')[2]!
    expect(merged.attributes('data-tone')).toBe('success')
    const latest = wrapper.find('[data-testid="latest-run"] [data-testid="status-label"]')
    expect([latest.text(), latest.attributes('data-tone')]).toEqual([
      en.runs.outcomes.pr,
      'success',
    ])
  })

  it('opens with a band of real-run numbers', async () => {
    const wrapper = await mountRuns()
    expect(wrapper.find('.band h1').text()).toBe(en.runs.title)
    expect(statValues(wrapper)).toEqual(['1', formatUsd(0.00963026, 'en'), formatShare(1, 'en')])
    expect(wrapper.find('[data-testid="no-real-runs"]').exists()).toBe(false)
  })

  it('shows dashes and a note when no real runs exist', async () => {
    const demoOnly = data.runs.filter((run) => run.demo)
    const wrapper = await mountRuns({ ...data, runs: demoOnly })
    expect(statValues(wrapper)).toEqual(['-', '-', '-'])
    expect(wrapper.find('[data-testid="no-real-runs"]').text()).toBe(en.runs.noRealRuns)
    expect(wrapper.find('[data-testid="latest-run"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="models"]').exists()).toBe(false)
  })

  it('names the models behind the real runs', async () => {
    const wrapper = await mountRuns(preview)
    expect(wrapper.find('[data-testid="models"]').text()).toBe('Model: claude-haiku-5-5')
  })

  it('highlights the newest real run, not a newer demo run', async () => {
    expect(preview.runs[0]?.demo).toBe(true)
    const wrapper = await mountRuns(preview)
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
