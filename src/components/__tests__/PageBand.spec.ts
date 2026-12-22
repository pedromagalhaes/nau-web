import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PageBand from '../PageBand.vue'

describe('PageBand', () => {
  it('renders the title as the page h1 with kicker and intro', () => {
    const wrapper = mount(PageBand, {
      props: { title: 'How it works', kicker: 'Step by step', intro: 'One line.' },
    })
    expect(wrapper.find('h1').text()).toBe('How it works')
    expect(wrapper.find('[data-testid="band-kicker"]').text()).toBe('Step by step')
    expect(wrapper.find('[data-testid="band-intro"]').text()).toBe('One line.')
  })

  it('omits kicker and intro when not given', () => {
    const wrapper = mount(PageBand, { props: { title: 'Runs' } })
    expect(wrapper.find('[data-testid="band-kicker"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="band-intro"]').exists()).toBe(false)
  })

  it('renders extra content in the slot', () => {
    const wrapper = mount(PageBand, {
      props: { title: 'Runs' },
      slots: { default: '<p id="x">x</p>' },
    })
    expect(wrapper.find('#x').exists()).toBe(true)
  })
})

it.each(['pipeline', 'runs', 'run', 'team', 'security', 'packages', 'missing'] as const)(
  'pairs the %s illustration with a single readable heading',
  (scene) => {
    const wrapper = mount(PageBand, { props: { scene, title: 'Title' } })
    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.get(`svg[data-scene="${scene}"]`).attributes('aria-hidden')).toBe('true')
  },
)
