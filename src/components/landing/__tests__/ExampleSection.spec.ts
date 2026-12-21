import { describe, expect, it } from 'vitest'
import ExampleSection from '../ExampleSection.vue'
import en from '@/i18n/en.json'
import { formatDuration } from '@/data/format'
import { mountSection, nau4 } from './sectionTestUtils'

const steps = (run = nau4 as typeof nau4 | null) =>
  mountSection(ExampleSection, { run }).findAll('[data-testid="example-step"]')

describe('ExampleSection', () => {
  it('tells NAU-4 in six steps with their real values', () => {
    const values = steps().map((step) => step.find('strong').text())
    expect(values).toEqual([
      'NAU-4',
      en.landing.example.approved,
      formatDuration(nau4.durationMs, 'en'),
      'R1',
      '6/6',
      `#4 · ${en.run.prState.merged}`,
    ])
  })

  it('links to the run page', () => {
    const link = mountSection(ExampleSection).find('[data-testid="example-link"]')
    expect(link.attributes('href')).toBe('/runs/50839273707-1')
  })

  it('shows dashes and no link without a run', () => {
    const wrapper = mountSection(ExampleSection, { run: null })
    const values = wrapper.findAll('[data-testid="example-step"] strong').map((v) => v.text())
    expect(values).toEqual(['-', '-', '-', '-', '-', '-'])
    expect(wrapper.find('[data-testid="example-link"]').exists()).toBe(false)
  })
})
