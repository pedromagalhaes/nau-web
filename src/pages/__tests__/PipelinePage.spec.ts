import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import PipelinePage from '../PipelinePage.vue'
import { routes } from '@/router'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'
import { useLocale } from '@/composables/useLocale'

const STEPS = ['jira', 'box', 'shield', 'pr', 'review'] as const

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

  it('keeps permissions and assessment out of all five steps', async () => {
    const page = mountPage()
    const steps = page.findAll('[data-testid="step"]')
    expect(page.findAll('.name').map((name) => name.text())).toEqual(
      STEPS.map((key) => en.pipeline.steps[key].name),
    )
    expect(steps).toHaveLength(5)
    for (const [index, step] of steps.entries()) {
      await page.get('#stage-title-' + index).trigger('click')
      expect(
        step.findAll('details,[data-testid="may"],[data-testid="never"],[data-dimension]'),
      ).toHaveLength(0)
    }
  })

  it('says the AI never gets a GitHub token or the model key', async () => {
    const page = mountPage()
    await page.get('#stage-title-1').trigger('click')
    const box = page.findAll('[data-testid="step"]')[1]
    const never = box?.find('.barrier').text() ?? ''
    expect(never).toMatch(/GitHub token/)
    expect(never).toMatch(/model key/)
  })

  it('gives the diagram a text equivalent in step order', () => {
    const diagram = mountPage().find('[data-testid="pipeline-diagram"]')
    expect(diagram.attributes('aria-label')).toBe(en.pipeline.diagramLabel)
    expect(diagram.findAll('button .name').map((item) => item.text())).toEqual(
      STEPS.map((key) => en.pipeline.steps[key].name),
    )
  })

  it('shows the publishing rule without attributing a PR to a missing run', async () => {
    const page = mountPage()
    await page.get('#stage-title-3').trigger('click')
    const stage = page.get('#pipeline-step-3')
    expect(stage.text()).toContain(en.pipeline.steps.pr.does)
    expect(
      stage.findAll(
        'details, .proposal, [data-testid="jobs"], [data-testid="evidence"], [data-testid="example-link"]',
      ),
    ).toHaveLength(0)
  })

  it('says the owner starts each approved run by hand', async () => {
    expect(en.pipeline.approval.does).toContain('by hand')
    expect(pt.pipeline.approval.does).toContain('à mão')
    const page = mountPage()
    await page.get('#stage-title-0').trigger('click')
    const approval = page.findAll('[data-testid="step"]')[0]
    expect(approval?.text()).toContain(en.pipeline.approval.move)
    page.unmount()
  })

  it('describes R2 and R3 as the gate grades them', () => {
    const levels = en.pipeline.risk.levels
    expect(levels.R2.what).toMatch(/5 files or 150 lines/)
    expect(levels.R3.what).toMatch(/outside the repository's allowed paths/)
    expect(pt.pipeline.risk.levels.R3.what).toMatch(/fora dos caminhos permitidos/)
  })

  it('colours the risk scale from safe to forbidden', async () => {
    const page = mountPage()
    await page.get('#stage-title-2').trigger('click')
    const labels = page.findAll('[data-testid="risk-level"] [data-testid="status-label"]')
    expect(labels.map((label) => label.attributes('data-tone'))).toEqual([
      'success',
      'accent',
      'attention',
      'danger',
    ])
  })

  it('lists the risk scale with the outcome of each level', async () => {
    const page = mountPage()
    await page.get('#stage-title-2').trigger('click')
    const levels = page.findAll('[data-testid="risk-level"]')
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
})

it('connects each shortcut to the matching step', () => {
  const wrapper = mountPage()
  const shortcuts = wrapper.findAll('[data-testid="pipeline-diagram"] button')
  expect(shortcuts).toHaveLength(STEPS.length)
  for (const button of shortcuts) {
    const step = wrapper.get('#' + button.attributes('aria-controls'))
    expect(step.attributes('aria-labelledby')).toBe(button.attributes('aria-labelledby'))
    expect(step.attributes('role')).toBe('region')
  }
})

it('selects one stage, navigates both ways and keeps its position across languages', async () => {
  const wrapper = mountPage()
  const steps = wrapper.findAll('[data-testid="step"]')
  const buttons = wrapper.findAll('[data-testid="pipeline-diagram"] button')
  expect(buttons.every((button) => button.attributes('aria-expanded') === 'false')).toBe(true)
  await buttons[3]!.trigger('click')
  expect(buttons[3]!.attributes('aria-expanded')).toBe('true')
  expect(steps.filter((s) => !s.attributes('style')?.includes('display: none'))).toHaveLength(1)
  await buttons[4]!.trigger('click')
  expect(buttons[3]!.attributes('aria-expanded')).toBe('false')
  expect(buttons[4]!.attributes('aria-expanded')).toBe('true')
  await buttons[3]!.trigger('click')
  useLocale().setLocale('pt')
  await wrapper.vm.$nextTick()
  expect(steps[3]!.text()).toContain(pt.pipeline.steps.pr.does)
  expect(buttons[3]!.attributes('aria-expanded')).toBe('true')
  useLocale().setLocale('en')
})

it('opens one risk scale without nested panels or invented check results', async () => {
  const page = mountPage()
  const toggle = page.get('#stage-title-2')
  const stage = page.get('#' + toggle.attributes('aria-controls'))
  expect(page.find('[data-testid="risk"]').exists()).toBe(false)
  await toggle.trigger('click')
  expect(page.findAll('[data-testid="risk"]')).toHaveLength(1)
  expect(stage.findAll('[data-testid="risk-level"]')).toHaveLength(4)
  expect(
    stage.findAll('details, [aria-current], .mark, [data-testid="jobs"], [data-testid="evidence"]'),
  ).toHaveLength(0)
  await toggle.trigger('click')
  expect(page.find('[data-testid="risk"]').exists()).toBe(false)
})

it('separates Jira approval, automated intake and manual paid delivery', async () => {
  vi.useFakeTimers()
  const page = mountPage()
  try {
    await page.get('#stage-title-0').trigger('click')
    const flow = page.get('[data-testid="approval-flow"]')
    expect(flow.findAll('.lane').map((lane) => lane.text())).toEqual(['To Do', 'Ready for AI'])
    expect(flow.get('.actions header').text()).toContain('GitHub Actions')
    expect(flow.findAll('details, [data-testid="jobs"], [data-testid="evidence"]')).toHaveLength(0)
    const checks = () => flow.findAll('.actions li').map((item) => item.text())
    expect(checks()).toEqual(en.pipeline.approval.checks)
    expect(flow.get('.handoff').text()).toBe(en.pipeline.approval.move)
    await vi.advanceTimersByTimeAsync(5000)
    expect(flow.get('.handoff').text()).toBe(en.pipeline.approval.does)
    useLocale().setLocale('pt')
    await page.vm.$nextTick()
    expect(checks()).toEqual(pt.pipeline.approval.checks)
    expect(flow.get('.actions ol').attributes('aria-label')).toBe(pt.pipeline.approval.automatic)
    expect(flow.get('.handoff').text()).toBe(pt.pipeline.approval.does)
    await vi.advanceTimersByTimeAsync(5000)
    expect(flow.get('.handoff').text()).toBe(pt.pipeline.approval.move)
    await page.get('#stage-title-0').trigger('click')
    expect(vi.getTimerCount()).toBe(0)
  } finally {
    page.unmount()
    vi.useRealTimers()
    useLocale().setLocale('en')
  }
})
