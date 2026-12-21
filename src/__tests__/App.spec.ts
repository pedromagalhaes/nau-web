import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../App.vue'
import { routes } from '@/router'
import { stubIntersectionObserver, stubMatchMedia } from '@/composables/__tests__/browserStubs'

async function mountAt(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router] } })
  await flushPromises()
  return wrapper
}

describe('App', () => {
  beforeEach(() => {
    stubIntersectionObserver()
    stubMatchMedia(true)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('uses a full-bleed main on the landing only', async () => {
    expect((await mountAt('/')).find('main').classes()).toContain('main--bleed')
    expect((await mountAt('/runs')).find('main').classes()).not.toContain('main--bleed')
  })
})
