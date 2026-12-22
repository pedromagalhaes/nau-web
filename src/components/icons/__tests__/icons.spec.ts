import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import type { Component } from 'vue'
import ProofSealedIcon from '../ProofSealedIcon.vue'
import ProofVerifiedIcon from '../ProofVerifiedIcon.vue'
import ProofRealIcon from '../ProofRealIcon.vue'
import LimitBudgetIcon from '../LimitBudgetIcon.vue'
import LimitProxyIcon from '../LimitProxyIcon.vue'
import LimitTimeIcon from '../LimitTimeIcon.vue'
import LimitOfflineIcon from '../LimitOfflineIcon.vue'
import BrandSymbol from '../BrandSymbol.vue'
import SecurityBoxDiagram from '../SecurityBoxDiagram.vue'

const icons: [string, Component][] = [
  ['brand-symbol', BrandSymbol],
  ['proof-sealed', ProofSealedIcon],
  ['proof-verified', ProofVerifiedIcon],
  ['proof-real', ProofRealIcon],
  ['limit-budget', LimitBudgetIcon],
  ['limit-proxy', LimitProxyIcon],
  ['limit-time', LimitTimeIcon],
  ['limit-offline', LimitOfflineIcon],
]

describe('icons', () => {
  it.each(icons)('renders %s as a decorative inline svg in currentColor', (name, icon) => {
    const svg = mount(icon).find('svg')
    expect(svg.attributes()).toMatchObject({
      'data-icon': name,
      'aria-hidden': 'true',
      focusable: 'false',
      viewBox: '0 0 24 24',
      stroke: 'currentColor',
    })
    expect(svg.findAll('path, circle, ellipse').length).toBeGreaterThan(0)
  })
})

describe('SecurityBoxDiagram', () => {
  const label = 'The agent reaches the model only through the proxy'

  it('is an image labelled by the given text', () => {
    const svg = mount(SecurityBoxDiagram, { props: { label } }).find('svg')
    expect(svg.attributes('role')).toBe('img')
    expect(svg.attributes('aria-hidden')).toBeUndefined()
    expect(svg.attributes('viewBox')).toBe('0 0 640 200')
    expect(svg.find('title').text()).toBe(label)
    expect(svg.findAll('title')).toHaveLength(1)
  })

  it('marks only the path from the container to the model as accent', () => {
    const accent = mount(SecurityBoxDiagram, { props: { label } }).findAll('.accent')
    expect(accent).toHaveLength(1)
    expect(accent[0]!.find('path').attributes('d')).toBe('M173 120h185m108 0h134')
  })
})
