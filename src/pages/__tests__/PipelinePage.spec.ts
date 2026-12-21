import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import PipelinePage from '../PipelinePage.vue'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import { useLocale } from '@/composables/useLocale'

const STEPS = ['jira', 'approval', 'box', 'shield', 'pr', 'review'] as const

describe('PipelinePage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('is titled How it works', () => {
    expect(mount(PipelinePage).find('h1').text()).toBe(en.pipeline.title)
    expect(en.pipeline.title).toBe('How it works')
    expect(pt.pipeline.title).toBe('Como funciona')
  })

  it('tells the six steps in order, each with what it may and may not do', () => {
    const steps = mount(PipelinePage).findAll('[data-testid="step"]')
    expect(steps.map((step) => step.find('h2').text())).toEqual(
      STEPS.map((key) => en.pipeline.steps[key].name),
    )
    for (const step of steps) {
      expect(step.find('[data-testid="may"]').text()).not.toBe('')
      expect(step.find('[data-testid="never"]').text()).not.toBe('')
    }
  })

  it('says the AI never gets a GitHub token or the model key', () => {
    const box = mount(PipelinePage).findAll('[data-testid="step"]')[2]
    const never = box?.find('[data-testid="never"]').text() ?? ''
    expect(never).toMatch(/GitHub token/)
    expect(never).toMatch(/model key/)
  })

  it('gives the diagram a text equivalent in step order', () => {
    const diagram = mount(PipelinePage).find('[data-testid="pipeline-diagram"]')
    expect(diagram.attributes('aria-label')).toBe(en.pipeline.diagramLabel)
    expect(diagram.findAll('li').map((item) => item.text())).toEqual(
      STEPS.map((key) => en.pipeline.steps[key].name),
    )
  })

  it('shows the three repositories', () => {
    const text = mount(PipelinePage).find('[data-testid="repos"]').text()
    for (const repo of ['nau-web', 'nau-lib-ui', 'nau-lib-core']) expect(text).toContain(repo)
  })

  it('keeps the job table in an expandable block', () => {
    const details = mount(PipelinePage).find('details[data-testid="jobs"]')
    expect(details.findAll('tbody tr')).toHaveLength(5)
  })
})
