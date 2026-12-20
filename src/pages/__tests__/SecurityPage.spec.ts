import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SecurityPage from '../SecurityPage.vue'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import { useLocale } from '@/composables/useLocale'

describe('SecurityPage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('describes risk levels R0 to R3 in order', () => {
    const wrapper = mount(SecurityPage)
    const levels = wrapper.findAll('[data-testid="risk-level"]').map((item) => item.text())
    expect(levels).toEqual(['R0', 'R1', 'R2', 'R3'])
  })

  it('states the spending limits and the timeout', () => {
    const text = mount(SecurityPage).text()
    expect(text).toContain('USD 3')
    expect(text).toContain('4.50')
    expect(text).toContain('15 minute')
    expect(text).toContain('monthly')
  })

  it('lists at least four known limits', () => {
    const limits = mount(SecurityPage).findAll('[data-testid="known-limit"]')
    expect(limits.length).toBeGreaterThanOrEqual(4)
  })

  it('states that only the repository owner can start the agent', () => {
    const text = mount(SecurityPage).text()
    expect(text).toContain(en.security.ownerOnly)
    expect(en.security.ownerOnly).toMatch(/only the repository owner can start the agent/i)
  })

  it('renders Portuguese copy in pt', async () => {
    useLocale().setLocale('pt')
    const wrapper = mount(SecurityPage)
    await wrapper.vm.$nextTick()
    const text = wrapper.text()
    expect(text).toContain(pt.security.title)
    expect(text).toContain(pt.security.spending.proxy)
    expect(text).toContain('USD 4,50')
    expect(text).not.toContain(en.security.ownerOnly)
  })
})
