import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import OutputSection from '../OutputSection.vue'
import en from '@/i18n/en.json'
import { stubMatchMedia } from '@/composables/__tests__/browserStubs'
import { mountSection } from './sectionTestUtils'

describe('OutputSection', () => {
  beforeEach(() => stubMatchMedia(true))
  afterEach(() => vi.unstubAllGlobals())

  it('moves from open to the PR state when active', () => {
    expect(mountSection(OutputSection).find('[data-testid="pr-state"]').text()).toBe(
      en.landing.output.states.merged,
    )
    expect(
      mountSection(OutputSection, { active: false }).find('[data-testid="pr-state"]').text(),
    ).toBe(en.landing.output.states.open)
  })

  it('shows the story PR, the risk label and the checks', () => {
    const wrapper = mountSection(OutputSection)
    expect(wrapper.text()).toContain(en.landing.story.prTitle)
    expect(wrapper.text()).toContain(en.landing.story.branch)
    expect(wrapper.text()).toContain('risk:R1')
    expect(wrapper.find('[data-testid="count-final"]').text()).toBe('6/6')
  })

  it('quotes the headline before and after the ticket', () => {
    const wrapper = mountSection(OutputSection)
    expect(wrapper.find('[data-testid="headline-before"]').text()).toBe(
      en.landing.story.headlineBefore,
    )
    expect(wrapper.find('[data-testid="headline-after"]').text()).toBe(en.home.pitch)
    expect(wrapper.text()).toContain(en.landing.output.note.replace('{key}', 'NAU-4'))
  })

  it('hides the PR link and state without a PR', () => {
    const wrapper = mountSection(OutputSection, { run: null })
    expect(wrapper.find('[data-testid="real-pr"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="pr-state"]').text()).toBe('-')
    expect(wrapper.html()).not.toMatch(/NaN|undefined/)
  })
})
