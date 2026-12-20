import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PageTitle from '../PageTitle.vue'

describe('PageTitle', () => {
  it('renders the title as the page h1', () => {
    const wrapper = mount(PageTitle, { props: { title: 'Runs' } })
    expect(wrapper.element.tagName).toBe('H1')
    expect(wrapper.text()).toBe('Runs')
  })
})
