import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { routes } from '@/router'
import { SANDBOX_REPO_URL, SITE_REPO_URL } from '@/config/links'
import { LINKEDIN } from '@/data/types'
import SiteFooter from '../SiteFooter.vue'
import { useLocale } from '@/composables/useLocale'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'

function mountFooter() {
  const router = createRouter({ history: createMemoryHistory(), routes })
  return mount(SiteFooter, { global: { plugins: [router] } })
}

describe('SiteFooter', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('has the theme and language switchers', () => {
    const wrapper = mountFooter()
    expect(wrapper.find('[data-testid="theme-switcher"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="language-switcher"]').exists()).toBe(true)
  })

  it('keeps only preferences and back to top in the bottom row in both languages', async () => {
    const wrapper = mountFooter()
    expect(wrapper.find('.bottom p').exists()).toBe(false)
    expect(wrapper.get('.bottom > button').text()).toBe(en.footer.top)
    useLocale().setLocale('pt')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.bottom p').exists()).toBe(false)
    expect(wrapper.get('.bottom > button').text()).toBe(pt.footer.top)
  })

  it('links to each project page and the public resources', () => {
    const wrapper = mountFooter()
    expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual([
      '/',
      '/install',
      '/roadmap',
      '/runs',
      '/#s-security',
      SANDBOX_REPO_URL,
      SITE_REPO_URL,
      LINKEDIN,
    ])
    expect(wrapper.get('.bottom > button').text()).toBe(en.footer.top)
  })
})
