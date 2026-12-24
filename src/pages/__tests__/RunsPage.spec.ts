import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import HomePage from '../HomePage.vue'
import RunsPage from '../RunsPage.vue'
import fixture from '@/data/fixture.json'
import { siteData as preview } from '@/data'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import type { SiteData } from '@/data/types'
import { routes } from '@/router'
import { formatUsd } from '@/data/format'
import { useLocale } from '@/composables/useLocale'

const data = fixture as SiteData

async function mountRuns(siteData: SiteData = data) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/runs')
  await router.isReady()
  return mount(RunsPage, {
    attachTo: document.body,
    global: { plugins: [router], provide: { siteData } },
  })
}

async function mountHome(siteData: SiteData = data) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/')
  await router.isReady()
  return mount(HomePage, {
    attachTo: document.body,
    global: { plugins: [router], provide: { siteData } },
  })
}

const rowCount = (wrapper: Awaited<ReturnType<typeof mountRuns>>) =>
  wrapper.findAll('tbody tr').length

describe('RunsPage', () => {
  afterEach(() => {
    useLocale().setLocale('en')
    document.body.innerHTML = ''
  })

  it('starts directly with the run history and filters', async () => {
    const wrapper = await mountRuns()
    expect(wrapper.get('h1').text()).toBe(en.runs.history)
    expect(
      wrapper
        .find('.band, .overview, [data-testid="latest-run"], [data-testid="stat-card"]')
        .exists(),
    ).toBe(false)
    expect(wrapper.get('[role="status"]').text()).toBe(data.runs.length + ' of ' + data.runs.length)
    expect(rowCount(wrapper)).toBe(data.runs.length)
  })

  it.each([true, false])('hides the scope selector with only demo=%s rows', async (demo) => {
    const runs = data.runs.filter((run) => run.demo === demo)
    const wrapper = await mountRuns({ ...data, runs })
    expect(wrapper.find('.scope').exists()).toBe(false)
    expect(rowCount(wrapper)).toBe(runs.length)
  })

  it('keeps the real ticket accessible within mixed history', async () => {
    const wrapper = await mountRuns(preview)
    expect(
      wrapper
        .find(
          'tbody a[href="https://github.com/pedromagalhaes/ai-delivery-sandbox/actions/runs/50839273707"]',
        )
        .exists(),
    ).toBe(true)
  })

  it.each([
    { locale: 'en', empty: en.runs.empty, clearFilters: en.runs.clearFilters },
    { locale: 'pt', empty: pt.runs.empty, clearFilters: pt.runs.clearFilters },
  ] as const)(
    'shows the empty message and restores every row in $locale',
    async ({ locale, empty, clearFilters }) => {
      useLocale().setLocale(locale)
      const wrapper = await mountRuns()
      expect(rowCount(wrapper)).toBe(data.runs.length)
      expect(wrapper.find('.runs__empty').exists()).toBe(false)

      await wrapper.find('[data-testid="filter-outcome"]').setValue('needs_info')
      await wrapper.find('[data-testid="filter-model"]').setValue('claude-haiku-5-5')
      await wrapper.find('[data-testid="filter-target-repo"]').setValue('nau-lib-ui')
      expect(rowCount(wrapper)).toBe(0)
      expect(wrapper.get('.runs__empty').text()).toBe(empty)
      expect(wrapper.find('.cost-summary').exists()).toBe(false)

      const clear = wrapper.get('.run-filters__clear')
      expect(clear.text()).toBe(clearFilters)
      await clear.trigger('click')
      expect(rowCount(wrapper)).toBe(data.runs.length)
      expect(wrapper.find('.runs__empty').exists()).toBe(false)
      expect(wrapper.text()).not.toContain(empty)
    },
  )

  it.each([
    {
      locale: 'en',
      title: 'Cost summary',
      total: 'Total known cost',
      average: 'Average known cost',
      coverage: 'Visible runs with a recorded cost · 2 of 3',
    },
    {
      locale: 'pt',
      title: 'Resumo de custos',
      total: 'Custo conhecido total',
      average: 'Custo médio conhecido',
      coverage: 'Execuções visíveis com custo registado · 2 de 3',
    },
  ] as const)(
    'summarises visible costs in $locale',
    async ({ locale, title, total, average, coverage }) => {
      useLocale().setLocale(locale)
      const runs = [
        {
          ...data.runs[0]!,
          id: 'cost-1',
          costUsd: 0.1,
          issue: { ...data.runs[0]!.issue, title: 'Alpha cost' },
        },
        {
          ...data.runs[1]!,
          id: 'cost-2',
          costUsd: 0.3,
          issue: { ...data.runs[1]!.issue, title: 'Beta cost' },
        },
        {
          ...data.runs[2]!,
          id: 'cost-3',
          costUsd: null,
          issue: { ...data.runs[2]!.issue, title: 'Gamma no cost' },
        },
      ]
      const wrapper = await mountRuns({ ...data, runs })
      const summary = wrapper.get('.cost-summary')
      expect(summary.attributes('aria-label')).toBe(title)
      expect(summary.text()).toContain(total)
      expect(summary.text()).toContain(average)
      expect(summary.text()).toContain(formatUsd(0.4, locale))
      expect(summary.text()).toContain(formatUsd(0.2, locale))
      expect(summary.text()).toContain(coverage)

      await wrapper.get('[type="search"]').setValue('Alpha')
      expect(wrapper.get('.cost-summary').text()).toContain(formatUsd(0.1, locale))
      expect(wrapper.get('.cost-summary p').text()).toBe(
        coverage.replace('2', '1').replace('3', '1'),
      )

      await wrapper.get('.run-filters__clear').trigger('click')
      expect(wrapper.get('.cost-summary').text()).toContain(formatUsd(0.4, locale))
    },
  )

  it.each(['en', 'pt'] as const)('distinguishes zero from missing costs in %s', async (locale) => {
    useLocale().setLocale(locale)
    const runs = [
      { ...data.runs[0]!, costUsd: 0, issue: { ...data.runs[0]!.issue, title: 'Free run' } },
      { ...data.runs[1]!, costUsd: null, issue: { ...data.runs[1]!.issue, title: 'Unknown run' } },
    ]
    const wrapper = await mountRuns({ ...data, runs })
    const amounts = () => wrapper.findAll('.cost-summary strong').map((el) => el.text())
    const zero = formatUsd(0, locale)
    expect(amounts()).toEqual([zero, zero])
    expect(wrapper.get('.cost-summary p').text()).toContain(locale === 'pt' ? '1 de 2' : '1 of 2')
    await wrapper.get('[type="search"]').setValue('Unknown run')
    expect(amounts()).toEqual(['-', '-'])
    expect(wrapper.get('.cost-summary p').text()).toContain(locale === 'pt' ? '0 de 1' : '0 of 1')
  })

  it('formats costs with a comma decimal in pt', async () => {
    useLocale().setLocale('pt')
    const wrapper = await mountRuns()
    const cost = wrapper.find('tbody tr [data-testid="cost"]').text()
    expect(cost).toBe(formatUsd(0.00963026, 'pt'))
    expect(cost).toMatch(/^0,\d+/)
  })

  it('lists unique repositories alphabetically in the target filter', async () => {
    const wrapper = await mountRuns()
    const options = wrapper
      .find('[data-testid="filter-target-repo"]')
      .findAll('option')
      .map((option) => option.text())
    expect(options).toEqual(['All', ...[...new Set(data.runs.map((run) => run.targetRepo))].sort()])
  })
})

it('combines record type, ticket search and reset and updates the result count', async () => {
  const wrapper = await mountRuns()
  const scopes = wrapper.findAll('.scope button')
  await scopes[2]!.trigger('click')
  expect(rowCount(wrapper)).toBe(data.runs.filter((run) => run.demo).length)
  await scopes[1]!.trigger('click')
  await wrapper.get('[type="search"]').setValue(' nau-4 ')
  expect(rowCount(wrapper)).toBe(1)
  expect(wrapper.get('[role="status"]').text()).toBe('1 of ' + data.runs.length)
  await wrapper.get('.run-filters__clear').trigger('click')
  expect(rowCount(wrapper)).toBe(data.runs.length)
  expect(scopes[0]!.attributes('aria-pressed')).toBe('true')
  await wrapper.get('[type="search"]').setValue('NAU-WEB')
  expect(rowCount(wrapper)).toBe(data.runs.filter((run) => run.targetRepo === 'nau-web').length)
})

it('focuses search when pressing / on runs history', async () => {
  const wrapper = await mountRuns()
  const search = wrapper.get('[type="search"]').element as HTMLInputElement
  expect(document.activeElement).not.toBe(search)

  window.dispatchEvent(new KeyboardEvent('keydown', { key: '/' }))
  expect(document.activeElement).toBe(search)
})

it('does not hijack typing when / is pressed inside an input', async () => {
  const wrapper = await mountRuns()
  const search = wrapper.get('[type="search"]')
  await search.trigger('focus')

  const event = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true })
  search.element.dispatchEvent(event)

  expect(event.defaultPrevented).toBe(false)
  expect((document.activeElement as HTMLElement | null)?.dataset.testid).toBe('search')
})

it('does nothing outside the runs page', async () => {
  await mountHome()
  const event = new KeyboardEvent('keydown', { key: '/' })
  window.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(false)
})

it('keeps records without a run URL readable without a link or details', async () => {
  const run = { ...data.runs[0]!, runUrl: null }
  const wrapper = await mountRuns({ ...data, runs: [run] })
  expect(wrapper.get('tbody').text()).toContain(run.issue.title)
  expect(wrapper.find('tbody a, [data-testid="run-details"]').exists()).toBe(false)
})
