import { describe, expect, it } from 'vitest'
import KeysSection from '../KeysSection.vue'
import en from '@/i18n/en.json'
import { mountSection } from './sectionTestUtils'

describe('KeysSection', () => {
  const rows = () => mountSection(KeysSection).findAll('[data-testid="key-job"]')

  it('lists the five jobs in order', () => {
    const j = en.landing.keys.jobs
    expect(rows().map((row) => row.find('th').text())).toEqual([
      j.access.name,
      j.agent.name,
      j.gate.name,
      j.checks.name,
      j.publish.name,
    ])
  })

  it('never pairs agent code with a credential', () => {
    const k = en.landing.keys
    const runsCode = rows().map((row) => row.attributes('data-runs-code') === 'true')
    expect(runsCode).toEqual([false, true, false, true, false])
    for (const row of rows().filter((row) => row.attributes('data-runs-code') === 'true')) {
      expect(row.find('[data-testid="key-credential"]').text()).toBe(k.jobs.agent.credential)
    }
  })

  it('says each approval works once', () => {
    expect(mountSection(KeysSection).text()).toContain(en.landing.keys.lead)
  })
})
