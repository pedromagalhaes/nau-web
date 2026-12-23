import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import RunsTable from '../RunsTable.vue'
import fixture from '@/data/fixture.json'
import en from '@/i18n/en.json'
import type { RunEntry, SiteData } from '@/data/types'
import { routes } from '@/router'
import { formatDuration, formatUsd } from '@/data/format'
import { useLocale } from '@/composables/useLocale'

const data = fixture as SiteData

async function mountTable(runs: RunEntry[] = data.runs) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/runs')
  await router.isReady()
  return mount(RunsTable, {
    props: { runs, sort: 'date', direction: 'desc' },
    global: { plugins: [router] },
  })
}

describe('RunsTable', () => {
  afterEach(() => useLocale().setLocale('en'))

  it('renders a captioned table with one row per run', async () => {
    const wrapper = await mountTable()
    expect(wrapper.find('table caption').exists()).toBe(true)
    expect(wrapper.findAll('tbody tr')).toHaveLength(data.runs.length)
  })

  it('tags demo rows as examples and leaves real rows untagged', async () => {
    const wrapper = await mountTable()
    const rows = wrapper.findAll('tbody tr')
    const tags = rows.map((row) => row.find('[data-testid="example-tag"]'))
    expect(tags.map((tag) => tag.exists())).toEqual(data.runs.map((run) => Boolean(run.demo)))
    expect(tags.filter((tag) => tag.exists()).map((tag) => tag.text())).toEqual(
      data.runs.filter((run) => run.demo).map(() => en.common.example),
    )
    expect(wrapper.findAll('tbody tr:has([data-testid="example-tag"]) a')).toHaveLength(0)
  })

  it('keeps the issue source and GitHub number separate from the repository', async () => {
    const wrapper = await mountTable()
    const sources = wrapper.findAll('.runs-table__source').map((item) => item.text())
    expect(sources).toContain('Jira')
    expect(sources.some((source) => /^GitHub #\d+$/.test(source))).toBe(true)
    expect(sources).toEqual(
      data.runs.map(({ issue }) => (issue.source === 'jira' ? 'Jira' : 'GitHub #' + issue.number)),
    )
    expect(wrapper.findAll('.runs-table__repo').map((cell) => cell.text())).toEqual(
      data.runs.map((run) => run.targetRepo),
    )
  })

  it('formats each row with its values', async () => {
    const wrapper = await mountTable()
    const first = wrapper.findAll('tbody tr')[0]
    const text = first?.text() ?? ''
    const run = data.runs[0] as RunEntry
    expect(text).toContain(run.issue.title)
    expect(text).toContain(en.runs.outcomes.pr)
    expect(text).toContain(run.risk ?? '-')
    expect(text).toContain(run.model)
    expect(text).toContain(formatUsd(run.costUsd, 'en'))
    expect(text).toContain(formatDuration(run.durationMs, 'en'))
  })

  it('shows dashes for null values and no NaN or undefined', async () => {
    const wrapper = await mountTable(data.runs.filter((run) => run.id === '9001-1'))
    const row = wrapper.get('tbody tr')
    const cells = row.findAll('td').map((cell) => cell.text())
    expect(cells).toContain('-')
    expect(cells.filter((cell) => cell === '-').length).toBeGreaterThanOrEqual(3)
    const text = wrapper.text()
    expect(text).not.toContain('NaN')
    expect(text).not.toContain('undefined')
  })

  it('colours the outcome and the risk of each row', async () => {
    const run = data.runs.find((entry) => entry.outcome === 'blocked' && entry.risk === 'R3')!
    const wrapper = await mountTable([run])
    const labels = wrapper.findAll('[data-testid="status-label"]')
    expect(labels.map((label) => [label.text(), label.attributes('data-tone')])).toEqual([
      [en.runs.outcomes.blocked, 'danger'],
      ['R3', 'danger'],
    ])
  })

  it('links only real runs to GitHub Actions', async () => {
    const wrapper = await mountTable()
    const links = wrapper.findAll('tbody a')
    expect(links.map((link) => link.attributes('href'))).toEqual(
      data.runs.filter((run) => !run.demo && run.runUrl).map((run) => run.runUrl),
    )
    for (const link of links) {
      expect(link.attributes('title')).toBe(en.run.actions)
      expect(link.attributes('target')).toBe('_blank')
    }
  })

  it('marks the sorted column with aria-sort', async () => {
    const wrapper = await mountTable()
    const headers = wrapper.findAll('thead th')
    const dateHeader = headers.find((th) => th.text().includes(en.runs.columns.date))
    const costHeader = headers.find((th) => th.text().includes(en.runs.columns.cost))
    expect(dateHeader?.attributes('aria-sort')).toBe('descending')
    expect(costHeader?.attributes('aria-sort')).toBe('none')
    expect(dateHeader?.find('button').exists()).toBe(true)
  })

  it('labels each cell with its column for the narrow layout', async () => {
    const wrapper = await mountTable()
    const labels = wrapper
      .findAll('tbody tr')[0]
      ?.findAll('td')
      .map((td) => td.attributes('data-label'))
    expect(labels).toEqual([
      en.runs.columns.date,
      en.runs.columns.issue,
      en.run.target,
      en.runs.columns.outcome,
      en.runs.columns.risk,
      en.runs.columns.model,
      en.runs.columns.cost,
      en.runs.columns.duration,
    ])
  })
})
