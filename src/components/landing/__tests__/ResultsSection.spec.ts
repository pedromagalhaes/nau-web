import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ResultsSection from '../ResultsSection.vue'
import en from '@/i18n/en.json'
import { formatDuration, formatUsd } from '@/data/format'
import { github } from '@/data/types'
import { stubMatchMedia } from '@/composables/__tests__/browserStubs'
import { mountSection } from './sectionTestUtils'

const finals = (wrapper: ReturnType<typeof mountSection>) =>
  wrapper.findAll('[data-testid="count-final"]').map((node) => node.text())

describe('ResultsSection', () => {
  beforeEach(() => stubMatchMedia(true))
  afterEach(() => vi.unstubAllGlobals())

  it('shows four numbers of the featured run', () => {
    expect(finals(mountSection(ResultsSection))).toEqual([
      formatUsd(0.00963026, 'en'),
      formatDuration(39571, 'en'),
      '6/6',
      '15',
    ])
  })

  it('links to the real PR, all runs and the code', () => {
    const wrapper = mountSection(ResultsSection)
    expect(wrapper.find('[data-testid="real-pr"]').attributes('href')).toBe(
      'https://github.com/pedromagalhaes/nau-web/pull/4',
    )
    expect(wrapper.find('[data-testid="all-runs"]').attributes('href')).toBe('#/runs')
    expect(wrapper.find('[data-testid="code"]').attributes('href')).toBe(
      github('ai-delivery-sandbox'),
    )
  })

  it('says what is fictional and what is real', () => {
    expect(mountSection(ResultsSection).text()).toContain(en.landing.results.honesty)
  })

  it('shows - and hides the PR link without a run', () => {
    const wrapper = mountSection(ResultsSection, { run: null })
    expect(finals(wrapper)).toEqual(['-', '-', '-', '-'])
    expect(wrapper.find('[data-testid="real-pr"]').exists()).toBe(false)
  })
})
