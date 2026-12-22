import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import PackagesPage from '../PackagesPage.vue'
import fixture from '@/data/fixture.json'
import en from '@/i18n/en.json'
import type { SiteData } from '@/data/types'
import { useLocale } from '@/composables/useLocale'

const data = fixture as SiteData
const UI_COMPONENTS = [
  'BaseButton',
  'CountdownTimer',
  'RevealOnScroll',
  'SectionHeading',
  'ThemeSwitcher',
]

function mountPackages(siteData: SiteData = data) {
  return mount(PackagesPage, { global: { provide: { siteData } } })
}

const cardFor = (wrapper: ReturnType<typeof mountPackages>, name: string) =>
  wrapper.find(`[data-package="${name}"]`)

describe('PackagesPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    useLocale().setLocale('en')
  })

  it('renders one card per package in the fixture', () => {
    const wrapper = mountPackages()
    const cards = wrapper.findAll('[data-testid="package-card"]')
    expect(cards).toHaveLength(data.packages.length)
    expect(cards.map((card) => card.attributes('data-package'))).toEqual(
      data.packages.map((pkg) => pkg.name),
    )
  })

  it('shows the install command for the core package inside a code element', () => {
    const wrapper = mountPackages()
    const codes = wrapper.findAll('code').map((code) => code.text())
    expect(codes).toContain('pnpm add @pedromagalhaes/nau-lib-core')
    const core = cardFor(wrapper, '@pedromagalhaes/nau-lib-core')
    expect(core.find('code').text()).toBe('pnpm add @pedromagalhaes/nau-lib-core')
  })

  it('links npm and the repository with matching hrefs and rel noopener', () => {
    const wrapper = mountPackages()
    for (const pkg of data.packages) {
      const card = cardFor(wrapper, pkg.name)
      const npm = card.find('[data-testid="npm-link"]')
      const repo = card.find('[data-testid="repo-link"]')
      expect(npm.attributes('href')).toBe(pkg.npmUrl)
      expect(repo.attributes('href')).toBe(pkg.repoUrl)
      expect(npm.attributes('rel')).toBe('noopener')
      expect(repo.attributes('rel')).toBe('noopener')
    }
  })

  it('lists all five components in the nau-lib-ui card', () => {
    const wrapper = mountPackages()
    const ui = cardFor(wrapper, '@pedromagalhaes/nau-lib-ui')
    const components = ui.findAll('[data-testid="component"]').map((item) => item.text())
    expect(components).toEqual(UI_COMPONENTS)
  })

  it('shows when the package data was captured', () => {
    const wrapper = mountPackages()
    expect(wrapper.find('[data-testid="captured-at"]').exists()).toBe(true)
  })

  it('opens with the page band', () => {
    expect(mountPackages().find('.band h1').text()).toBe(en.packages.title)
  })

  it('previews a real BaseButton from nau-lib-ui in its card', () => {
    const card = mountPackages().find('[data-package="@pedromagalhaes/nau-lib-ui"]')
    const preview = card.find('[data-testid="ui-preview"]')
    expect(preview.find('button, a').text()).toBe(en.packages.previewButton)
  })

  it('checks examples locally and preserves the choice across languages', async () => {
    const wrapper = mountPackages()
    const core = cardFor(wrapper, '@pedromagalhaes/nau-lib-core')
    expect(core.text()).toContain(en.packages.valid)
    await core.get('[aria-pressed="false"]').trigger('click')
    expect(core.text()).toContain(en.packages.invalid)
    useLocale().setLocale('pt')
    await wrapper.vm.$nextTick()
    expect(core.text()).toContain('Formato inválido')
  })
  it('switches the real button style and component preview', async () => {
    const wrapper = mountPackages()
    const preview = wrapper.get('[data-testid="ui-preview"]')
    await preview.get('button').trigger('click')
    expect(preview.get('button').classes()).toContain('btn--ghost')
    await wrapper.findAll('[data-testid="component"]')[3]!.trigger('click')
    expect(preview.get('h2').text()).toBe(en.packages.heading)
  })
  it('copies the selected command and offers a manual fallback on failure', async () => {
    const writeText = vi
      .fn<(text: string) => Promise<void>>()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const wrapper = mountPackages()
    const core = cardFor(wrapper, '@pedromagalhaes/nau-lib-core')
    await core.get('footer button').trigger('click')
    await wrapper.vm.$nextTick()
    expect(writeText).toHaveBeenCalledWith(core.get('footer code').text())
    expect(core.text()).toContain(en.packages.copied)
    await core.get('footer button').trigger('click')
    await wrapper.vm.$nextTick()
    expect(core.text()).toContain(en.packages.failed)
    wrapper.unmount()
  })
})
