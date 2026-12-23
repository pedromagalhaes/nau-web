import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import RunFilters from '../RunFilters.vue'

type RunFiltersInstance = InstanceType<typeof RunFilters>

let wrapper: VueWrapper<RunFiltersInstance> | null = null

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
  document.body.innerHTML = ''
})

describe('RunFilters', () => {
  it('emits reset once and focuses search after clearing filters', async () => {
    wrapper = mount(RunFilters, {
      attachTo: document.body,
      props: {
        models: ['gpt-5'],
        targetRepos: ['nau-web'],
        active: true,
        search: 'ticket',
        outcome: 'pr',
        risk: 'R1',
        model: 'gpt-5',
        'target-repo': 'nau-web',
        'onUpdate:search': () => {},
        'onUpdate:outcome': () => {},
        'onUpdate:risk': () => {},
        'onUpdate:model': () => {},
        'onUpdate:target-repo': () => {},
      },
    })

    await wrapper.get('.run-filters__clear').trigger('click')

    expect(wrapper.emitted('reset')).toHaveLength(1)
    expect(document.activeElement).toBe(wrapper.get('[data-testid="search"]').element)
  })
})
