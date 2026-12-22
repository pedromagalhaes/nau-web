import { describe, expect, it } from 'vitest'
import HeroSection from '../HeroSection.vue'
import en from '@/i18n/en.json'
import { formatDuration, formatUsd } from '@/data/format'
import { mountSection } from './sectionTestUtils'

describe('HeroSection', () => {
  it('leads with the isolation headline', () => {
    expect(mountSection(HeroSection).find('h1').text()).toBe(en.landing.hero.title)
  })

  it('shows the tools the agent works with', () => {
    expect(mountSection(HeroSection).findAll('[data-testid="tool"]')).toHaveLength(3)
  })

  it('shows the four barriers around the agent', () => {
    const barriers = mountSection(HeroSection)
      .findAll('[data-testid="barrier"]')
      .map((node) => node.text())
    const b = en.landing.hero.barriers
    expect(barriers).toEqual([
      b.internet,
      b.secrets,
      b.budget.replace('{usd}', formatUsd(1, 'en')),
      b.time.replace('{time}', formatDuration(15 * 60_000, 'en')),
    ])
  })

  it('lights the barriers when active and not before', () => {
    const lit = (active: boolean) =>
      mountSection(HeroSection, { active }).findAll('[data-testid="barrier"].is-on').length
    expect(lit(true)).toBe(4)
    expect(lit(false)).toBe(0)
  })

  it('links How it works to the pipeline page', () => {
    const link = mountSection(HeroSection).find('[data-testid="how-it-works"]')
    expect(link.text()).toBe(en.landing.hero.howItWorks)
    expect(link.attributes('href')).toBe('/pipeline')
  })

  it('links See the real PR to the run PR', () => {
    expect(mountSection(HeroSection).find('[data-testid="real-pr"]').attributes('href')).toBe(
      'https://github.com/pedromagalhaes/nau-web/pull/4',
    )
  })

  it('hides the PR link without a featured run', () => {
    const wrapper = mountSection(HeroSection, { run: null })
    expect(wrapper.find('[data-testid="real-pr"]').exists()).toBe(false)
    expect(wrapper.html()).not.toMatch(/NaN|undefined/)
  })
})
