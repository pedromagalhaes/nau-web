import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SiteFooter from '../SiteFooter.vue'
import { useLocale } from '@/composables/useLocale'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'

describe('SiteFooter', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('credits the owners of the tool logos', async () => {
    const wrapper = mount(SiteFooter)
    expect(wrapper.find('[data-testid="trademarks"]').text()).toBe(en.footer.trademarks)
    useLocale().setLocale('pt')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-testid="trademarks"]').text()).toBe(pt.footer.trademarks)
  })
})
