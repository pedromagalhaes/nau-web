import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BoxSection from '../BoxSection.vue'
import en from '@/i18n/en.json'
import { formatShare, formatUsd } from '@/data/format'
import { stubMatchMedia } from '@/composables/__tests__/browserStubs'
import { mountSection } from './sectionTestUtils'

describe('BoxSection', () => {
  beforeEach(() => stubMatchMedia(true))
  afterEach(() => vi.unstubAllGlobals())

  it('shows the four layers in order and lights them when active', () => {
    const layers = mountSection(BoxSection).findAll('[data-testid="box-layer"]')
    const l = en.landing.box.layers
    expect(layers.map((layer) => layer.find('b').text())).toEqual([
      l.container.name,
      l.network.name,
      l.proxy.name,
      l.patch.name,
    ])
    expect(layers.every((layer) => layer.classes().includes('is-on'))).toBe(true)
  })

  it('measures the run cost against the USD 1 cap', () => {
    const wrapper = mountSection(BoxSection)
    expect(wrapper.find('[data-testid="count-final"]').text()).toBe(formatUsd(0.00963026, 'en'))
    expect(wrapper.find('[data-testid="box-meter"]').text()).toContain(formatUsd(1, 'en'))
    expect(wrapper.find('[data-testid="box-share"]').text()).toBe(
      en.landing.box.shareBelow.replace('{share}', formatShare(0.01, 'en')),
    )
  })

  it('shows - and an empty meter without a cost', () => {
    const wrapper = mountSection(BoxSection, { run: null })
    expect(wrapper.find('[data-testid="count-final"]').text()).toBe('-')
    expect(wrapper.find('[data-testid="box-meter-bar"]').attributes('style')).toContain('0%')
    expect(wrapper.find('[data-testid="box-share"]').exists()).toBe(false)
  })
})
