import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import PipelinePage from '../PipelinePage.vue'
import { EVIDENCE } from '@/config/evidence'
import { sandboxFile } from '@/data/types'
import { routes } from '@/router'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import { useLocale } from '@/composables/useLocale'

const STEPS = ['jira', 'approval', 'box', 'shield', 'pr', 'review'] as const

const mountPage = () =>
  mount(PipelinePage, {
    global: { plugins: [createRouter({ history: createMemoryHistory(), routes })] },
  })

describe('PipelinePage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('is titled How it works', () => {
    expect(mountPage().find('h1').text()).toBe(en.pipeline.title)
    expect(en.pipeline.title).toBe('How it works')
    expect(pt.pipeline.title).toBe('Como funciona')
  })

  it('tells the six steps in order, each with what it may and may not do', () => {
    const steps = mountPage().findAll('[data-testid="step"]')
    expect(steps.map((step) => step.find('h2').text())).toEqual(
      STEPS.map((key) => en.pipeline.steps[key].name),
    )
    for (const step of steps) {
      expect(step.find('[data-testid="may"]').text()).not.toBe('')
      expect(step.find('[data-testid="never"]').text()).not.toBe('')
    }
  })

  it('says the AI never gets a GitHub token or the model key', () => {
    const box = mountPage().findAll('[data-testid="step"]')[2]
    const never = box?.find('[data-testid="never"]').text() ?? ''
    expect(never).toMatch(/GitHub token/)
    expect(never).toMatch(/model key/)
  })

  it('gives the diagram a text equivalent in step order', () => {
    const diagram = mountPage().find('[data-testid="pipeline-diagram"]')
    expect(diagram.attributes('aria-label')).toBe(en.pipeline.diagramLabel)
    expect(diagram.findAll('li').map((item) => item.text())).toEqual(
      STEPS.map((key) => en.pipeline.steps[key].name),
    )
  })

  it('shows the three repositories', () => {
    const text = mountPage().find('[data-testid="repos"]').text()
    for (const repo of ['nau-web', 'nau-lib-ui', 'nau-lib-core']) expect(text).toContain(repo)
  })

  it('shows the job table openly, not in an expandable block', () => {
    const jobs = mountPage().find('[data-testid="jobs"]')
    expect(jobs.findAll('tbody tr')).toHaveLength(5)
    expect(jobs.element.closest('details')).toBeNull()
  })

  it('says the owner starts each approved run by hand', () => {
    expect(en.pipeline.steps.approval.does).toContain('by hand')
    expect(pt.pipeline.steps.approval.does).toContain('à mão')
    const approval = mountPage().findAll('[data-testid="step"]')[1]
    expect(approval?.text()).toContain(en.pipeline.steps.approval.does)
  })

  it('describes R2 and R3 as the gate grades them', () => {
    const levels = en.pipeline.risk.levels
    expect(levels.R2.what).toMatch(/5 files or 150 lines/)
    expect(levels.R3.what).toMatch(/outside the repository's allowed paths/)
    expect(pt.pipeline.risk.levels.R3.what).toMatch(/fora dos caminhos permitidos/)
  })

  it('colours the risk scale from safe to forbidden', () => {
    const labels = mountPage().findAll('[data-testid="risk-level"] [data-testid="status-label"]')
    expect(labels.map((label) => label.attributes('data-tone'))).toEqual([
      'success',
      'accent',
      'attention',
      'danger',
    ])
  })

  it('lists the risk scale with the outcome of each level', () => {
    const levels = mountPage().findAll('[data-testid="risk-level"]')
    expect(levels.map((level) => level.find('[data-testid="status-label"]').text())).toEqual([
      'R0',
      'R1',
      'R2',
      'R3',
    ])
    expect(levels.map((level) => level.find('[data-testid="risk-outcome"]').text())).toEqual([
      'PR',
      'PR',
      'draft PR',
      'blocked',
    ])
  })

  it('links every piece of evidence to its file in the sandbox', () => {
    const links = mountPage().findAll('[data-testid="evidence"] a')
    expect(links.map((a) => a.attributes('href'))).toEqual(
      Object.values(EVIDENCE).map((path) => sandboxFile(path)),
    )
    for (const link of links) expect(link.attributes('rel')).toBe('noopener')
  })

  it('links the repositories block to the packages page', () => {
    const repos = mountPage().find('[data-testid="repos"]')
    expect(repos.find('a[href="/packages"]').text()).toContain(en.pipeline.packagesLink)
    expect(repos.text()).toContain(en.pipeline.reposNotYet)
  })
})
