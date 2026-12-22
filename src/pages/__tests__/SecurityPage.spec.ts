import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SecurityPage from '../SecurityPage.vue'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import { formatDuration, formatUsd } from '@/data/format'
import { useLocale } from '@/composables/useLocale'
import { EVIDENCE } from '@/config/evidence'
import { sandboxFile } from '@/data/types'

describe('SecurityPage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('opens with the page band', () => {
    expect(mount(SecurityPage).find('.band h1').text()).toBe(en.security.title)
  })

  it('leaves the risk scale to the how it works page', () => {
    expect(mount(SecurityPage).find('[data-testid="risk-level"]').exists()).toBe(false)
  })

  it('shows the box limits as large values', () => {
    const values = mount(SecurityPage)
      .findAll('[data-testid="box-limit"] strong')
      .map((node) => node.text())
    expect(values).toEqual([
      formatUsd(1, 'en'),
      formatUsd(1, 'en'),
      formatDuration(15 * 60_000, 'en'),
      '0',
    ])
  })

  it('gives each box limit its own decorative icon', () => {
    const icons = mount(SecurityPage).findAll('[data-testid="box-limit"] svg')
    expect(icons.map((svg) => svg.attributes('data-icon'))).toEqual([
      'limit-budget',
      'limit-proxy',
      'limit-time',
      'limit-offline',
    ])
    for (const svg of icons) expect(svg.attributes('aria-hidden')).toBe('true')
  })

  it('opens the box with a labelled diagram above the limits', () => {
    const section = mount(SecurityPage).find('[data-testid="box-diagram"]')
    expect(section.attributes('role')).toBe('img')
    expect(section.find('title').text()).toBe(en.security.boxDiagram)
    const order = [...section.element.parentElement!.children].map((node) =>
      node.tagName.toLowerCase(),
    )
    expect(order.indexOf('svg')).toBeLessThan(order.indexOf('ul'))
  })

  it('links each box limit to the file that enforces it', () => {
    const links = mount(SecurityPage).findAll('[data-testid="box-limit"] a')
    expect(links.map((a) => a.attributes('href'))).toEqual([
      sandboxFile(EVIDENCE.workflow),
      sandboxFile(EVIDENCE.workflow),
      sandboxFile(EVIDENCE.agent),
      sandboxFile(EVIDENCE.agent),
    ])
    for (const link of links) expect(link.attributes('rel')).toBe('noopener')
  })

  it('says the owner starts each paid run by hand', () => {
    expect(en.security.ownerOnly).toContain('by hand')
    expect(pt.security.ownerOnly).toContain('à mão')
  })

  it('lists the known limits from the sandbox README', () => {
    const limits = mount(SecurityPage)
      .findAll('[data-testid="known-limit"]')
      .map((node) => node.text())
    for (const part of [
      'success rate',
      'checks job runs agent code',
      'malicious instructions',
      'Not built yet',
      'One agent and one model',
    ]) {
      expect(limits.some((limit) => limit.includes(part))).toBe(true)
    }
  })

  it('states the current spending limits', () => {
    const text = mount(SecurityPage).text()
    expect(text).toContain('USD 1 per run')
    expect(en.security.spending.proxy).toContain('USD 1 per run')
    expect(text).not.toContain('1.50')
    expect(text).toContain('monthly')
    expect(text).not.toContain('USD 3')
  })

  it('lists at least four known limits', () => {
    expect(
      mount(SecurityPage).findAll('[data-testid="known-limit"]').length,
    ).toBeGreaterThanOrEqual(4)
  })

  it('says a paid run needs a person to approve that exact ticket once', () => {
    const text = mount(SecurityPage).text()
    expect(text).toContain(en.security.ownerOnly)
    expect(en.security.ownerOnly).toMatch(/Ready for AI/)
    expect(en.security.ownerOnly).toMatch(/once/)
    expect(en.security.ownerOnly).not.toMatch(/ai-pilot/)
  })

  it('renders Portuguese copy in pt', async () => {
    useLocale().setLocale('pt')
    const wrapper = mount(SecurityPage)
    await wrapper.vm.$nextTick()
    const text = wrapper.text()
    expect(text).toContain(pt.security.title)
    expect(text).toContain(pt.security.spending.proxy)
    expect(text).not.toContain('1,50')
    expect(text).not.toContain(en.security.ownerOnly)
    expect(wrapper.find('[data-testid="box-diagram"] title').text()).toBe(pt.security.boxDiagram)
  })
})

it('explores the isolated route and keeps the selected node when switching language', async () => {
  const wrapper = mount(SecurityPage)
  const buttons = wrapper.get('[role="group"]').findAll('button')
  expect(buttons).toHaveLength(3)
  expect(wrapper.get('#node-info').text()).toBe(en.security.nodes.proxy.text)
  for (const [index, key] of (['agent', 'proxy', 'model'] as const).entries()) {
    await buttons[index]!.trigger('click')
    expect(wrapper.findAll('[aria-pressed=true]')).toHaveLength(1)
    expect(buttons[index]!.attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('[data-testid="box-diagram"]').attributes('data-selected')).toBe(key)
    expect(wrapper.get('#node-info').text()).toBe(en.security.nodes[key].text)
  }
  useLocale().setLocale('pt')
  await wrapper.vm.$nextTick()
  expect(wrapper.get('#node-info').text()).toBe(pt.security.nodes.model.text)
  useLocale().setLocale('en')
})

it('provides a matching summary for each known limitation in both languages', () => {
  for (const copy of [en, pt])
    expect(copy.security.limitTitles).toHaveLength(copy.security.limits.length)
  const rows = mount(SecurityPage).findAll('[data-testid="known-limit"]')
  expect(rows.map((row) => row.get('summary').text())).toEqual(en.security.limitTitles)
  expect(rows.map((row) => row.get('p').text())).toEqual(en.security.limits)
})
