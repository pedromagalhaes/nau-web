import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useSectionStage } from '@pedromagalhaes/nau-lib-core'
import { stubIntersectionObserver, stubMatchMedia } from './browserStubs'

function host() {
  let stage!: ReturnType<typeof useSectionStage>
  const Host = defineComponent({
    setup() {
      const el = ref<HTMLElement | null>(null)
      stage = useSectionStage(el)
      return () => h('section', { ref: el })
    },
  })
  const wrapper = mount(Host)
  return { wrapper, stage }
}

describe('useSectionStage', () => {
  let io: ReturnType<typeof stubIntersectionObserver>

  beforeEach(() => {
    vi.useFakeTimers()
    io = stubIntersectionObserver()
    stubMatchMedia(false)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('becomes active on intersection and inactive on exit', () => {
    const { stage } = host()
    expect(stage.active.value).toBe(false)
    io.trigger(true)
    expect(stage.active.value).toBe(true)
    io.trigger(false)
    expect(stage.active.value).toBe(false)
  })

  it('runs later only while active', () => {
    const { stage } = host()
    const fn = vi.fn<() => void>()
    stage.later(fn, 500)
    vi.advanceTimersByTime(600)
    expect(fn).not.toHaveBeenCalled()
    io.trigger(true)
    stage.later(fn, 500)
    vi.advanceTimersByTime(499)
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(fn).toHaveBeenCalledOnce()
  })

  it('clears pending timers when the section is left', () => {
    const { stage } = host()
    const fn = vi.fn<() => void>()
    io.trigger(true)
    stage.later(fn, 500)
    io.trigger(false)
    vi.advanceTimersByTime(1000)
    expect(fn).not.toHaveBeenCalled()
  })

  it('disconnects and clears timers on unmount', () => {
    const { wrapper, stage } = host()
    const fn = vi.fn<() => void>()
    io.trigger(true)
    stage.later(fn, 500)
    wrapper.unmount()
    vi.advanceTimersByTime(1000)
    expect(fn).not.toHaveBeenCalled()
    expect(io.observers[0]?.disconnect).toHaveBeenCalled()
  })

  it('runs later at once under reduced motion', () => {
    stubMatchMedia(true)
    const { stage } = host()
    const fn = vi.fn<() => void>()
    io.trigger(true)
    stage.later(fn, 500)
    expect(fn).toHaveBeenCalledOnce()
  })

  it('is active when IntersectionObserver is unavailable', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { stage } = host()
    expect(stage.active.value).toBe(true)
  })
})
