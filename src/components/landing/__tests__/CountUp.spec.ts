import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import CountUp from '../CountUp.vue'
import { formatUsd } from '@/data/format'
import { stubAnimationFrames, stubMatchMedia } from '@/composables/__tests__/browserStubs'

const usd = (n: number) => formatUsd(n, 'en')

describe('CountUp', () => {
  beforeEach(() => {
    stubAnimationFrames()
    stubMatchMedia(false)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the final value in the screen-reader text', () => {
    const wrapper = mount(CountUp, { props: { value: 0.00963026, active: false, format: usd } })
    expect(wrapper.find('[data-testid="count-final"]').text()).toBe(usd(0.00963026))
    expect(wrapper.find('[aria-hidden="true"]').text()).toBe(usd(0))
  })

  it('renders - in both spans for a null value', () => {
    const wrapper = mount(CountUp, { props: { value: null, active: true, format: usd } })
    expect(wrapper.find('[data-testid="count-final"]').text()).toBe('-')
    expect(wrapper.find('[aria-hidden="true"]').text()).toBe('-')
  })
})
