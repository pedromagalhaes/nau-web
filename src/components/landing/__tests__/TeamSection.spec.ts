import { describe, expect, it } from 'vitest'
import TeamSection from '../TeamSection.vue'
import en from '@/i18n/en.json'
import { mountSection } from './sectionTestUtils'

describe('TeamSection', () => {
  it('says what it takes and links to the In your team page', () => {
    const wrapper = mountSection(TeamSection)
    expect(wrapper.text()).toContain(en.landing.team.text)
    expect(wrapper.find('a').attributes('href')).toBe('/in-your-team')
  })
})
