import { describe, expect, it } from 'vitest'
import InputSection from '../InputSection.vue'
import en from '@/i18n/en.json'
import { mountSection } from './sectionTestUtils'

describe('InputSection', () => {
  it('shows four tickets, only the featured one marked real', () => {
    const wrapper = mountSection(InputSection)
    expect(wrapper.findAll('[data-testid="ticket"]')).toHaveLength(4)
    expect(wrapper.findAll('.landing-tag--real')).toHaveLength(1)
    const examples = wrapper
      .findAll('.landing-tag')
      .filter((tag) => tag.text() === en.landing.common.example)
    expect(examples).toHaveLength(3)
  })

  it('sends the tickets to nau-web, nau-lib-core, nau-lib-ui and Not sure', () => {
    const repos = mountSection(InputSection)
      .findAll('[data-testid="ticket-repo"]')
      .map((node) => node.text())
    expect(repos).toEqual(['nau-web', 'nau-lib-core', 'nau-lib-ui', en.landing.input.notSure])
  })

  it('marks Not sure as planned and names the five fields', () => {
    const wrapper = mountSection(InputSection)
    const planned = wrapper.find('.landing-tag--planned').text()
    expect(planned).toContain(en.landing.input.notSure)
    expect(planned).toContain(en.landing.common.planned)
    expect(wrapper.text()).toContain(en.landing.input.fields)
  })

  it('shows - for the featured ticket without a run', () => {
    const wrapper = mountSection(InputSection, { run: null })
    expect(wrapper.find('[data-testid="ticket"]').text()).toContain('-')
    expect(wrapper.find('[data-testid="ticket-repo"]').text()).toBe('-')
  })
})
