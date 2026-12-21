import { describe, expect, it } from 'vitest'
import ClosingSection from '../ClosingSection.vue'
import en from '@/i18n/en.json'
import { LINKEDIN, SANDBOX, github } from '@/data/types'
import { mountSection } from './sectionTestUtils'

describe('ClosingSection', () => {
  it('ends with the code and LinkedIn', () => {
    const links = mountSection(ClosingSection).findAll('a')
    expect(links.map((a) => [a.text(), a.attributes('href'), a.attributes('rel')])).toEqual([
      [en.landing.closing.code, github(SANDBOX), 'noopener'],
      [en.landing.closing.linkedin, LINKEDIN, 'noopener'],
    ])
  })

  it('keeps the honesty line', () => {
    expect(mountSection(ClosingSection).text()).toContain(en.landing.closing.honesty)
  })
})
