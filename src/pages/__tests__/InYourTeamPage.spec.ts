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

  it('points the missing pieces to the security page', () => {
    const link = mountPage().find('[data-testid="not-yet"] a')
    expect(link.attributes('href')).toBe('/security')
  })

  it('ends with LinkedIn', () => {
    const link = mountPage().find('[data-testid="contact"]')
    expect(link.attributes('href')).toBe(LINKEDIN)
    expect(link.attributes('rel')).toBe('noopener')
  })
})
