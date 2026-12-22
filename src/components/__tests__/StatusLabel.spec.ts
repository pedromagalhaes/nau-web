import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusLabel from '../StatusLabel.vue'

describe('StatusLabel', () => {
  it('shows its text with the tone it was given', () => {
    const wrapper = mount(StatusLabel, { props: { tone: 'danger', text: 'R3' } })
    expect(wrapper.text()).toBe('R3')
    expect(wrapper.attributes('data-tone')).toBe('danger')
  })
})
