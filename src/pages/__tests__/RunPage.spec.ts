import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import RunPage from '../RunPage.vue'
import fixture from '@/data/fixture.json'
import en from '@/i18n/en.json'
import type { SiteData } from '@/data/types'
import { routes } from '@/router'
import { formatDate, formatDuration, formatUsd } from '@/data/format'
import { useLocale } from '@/composables/useLocale'

const data = fixture as SiteData

async function mountRun(id: string, siteData: SiteData = data) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(`/runs#run-${id}`)
  await router.isReady()
  return mount(RunPage, {
    props: { id },
    global: { plugins: [router], provide: { siteData } },
  })
}

describe('RunPage', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('colours the outcome, the risk and each check', async () => {
    const wrapper = await mountRun('9003-1')
    const tones = wrapper
      .findAll('.run__facts [data-testid="status-label"]')
      .map((label) => [label.text(), label.attributes('data-tone')])
    expect(tones).toEqual([
      [en.runs.outcomes.blocked, 'danger'],
      ['R3', 'danger'],
    ])
    const checks = await mountRun('50839273707-1')
    const results = checks.findAll('.run__check [data-testid="status-label"]')
    expect(results.length).toBeGreaterThan(0)
    for (const result of results) {
      expect(result.attributes('data-tone')).toBe(
        result.text() === en.run.passed ? 'success' : 'danger',
      )
    }
  })

  it('shows the details of a run', async () => {
    const demo = data.runs.find((entry) => entry.id === '9008-1')
    if (!demo || demo.issue.source !== 'github-issue') throw new Error('fixture has no runs')
    const { demo: _flag, ...run } = demo
    if (run.issue.source !== 'github-issue') throw new Error('fixture has no runs')
    const wrapper = await mountRun('9008-1', { ...data, runs: [run] })
    expect(wrapper.find('h1').text()).toBe(run.issue.title)

    const links = wrapper.findAll('a')
    const issueLink = links.find((a) => a.attributes('href') === run.issue.url)
    const prLink = links.find((a) => a.attributes('href') === run.pr?.url)
    expect(issueLink?.text()).toContain(String(run.issue.number))
    expect(issueLink?.attributes('rel')).toBe('noopener')
    expect(issueLink?.attributes('target')).toBeUndefined()
    expect(prLink?.text()).toContain(String(run.pr?.number))
    expect(wrapper.text()).toContain(en.runs.outcomes.pr)
    expect(wrapper.text()).toContain(en.run.prState.open)

    const text = wrapper.text()
    expect(text).toContain(run.reason)
    expect(text).toContain(run.risk ?? '-')
    run.checks.forEach((check) => expect(text).toContain(check.name))
    expect(text).toContain(en.run.passed)
    expect(text).toContain(run.model)
    expect(text).toContain(String(run.turns))
    expect(text).toContain(formatUsd(run.costUsd, 'en'))
    expect(text).toContain(formatDuration(run.durationMs, 'en'))
    expect(text).toContain(formatDate(run.createdAt, 'en'))

    const actions = links.find((a) => a.attributes('href') === run.runUrl)
    expect(actions?.exists()).toBe(true)
  })

  it('shows the Jira key and target without linking to a private ticket', async () => {
    const wrapper = await mountRun('9006-1')
    expect(wrapper.find('h1').text()).toBe('NAU-40')
    expect(wrapper.text()).toContain('Jira')
    expect(wrapper.text()).toContain('nau-web')
    expect(wrapper.find('a[href*="issues/"],a[href*="atlassian"]').exists()).toBe(false)
  })

  it('tags a demo run as an example and links nowhere outside the site', async () => {
    const wrapper = await mountRun('9006-1')
    expect(wrapper.find('[data-testid="example-tag"]').text()).toBe(en.common.example)
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    expect(hrefs.every((href) => href && !href.startsWith('http'))).toBe(true)
    expect(wrapper.text()).toContain('#37')
  })

  it('shows no example tag on a real run', async () => {
    const wrapper = await mountRun('50839273707-1')
    expect(wrapper.find('[data-testid="example-tag"]').exists()).toBe(false)
    expect(wrapper.find('a[href$="/nau-web/pull/4"]').exists()).toBe(true)
  })

  it('tells the run as an ordered timeline', async () => {
    const wrapper = await mountRun('50839273707-1')
    const steps = wrapper.findAll('[data-testid="timeline-step"]')
    expect(steps.map((step) => step.attributes('data-step'))).toEqual([
      'ticket',
      'risk',
      'checks',
      'pr',
      'cost',
      'model',
    ])
    expect(steps[1]?.text()).toContain('R1')
    expect(steps[3]?.text()).toContain('#4')
    expect(steps[5]?.text()).toContain('claude-haiku-5-5')
  })

  it('shows the no-PR step in the timeline without a PR', async () => {
    const wrapper = await mountRun('9001-1')
    const pr = wrapper.find('[data-testid="timeline-step"][data-step="pr"]')
    expect(pr.text()).toContain(en.run.noPr)
  })

  it('shows the no-PR line and dashes for a run with nulls', async () => {
    const wrapper = await mountRun('9001-1')
    expect(wrapper.text()).toContain(en.run.noPr)
    expect(wrapper.text()).toContain(en.runs.outcomes.failed)
    expect(wrapper.text()).not.toContain('NaN')
    expect(wrapper.text()).not.toContain('undefined')
  })

  it('shows the not-found state and a link back to the runs for an unknown id', async () => {
    const wrapper = await mountRun('nope')
    expect(wrapper.text()).toContain(en.run.notFound)
    const back = wrapper.findAll('a').find((a) => a.text() === en.run.backToRuns)
    expect(back?.attributes('href')).toMatch(/\/runs$/)
  })

  it('explains the selected risk and resets the selection on run changes', async () => {
    const wrapper = await mountRun('50839273707-1')
    await wrapper.get('[data-step="risk"] button').trigger('click')
    expect(wrapper.get('#run-detail').text()).toContain(en.pipeline.risk.levels.R1.what)
    await wrapper.get('[data-step="checks"] button').trigger('click')
    expect(wrapper.get('#run-detail').text()).toContain('6 of 6')
    await wrapper.setProps({ id: '9001-1' })
    expect(wrapper.get('[data-step="ticket"] button').attributes('aria-pressed')).toBe('true')
    await wrapper.get('[data-step="checks"] button').trigger('click')
    expect(wrapper.get('#run-detail').text()).toContain(en.run.noChecks)
  })
  it('explains known checks while keeping unrecognised checks and failures visible', async () => {
    const run = data.runs[0]!
    const wrapper = await mountRun(run.id, {
      ...data,
      runs: [
        {
          ...run,
          checks: [
            { name: 'type-check', passed: true },
            { name: 'custom', passed: false },
          ],
        },
      ],
    })
    expect(wrapper.get('details p').text()).toBe(en.run.checkInfo.types)
    expect(wrapper.get('.plain').text()).toContain('custom')
    expect(wrapper.get('.plain').text()).toContain(en.run.failed)
    expect(wrapper.get('.score').text()).toBe('1/2')
  })
})
