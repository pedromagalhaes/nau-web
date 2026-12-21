import { describe, expect, it } from 'vitest'
import ShieldSection from '../ShieldSection.vue'
import en from '@/i18n/en.json'
import { mountSection } from './sectionTestUtils'

describe('ShieldSection', () => {
  it('lists R0 to R3 with their outcome', () => {
    const levels = mountSection(ShieldSection).findAll('[data-testid="risk-level"]')
    expect(levels.map((level) => level.attributes('data-level'))).toEqual(['R0', 'R1', 'R2', 'R3'])
    const o = en.landing.shield.outcomes
    expect(levels.map((level) => level.find('[data-testid="risk-outcome"]').text())).toEqual([
      o.pr,
      o.pr,
      o.draft,
      o.blocked,
    ])
  })

  it('stops the pointer on the run risk', () => {
    const current = mountSection(ShieldSection).find(
      '[data-testid="risk-level"][aria-current="true"]',
    )
    expect(current.attributes('data-level')).toBe('R1')
  })

  it('ticks the run checks by name', () => {
    const checks = mountSection(ShieldSection).findAll('[data-testid="shield-check"]')
    expect(checks.map((check) => check.text())).toEqual([
      'lint',
      'format:check',
      'type-check',
      'test',
      'build-only',
      'test:e2e',
    ])
    expect(checks.every((check) => check.classes().includes('is-on'))).toBe(true)
  })

  it('shows no current level and no checks without a run', () => {
    const wrapper = mountSection(ShieldSection, { run: null })
    expect(wrapper.find('[aria-current="true"]').exists()).toBe(false)
    expect(wrapper.findAll('[data-testid="shield-check"]')).toHaveLength(0)
    expect(wrapper.text()).toContain(en.common.notRecorded)
  })
})
