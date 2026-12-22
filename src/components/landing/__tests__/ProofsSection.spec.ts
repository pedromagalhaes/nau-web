import { describe, expect, it } from 'vitest'
import ProofsSection from '../ProofsSection.vue'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import { formatUsd } from '@/data/format'
import { mountSection, nau4 } from './sectionTestUtils'

describe('ProofsSection', () => {
  it('shows three proofs, each linking to the page that backs it', () => {
    const proofs = mountSection(ProofsSection).findAll('[data-testid="proof"]')
    expect(proofs.map((proof) => proof.find('h3').text())).toEqual([
      en.landing.proofs.sealed.title,
      en.landing.proofs.verified.title,
      en.landing.proofs.real.title,
    ])
    expect(proofs.map((proof) => proof.find('a').attributes('href'))).toEqual([
      '/#s-security',
      '/#s-pipeline',
      '/runs',
    ])
  })

  it('puts a decorative icon left of each proof title', () => {
    const proofs = mountSection(ProofsSection).findAll('[data-testid="proof"]')
    expect(proofs.map((proof) => proof.find('svg').attributes('data-icon'))).toEqual([
      'proof-sealed',
      'proof-verified',
      'proof-real',
    ])
    for (const proof of proofs) {
      const head = proof.find('.proofs__head')
      expect(head.element.firstElementChild?.tagName.toLowerCase()).toBe('svg')
      expect(head.find('svg').attributes('aria-hidden')).toBe('true')
      expect(head.find('h3').exists()).toBe(true)
    }
  })

  it('states the USD 1 budget, enforced by the agent and the proxy, in the sealed card', () => {
    const sealed = mountSection(ProofsSection).findAll('[data-testid="proof"]')[0]!
    expect(sealed.text()).toContain('$1.00')
    expect(sealed.text()).toContain('proxy')
    expect(sealed.text()).not.toContain('$1.50')
  })

  it('claims only runs the pipeline actually records', () => {
    const real = mountSection(ProofsSection).findAll('[data-testid="proof"]')[2]!
    expect(real.text()).toContain(en.landing.proofs.real.text)
    expect(en.landing.proofs.real.text).toContain('where the agent finishes')
    expect(pt.landing.proofs.real.text).toContain('em que o agente termina')
  })

  it('backs the real card with the featured run cost', () => {
    const real = mountSection(ProofsSection).findAll('[data-testid="proof"]')[2]!
    expect(real.find('[data-testid="proof-evidence"]').text()).toBe(
      en.landing.proofs.real.evidence
        .replace('{key}', 'NAU-4')
        .replace('{cost}', formatUsd(nau4.costUsd, 'en')),
    )
  })

  it('drops the run evidence without a featured run', () => {
    const wrapper = mountSection(ProofsSection, { run: null })
    expect(wrapper.find('[data-testid="proof-evidence"]').exists()).toBe(false)
    expect(wrapper.html()).not.toMatch(/NaN|undefined|\{/)
  })
})

it('makes each proof a single link named by its heading and action', () => {
  const wrapper = mountSection(ProofsSection)
  for (const card of wrapper.findAll('[data-testid="proof"]')) {
    expect(card.findAll('a')).toHaveLength(1)
    const link = card.get('a')
    expect(link.get('.proofs__text').text()).toBeTruthy()
    expect(link.attributes('aria-labelledby')).toBe(
      [link.get('h3').attributes('id'), link.get('.proofs__link').attributes('id')].join(' '),
    )
    expect(link.get('.trace').attributes('aria-hidden')).toBe('true')
  }
})
