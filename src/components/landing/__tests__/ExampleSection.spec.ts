import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import PipelinePage from '@/pages/PipelinePage.vue'
import en from '@/i18n/en.json'
import { routes } from '@/router'
import { nau4 } from './sectionTestUtils'

function pipeline(run: typeof nau4 | null = nau4) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  return mount(PipelinePage, { props: { run, embedded: true }, global: { plugins: [router] } })
}

describe('Real run in the pipeline', () => {
  it('keeps the examples inside the diagrams without repeated run links', async () => {
    const page = pipeline()
    const buttons = page.findAll('[data-testid="pipeline-diagram"] h3 button')
    const flows = ['approval-flow', 'isolation-flow', 'risk', 'pr-flow', 'review-flow']
    expect(buttons).toHaveLength(flows.length)
    for (const [index, button] of buttons.entries()) {
      await button.trigger('click')
      expect(page.findAll('button[aria-expanded=true]')).toHaveLength(1)
      const step = page.get('#' + button.attributes('aria-controls'))
      expect(step.find('[data-testid="' + flows[index] + '"]').exists()).toBe(true)
      expect(step.findAll('[data-testid="example-link"],.fact,.case')).toHaveLength(0)
      await button.trigger('click')
      expect(button.attributes('aria-expanded')).toBe('false')
    }
    page.unmount()
  })
  it('derives risk, checks and PR from the snapshot', async () => {
    const page = pipeline({
      ...nau4,
      risk: 'R2',
      checks: [{ name: 'test', passed: false }],
      pr: null,
    })
    const buttons = page.findAll('[data-testid="pipeline-diagram"] button')
    await buttons[2]!.trigger('click')
    expect(page.findAll('.checks .mark')).toHaveLength(1)
    expect(page.get('.levels [aria-current]').text()).toContain('R2')
    expect(page.get('.checks .failed').attributes('aria-label')).toBe(en.run.failed)
    expect(page.get('.checks li').text()).toContain(en.pipeline.risk.labels.test)
    await buttons[3]!.trigger('click')
    expect(page.find('.fact').exists()).toBe(false)
    expect(page.get('[data-testid="pr-flow"]').text()).toContain(en.run.noPr)
    expect(page.find('.request').exists()).toBe(false)
  })
  it('keeps the explorer available without attributing the story to missing, demo or unrelated runs', async () => {
    for (const run of [null, { ...nau4, demo: true as const }, { ...nau4, id: 'another' }]) {
      const page = pipeline(run)
      expect(page.find('.fact').exists()).toBe(false)
      expect(page.find('.case').exists()).toBe(false)
      const stage = page.findAll('button')[1]!
      await stage.trigger('click')
      expect(stage.attributes('aria-expanded')).toBe('true')
    }
  })
})

it('shows one compact Jira card connected to GitHub Actions', async () => {
  const page = pipeline()
  const triggers = page.findAll('h3 button')
  await triggers[0]!.trigger('click')
  const ticket = page.get('[data-testid="jira-ticket"]')
  const step = page.get('#pipeline-step-0')
  expect(step.get('[data-testid="approval-flow"]').text()).toContain('Ready for AI')
  expect(step.findAll('[data-testid="example-link"]')).toHaveLength(0)
  expect(ticket.findAll('header img[alt="Jira"]')).toHaveLength(2)
  expect(ticket.get('header').text()).toBe('')
  expect(ticket.text().match(/NAU-4/g)).toHaveLength(1)
  expect(ticket.find('details').exists()).toBe(false)
  expect(ticket.find('button').exists()).toBe(false)
  expect(ticket.get('.card span').text()).toBe('Update the homepage headline')
  expect(ticket.text()).not.toContain(en.pipeline.ticket.description)
  expect(ticket.findAll('li, .pending')).toHaveLength(0)
  expect(step.get('.actions header').text()).toBe('GitHub Actions')
  await triggers[1]!.trigger('click')
  expect(page.find('[data-testid="jira-ticket"]').exists()).toBe(false)
})

it('explains the three network roles and the boundaries of isolation', async () => {
  const page = pipeline()
  await page.findAll('h3 button')[1]!.trigger('click')
  const flow = page.get('[data-testid="isolation-flow"]')
  const infra = flow.get('[data-testid="agent-infrastructure"]')
  expect(infra.text()).toBe('GitHub Actions')
  expect(infra.find('[data-icon="ubuntu"]').exists()).toBe(false)
  expect(flow.find('[role="note"]').exists()).toBe(false)
  expect(flow.text()).not.toMatch(/vCPU|GiB RAM|GB SSD/)
  expect(flow.get('#isolation-info').text()).toBe(
    en.pipeline.isolation.blocked + '. ' + en.pipeline.steps.box.does,
  )
  expect(flow.findAll('.barrier')).toHaveLength(1)
  const nodes = flow.findAll('button.node')
  expect(nodes).toHaveLength(3)
  for (const [index, key] of (['agent', 'proxy', 'model'] as const).entries()) {
    await nodes[index]!.trigger('click')
    expect(nodes[index]!.attributes('aria-pressed')).toBe('true')
    expect(flow.get('.node[aria-pressed="true"] span').text()).toBe(en.security.nodes[key].title)
    expect(flow.findAll('#isolation-info .rule')).toHaveLength(1)
    expect(flow.get('#isolation-info').text()).toContain(
      key === 'agent' ? en.pipeline.isolation.blocked : en.pipeline.isolation[key],
    )
  }
  expect(flow.get('.source small').text()).toBe('Claude Code')
  expect(flow.get('.result small').text()).toBe('Claude Haiku 5.5')
  expect(flow.get('.barrier').text()).not.toContain('Git history')
  expect(flow.text()).not.toContain(en.pipeline.isolation.title)
  expect(flow.get('[role="group"]').attributes('aria-label')).toBe(en.pipeline.isolation.title)
  expect(flow.findAll('.environment').map((item) => item.text())).toEqual([
    'Docker',
    'Docker',
    'Anthropic API',
  ])
  expect(flow.findAll('.environment [data-icon="docker"]')).toHaveLength(2)
  expect(flow.findAll('.circuit')).toHaveLength(1)
  expect(flow.get('.source [data-icon]').attributes('data-icon')).toBe('claude-code')
  expect(flow.get('.result [data-icon]').attributes('data-icon')).toBe('claude')
  expect(flow.get('.core [data-icon]').attributes('data-icon')).toBe('sealed')
  const diagram = flow.get('.diagram.playing').element
  await flow.get('.replay').trigger('click')
  expect(flow.get('.diagram.playing').element).not.toBe(diagram)
  expect(flow.get('.result').attributes('aria-pressed')).toBe('true')
  await flow.get('.source').trigger('animationstart')
  expect(flow.get('.barrier b').text()).toBe(en.pipeline.isolation.blocked)
  expect(flow.findAll('details')).toHaveLength(0)
  expect(flow.get('.barrier').text()).toContain(en.pipeline.isolation.blocked)
})

it('stops at R3 without starting checks', async () => {
  const page = pipeline({ ...nau4, risk: 'R3', outcome: 'blocked', checks: [], pr: null })
  await page.get('#stage-title-2').trigger('click')
  const flow = page.get('[data-testid="risk"]')
  expect(flow.get('[aria-current]').text()).toContain('blocked')
  expect(flow.findAll('.checks, .wire, .replay')).toHaveLength(0)
  expect(flow.text()).toContain(en.run.noChecks)
  expect(flow.get('.rule').text()).toBe(en.pipeline.risk.blocked)
})

it('publishes the three NAU-4 files as a single linked proposal', async () => {
  const page = pipeline()
  await page.get('#stage-title-3').trigger('click')
  const flow = page.get('[data-testid="pr-flow"]')
  expect(flow.get('.branch').text()).toBe('ai/jira-NAU-4-10045')
  expect(flow.findAll('ul li code').map((item) => item.text())).toEqual([
    'src/i18n/en.json',
    'src/i18n/pt.json',
    'src/pages/__tests__/HomePage.spec.ts',
  ])
  expect(flow.get('.added').text()).toBe('+10')
  expect(flow.get('.removed').text()).toBe('−2')
  expect(flow.get('.request a').attributes('href')).toBe(nau4.pr?.url)
  expect(flow.get('.request b').text()).toContain('#4')
  expect(flow.get('.badges').text()).toContain('6/6')
  expect(flow.get('.badges').text()).toContain('R1')
})

it('uses the recorded PR number and draft outcome when a link is unavailable', async () => {
  const page = pipeline({
    ...nau4,
    risk: 'R2',
    outcome: 'pr_draft',
    pr: { number: 7, url: null, state: 'open' },
  })
  await page.get('#stage-title-3').trigger('click')
  const flow = page.get('[data-testid="pr-flow"]')
  expect(flow.get('.request b').text()).toContain('Draft pull request #7')
  expect(flow.find('.request a').exists()).toBe(false)
})

it('explores decisions without showing the run footer', async () => {
  const page = pipeline()
  await page.get('#stage-title-4').trigger('click')
  const flow = page.get('[data-testid="review-flow"]')
  expect(flow.find('.example').exists()).toBe(false)
  expect(flow.get('#review-info').text()).toBe(en.pipeline.steps.review.does)
  for (const key of ['changes', 'reject', 'merge'] as const) {
    const option = flow.get('button.' + key)
    await option.trigger('click')
    expect(option.attributes('aria-pressed')).toBe('true')
    expect(flow.findAll('[aria-pressed="true"]')).toHaveLength(1)
    expect(flow.get('#review-info').text()).toBe(en.pipeline.review.choices[key].text)
    expect(flow.find('.fact').exists()).toBe(false)
  }
  await flow.get('.replay').trigger('click')
  expect(flow.findAll('[aria-pressed="true"]')).toHaveLength(0)
})

it('keeps the review choices available without a recorded merge', async () => {
  for (const run of [
    null,
    { ...nau4, pr: null },
    { ...nau4, pr: { number: 4, url: null, state: 'open' as const } },
  ]) {
    const page = pipeline(run)
    await page.get('#stage-title-4').trigger('click')
    expect(page.find('.exception').exists()).toBe(false)
    expect(page.findAll('.options button')).toHaveLength(3)
  }
})
