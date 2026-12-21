import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import NotFoundPage from '../NotFoundPage.vue'
import en from '@/i18n/en.json'
import { routes } from '@/router'

describe('NotFoundPage', () => {
  it('uses the page band and links back to the landing', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/nowhere')
    await router.isReady()
    const wrapper = mount(NotFoundPage, { global: { plugins: [router] } })
    expect(wrapper.find('.band h1').text()).toBe(en.notFound.title)
    expect(wrapper.find('[data-testid="band-intro"]').text()).toBe(en.notFound.text)
    expect(wrapper.find('a[href="/"]').text()).toBe(en.notFound.back)
  })
})
