import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import SiteNav from '../SiteNav.vue'
import { routes } from '@/router'
import { useLocale } from '@/composables/useLocale'
import en from '@/i18n/en.json'

async function mountAt(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  await router.isReady()
  return mount(SiteNav, { global: { plugins: [router] } })
}

describe('SiteNav', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('links to Runs and the sandbox repository without section anchors', async () => {
    const wrapper = await mountAt('/')
    const labels = wrapper.findAll('[data-testid="nav-link"]').map((a) => a.text())
    expect(labels).toEqual(['Runs', 'GitHub'])
    useLocale().setLocale('pt')
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('[data-testid="nav-link"]').map((a) => a.text())).toEqual([
      'Execuções',
      'GitHub',
    ])
  })

  it('shows the brand symbol before the site name, linking home', async () => {
    const wrapper = await mountAt('/runs')
    const brand = wrapper.find('.nav__brand')
    expect(brand.attributes('href')).toBe('/')
    expect(brand.element.firstElementChild?.getAttribute('data-icon')).toBe('brand-symbol')
    expect(brand.find('svg').attributes('aria-hidden')).toBe('true')
    expect(brand.text()).toBe(en.meta.siteName)
  })

  it('marks the current page', async () => {
    const wrapper = await mountAt('/runs')
    const current = wrapper.findAll('[aria-current="page"]')
    expect(current.map((a) => a.text())).toEqual(['Runs'])
  })

  it('keeps Runs highlighted on individual runs within the same page', async () => {
    const wrapper = await mountAt('/runs#run-50839273707-1')
    expect(wrapper.get('nav [aria-current="page"]').text()).toBe(en.nav.runs)
    expect(wrapper.findAll('nav [aria-current="page"]')).toHaveLength(1)
    expect(wrapper.get('nav svg').attributes('aria-hidden')).toBe('true')
    expect(wrapper.get('nav .repo').attributes('href')).toBe(
      'https://github.com/pedromagalhaes/ai-delivery-sandbox',
    )
    expect(wrapper.get('nav .mark').attributes('aria-hidden')).toBe('true')
  })

  it('leaves the theme and language controls to the footer', async () => {
    const wrapper = await mountAt('/')
    expect(wrapper.find('[data-testid="theme-switcher"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="language-switcher"]').exists()).toBe(false)
  })

  it('never offers a way to open a ticket', async () => {
    const wrapper = await mountAt('/')
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href') ?? '')
    expect(hrefs.some((href) => href.includes('issues/new'))).toBe(false)
  })
})
