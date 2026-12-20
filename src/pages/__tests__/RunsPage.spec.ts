import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import RunsPage from '../RunsPage.vue'
import fixture from '@/data/fixture.json'
import en from '@/i18n/en.json'
import type { SiteData } from '@/data/types'
import { routes } from '@/router'
import { formatUsd } from '@/data/format'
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

describe('RunsPage', () => {
  afterEach(() => useLocale().setLocale('en'))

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
    expect(cost).toBe(formatUsd(0.12, 'pt'))
    expect(cost).toContain(',12')
  })
})
