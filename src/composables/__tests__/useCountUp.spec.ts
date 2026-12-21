import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref, type Ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useCountUp } from '../useCountUp'
import { stubAnimationFrames, stubMatchMedia } from './browserStubs'

function host(target: Ref<number | null>, active: Ref<boolean>) {
  let value!: Ref<number | null>
  mount(
    defineComponent({
      setup() {
        value = useCountUp(target, active, 1000)
        return () => h('span')
      },
    }),
  )
  return value
}

describe('useCountUp', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    stubAnimationFrames()
    stubMatchMedia(false)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('is 0 while inactive and reaches the target when active', async () => {
    const active = ref(false)
    const value = host(ref(42), active)
    expect(value.value).toBe(0)
    active.value = true
    await nextTick()
    vi.advanceTimersByTime(500)
    expect(value.value).toBeGreaterThan(0)
    expect(value.value).toBeLessThan(42)
    vi.advanceTimersByTime(600)
    expect(value.value).toBe(42)
  })

  it('keeps a null target null', async () => {
    const active = ref(true)
    const value = host(ref<number | null>(null), active)
    vi.advanceTimersByTime(1100)
    expect(value.value).toBeNull()
  })

  it('resets to 0 when inactive again', async () => {
    const active = ref(true)
    const value = host(ref(42), active)
    vi.advanceTimersByTime(1100)
    expect(value.value).toBe(42)
    active.value = false
    await nextTick()
    expect(value.value).toBe(0)
  })

  it('returns the target at once under reduced motion', () => {
    stubMatchMedia(true)
    const value = host(ref(42), ref(false))
    expect(value.value).toBe(42)
  })
})
