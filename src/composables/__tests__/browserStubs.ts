import { vi, type Mock } from 'vitest'

interface FakeObserver {
  callback: IntersectionObserverCallback
  target: Element | null
  disconnect: Mock<() => void>
}

export function stubIntersectionObserver() {
  const observers: FakeObserver[] = []
  class FakeIntersectionObserver {
    record: FakeObserver
    constructor(callback: IntersectionObserverCallback) {
      this.record = { callback, target: null, disconnect: vi.fn<() => void>() }
      observers.push(this.record)
    }
    observe(target: Element) {
      this.record.target = target
    }
    unobserve() {}
    disconnect() {
      this.record.disconnect()
    }
  }
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
  return {
    observers,
    trigger(isIntersecting: boolean, index = observers.length - 1) {
      const record = observers[index]
      if (!record) throw new Error('no observer')
      const entry = { isIntersecting, target: record.target } as IntersectionObserverEntry
      record.callback([entry], {} as IntersectionObserver)
    },
  }
}

export function stubMatchMedia(reducedMotion: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? reducedMotion : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

export function stubAnimationFrames() {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    setTimeout(() => callback(Date.now()), 16),
  )
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id))
}
