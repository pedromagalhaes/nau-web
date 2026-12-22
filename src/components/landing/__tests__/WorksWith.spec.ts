import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import WorksWith from '../WorksWith.vue'
import { SANDBOX_REPO_URL } from '@/config/links'
import { useLocale } from '@/composables/useLocale'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import { routes } from '@/router'

async function mountStrip() {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/')
  await router.isReady()
  return mount(WorksWith, { global: { plugins: [router] } })
}

describe('WorksWith', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('links each tool logo to where it is used', async () => {
    const wrapper = await mountStrip()
    const links = wrapper.findAll('[data-testid="tool"]')
    expect(links.map((link) => link.attributes('aria-label'))).toEqual([
      'Jira',
      'GitHub',
      'npm',
      'Docker',
      'Ubuntu',
      'Claude',
    ])
    expect(links.map((link) => link.attributes('href'))).toEqual([
      'https://www.atlassian.com/software/jira',
      SANDBOX_REPO_URL,
      'https://www.npmjs.com/',
      '/#isolation',
      '/#isolation',
      '/#isolation',
    ])
  })

  it('uses themed images and inline tool icons', async () => {
    const wrapper = await mountStrip()
    expect(wrapper.findAll('svg').map((icon) => icon.attributes('data-icon'))).toEqual([
      'docker',
      'ubuntu',
      'claude',
    ])
    const imageLinks = wrapper
      .findAll('[data-testid="tool"]')
      .filter((link) => link.find('img').exists())
    expect(imageLinks).toHaveLength(3)
    for (const link of imageLinks) {
      expect(link.findAll('img').map((img) => img.classes())).toEqual([
        expect.arrayContaining(['works-with__logo--light']),
        expect.arrayContaining(['works-with__logo--dark']),
      ])
      for (const img of link.findAll('img')) expect(img.attributes('alt')).toBe('')
    }
  })

  it('labels the strip in the current language', async () => {
    const wrapper = await mountStrip()
    expect(wrapper.find('.works-with__label').text()).toBe(en.landing.hero.worksWith)
    useLocale().setLocale('pt')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.works-with__label').text()).toBe(pt.landing.hero.worksWith)
  })
})
