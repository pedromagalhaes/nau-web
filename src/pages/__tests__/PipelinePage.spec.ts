import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import PipelinePage from '../PipelinePage.vue'
import en from '@/i18n/en.json'
import { useLocale } from '@/composables/useLocale'

const JOB_NAMES = ['Intake', 'Agent', 'Gate', 'Checks', 'Publish']

describe('PipelinePage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('lists the five jobs in order', () => {
    const wrapper = mount(PipelinePage)
    const names = wrapper.findAll('[data-testid="job"] h2').map((heading) => heading.text())
    expect(names).toEqual(JOB_NAMES)
  })

  it('says the agent never gets a GitHub token or the model key', () => {
    const wrapper = mount(PipelinePage)
    const agent = wrapper.findAll('[data-testid="job"]')[1]
    expect(agent?.find('h2').text()).toBe('Agent')
    const never = agent?.find('[data-testid="never"]').text() ?? ''
    expect(never).toContain(en.pipeline.jobs.agent.never)
    expect(never).toMatch(/GitHub token/)
    expect(never).toMatch(/model key/)
  })

  it('gives the diagram an accessible text equivalent in job order', () => {
    const wrapper = mount(PipelinePage)
    const diagram = wrapper.find('[data-testid="pipeline-diagram"]')
    expect(diagram.element.tagName).toBe('OL')
    expect(diagram.attributes('aria-label')).toBe(en.pipeline.diagramLabel)
    const steps = diagram.findAll('li').map((item) => item.text())
    expect(steps).toEqual(JOB_NAMES)
  })
})
