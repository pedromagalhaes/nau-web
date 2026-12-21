import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'
import LandingSection from '../LandingSection.vue'
import { stubIntersectionObserver, stubMatchMedia } from '@/composables/__tests__/browserStubs'

describe('LandingSection', () => {
  let io: ReturnType<typeof stubIntersectionObserver>
  beforeEach(() => {
    io = stubIntersectionObserver()
    stubMatchMedia(false)
  })
  afterEach(() => vi.unstubAllGlobals())

  const props = { id: 's-proofs', tone: 'proofs' as const, label: 'Input' }

  it('renders id, tone and label', () => {
    const section = mount(LandingSection, { props }).find('section')
    expect(section.attributes('id')).toBe('s-proofs')
    expect(section.attributes('data-tone')).toBe('proofs')
    expect(section.attributes('aria-label')).toBe('Input')
  })

  it('passes active to the slot', async () => {
    const wrapper = mount(LandingSection, {
      props,
      slots: { default: ({ active }: { active: boolean }) => h('p', String(active)) },
    })
    expect(wrapper.find('p').text()).toBe('false')
    io.trigger(true)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('p').text()).toBe('true')
    expect(wrapper.find('section').classes()).toContain('is-active')
  })
})
