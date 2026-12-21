import { describe, expect, it } from 'vitest'
import ReposSection from '../ReposSection.vue'
import en from '@/i18n/en.json'
import { mountSection } from './sectionTestUtils'

describe('ReposSection', () => {
  it('shows both libraries feeding the site', () => {
    const names = mountSection(ReposSection)
      .findAll('[data-testid="repo-node"] b')
      .map((node) => node.text())
    expect(names).toEqual(['nau-lib-ui', 'nau-lib-core', 'nau-web'])
  })

  it('marks the libraries as not yet exercised by a real ticket', () => {
    expect(mountSection(ReposSection).find('.landing-tag--planned').text()).toBe(
      en.landing.repos.notYet,
    )
  })

  it('lights the release path in order', () => {
    const delays: number[] = []
    const wrapper = mountSection(ReposSection, {
      later: (fn, ms) => {
        delays.push(ms)
        fn()
      },
    })
    expect(delays).toHaveLength(3)
    expect(wrapper.findAll('[data-testid="repo-hop"].is-on')).toHaveLength(3)
  })
})
