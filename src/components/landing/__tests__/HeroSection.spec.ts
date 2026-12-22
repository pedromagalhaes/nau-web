import { describe, expect, it, vi } from 'vitest'
import HeroSection from '../HeroSection.vue'
import en from '@/i18n/en.json'
import { mountSection } from './sectionTestUtils'

describe('HeroSection', () => {
  it('leads with the isolation headline', () => {
    expect(mountSection(HeroSection).find('h1').text()).toBe(en.landing.hero.title)
  })

  it('shows the two isolation barriers around the agent', () => {
    const barriers = mountSection(HeroSection)
      .findAll('[data-testid="barrier"]')
      .map((node) => node.text())
    const b = en.landing.hero.barriers
    expect(barriers).toEqual([b.internet, b.secrets])
  })

  it('lights the barriers when active and not before', () => {
    const lit = (active: boolean) =>
      mountSection(HeroSection, { active }).findAll('[data-testid="barrier"].is-on').length
    expect(lit(true)).toBe(2)
    expect(lit(false)).toBe(0)
  })

  it('links How it works to the pipeline section', () => {
    const link = mountSection(HeroSection).find('[data-testid="how-it-works"]')
    expect(link.text()).toBe(en.landing.hero.howItWorks)
    expect(link.attributes('href')).toBe('/#s-pipeline')
  })

  it('links See the real PR to the run PR', () => {
    expect(mountSection(HeroSection).find('[data-testid="real-pr"]').attributes('href')).toBe(
      'https://github.com/pedromagalhaes/nau-web/pull/4',
    )
  })

  it('hides the PR link without a featured run', () => {
    const wrapper = mountSection(HeroSection, { run: null })
    expect(wrapper.find('[data-testid="real-pr"]').exists()).toBe(false)
    expect(wrapper.html()).not.toMatch(/NaN|undefined/)
  })
})

it('illustrates the ticket, isolated agent and PR with distinct limit icons', () => {
  const box = mountSection(HeroSection).get('figure')
  expect(box.findAll('[data-icon]').map((icon) => icon.attributes('data-icon'))).toEqual([
    'ticket',
    'brand-symbol',
    'pr',
    'limit-offline',
    'limit-proxy',
  ])
})

it('starts the flow on entry and replays it without replacing the button', async () => {
  const wrapper = mountSection(HeroSection, { active: false })
  expect(wrapper.find('.diagram.playing').exists()).toBe(false)
  await wrapper.setProps({ active: true })
  const diagram = wrapper.get('.diagram.playing').element
  const replay = wrapper.get('button.replay')
  expect(replay.attributes('aria-label')).toBe(en.landing.hero.replay)
  await replay.trigger('click')
  expect(wrapper.get('.diagram.playing').element).not.toBe(diagram)
  expect(wrapper.get('button.replay').element).toBe(replay.element)
})

it('restarts every six seconds from the last replay only while active', async () => {
  vi.useFakeTimers()
  const wrapper = mountSection(HeroSection)
  const diagram = () => wrapper.get('.diagram').element
  try {
    const first = diagram()
    await vi.advanceTimersByTimeAsync(6000)
    expect(diagram()).not.toBe(first)
    await vi.advanceTimersByTimeAsync(2000)
    await wrapper.get('button.replay').trigger('click')
    const manual = diagram()
    await vi.advanceTimersByTimeAsync(5999)
    expect(diagram()).toBe(manual)
    await vi.advanceTimersByTimeAsync(1)
    expect(diagram()).not.toBe(manual)
    await wrapper.setProps({ active: false })
    const paused = diagram()
    await vi.advanceTimersByTimeAsync(6000)
    expect(diagram()).toBe(paused)
  } finally {
    wrapper.unmount()
    vi.useRealTimers()
  }
})
