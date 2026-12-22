import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import InYourTeamPage from '../InYourTeamPage.vue'
import fixture from '@/data/fixture.json'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import { formatUsd } from '@/data/format'
import { LINKEDIN, type SiteData } from '@/data/types'
import { routes } from '@/router'
import { useLocale } from '@/composables/useLocale'

const data = fixture as SiteData

function mountPage(siteData: SiteData = data) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  return mount(InYourTeamPage, { global: { plugins: [router], provide: { siteData } } })
}

describe('InYourTeamPage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('shows the three repositories', () => {
    const text = mountPage().find('[data-testid="repos"]').text()
    for (const repo of ['nau-web', 'nau-lib-ui', 'nau-lib-core']) expect(text).toContain(repo)
  })
  it('links the repositories block to the packages page', () => {
    const repos = mountPage().find('[data-testid="repos"]')
    expect(repos.find('a').exists()).toBe(false)
    expect(repos.text()).toContain(en.pipeline.reposNotYet)
  })
  it('answers what it would take, section by section', () => {
    const wrapper = mountPage()
    expect(wrapper.find('.band h1').text()).toBe(en.team.title)
    for (const id of ['needs', 'member', 'human', 'cost', 'not-yet']) {
      expect(wrapper.find(`[data-testid="${id}"] h2`).exists()).toBe(true)
    }
  })

  it('says a person moves the ticket and the owner starts the run by hand', () => {
    const member = mountPage().find('[data-testid="member"]').text()
    expect(member).toContain('Ready for AI')
    expect(member).toContain('by hand')
    expect(pt.team.member.text).toContain('à mão')
  })

  it('shows the average real cost, the cap and that runner minutes are extra', () => {
    const cost = mountPage().find('[data-testid="cost"]')
    const values = cost.findAll('dd').map((dd) => dd.text())
    expect(values).toEqual([formatUsd(0.00963026, 'en'), formatUsd(1, 'en')])
    expect(values[0]).toBe('$0.01')
    expect(cost.text()).toContain(en.team.cost.runner)
    expect(en.team.cost.cap).toBe('budget per run')
  })

  it('shows a dash for the cost without real runs', () => {
    const demoOnly = { ...data, runs: data.runs.filter((run) => run.demo) }
    const first = mountPage(demoOnly).find('[data-testid="cost"] dd')
    expect(first.text()).toBe(en.common.notRecorded)
  })

  it('keeps the limitations self-contained', () => {
    const link = mountPage().find('[data-testid="not-yet"] a')
    expect(link.exists()).toBe(false)
  })

  it('tracks requirements across locales and resets the checklist', async () => {
    const wrapper = mountPage()
    const needs = wrapper.get('[data-testid="needs"]')
    const reset = needs.get('button')
    expect(reset.attributes('disabled')).toBeDefined()
    for (const box of needs.findAll('input')) await box.setValue(true)
    expect(needs.get('[role="status"]').text()).toBe('4 of 4 checked')
    useLocale().setLocale('pt')
    await wrapper.vm.$nextTick()
    expect(needs.get('[role="status"]').text()).toBe('4 de 4 assinalados')
    await reset.trigger('click')
    expect(needs.findAll(':checked')).toHaveLength(0)
  })

  it('estimates from the unrounded average and separates the budget', async () => {
    const wrapper = mountPage()
    await wrapper.get('input[type="range"]').setValue('100')
    expect(wrapper.get('[data-testid="estimate"]').text()).toBe('$0.96')
    expect(wrapper.get('output').text()).toContain('$100.00')
    const empty = mountPage({ ...data, runs: [] })
    expect(empty.get('[data-testid="estimate"]').text()).toBe(en.common.notRecorded)
  })

  it('ends with LinkedIn', () => {
    const link = mountPage().find('[data-testid="contact"]')
    expect(link.attributes('href')).toBe(LINKEDIN)
    expect(link.attributes('rel')).toBe('noopener')
  })
})

it('adds team time and fixed costs to model usage only with complete non-negative inputs', async () => {
  const wrapper = mountPage()
  const monthly = wrapper.get('.monthly')
  const total = monthly.get('[role="status"]')
  expect(total.text()).toContain(en.team.cost.pending)
  await monthly.get('[name=fixed]').setValue('20')
  await monthly.get('[name=hours]').setValue('2')
  await monthly.get('[name=rate]').setValue('30')
  expect(total.text()).toContain('$80.10')
  await wrapper.get('input[type=range]').setValue(100)
  expect(total.text()).toContain('$80.96')
  await monthly.get('[name=hours]').setValue('-1')
  expect(total.text()).toContain(en.team.cost.pending)
})
