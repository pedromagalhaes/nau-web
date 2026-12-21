import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import fixture from '@/data/fixture.json'
import type { RunEntry, SiteData } from '@/data/types'
import { useRunFilters } from '../useRunFilters'

const data = fixture as SiteData

const load = () => useRunFilters(ref<RunEntry[]>(data.runs))

describe('useRunFilters', () => {
  it('defaults to date descending with no filters', () => {
    const { visible, sort, direction, outcome, risk, model } = load()
    expect(sort.value).toBe('date')
    expect(direction.value).toBe('desc')
    expect([outcome.value, risk.value, model.value]).toEqual(['all', 'all', 'all'])
    expect(visible.value.map((run) => run.id)).toEqual(data.runs.map((run) => run.id))
    expect(visible.value[0]?.id).toBe('50839273707-1')
  })

  it('keeps only failed runs for the failed outcome', () => {
    const { outcome, visible } = load()
    outcome.value = 'failed'
    expect(visible.value.map((run) => run.id)).toEqual(['9001-1'])
  })

  it('keeps runs with no risk for the none risk filter', () => {
    const { risk, visible } = load()
    risk.value = 'none'
    expect(visible.value.map((run) => run.id)).toEqual(['9004-1', '9002-1', '9001-1'])
    expect(visible.value.every((run) => run.risk === null)).toBe(true)
  })

  it('lists the distinct models', () => {
    const { models } = load()
    expect(models.value).toEqual(['claude-haiku-5-5', 'claude-sonnet-5-5'])
  })

  it('filters by model', () => {
    const { model, visible } = load()
    model.value = 'claude-haiku-5-5'
    expect(visible.value.map((run) => run.id)).toEqual(['50839273707-1', '9006-1'])
  })

  it('sorts by cost ascending with null costs last', () => {
    const { sort, direction, visible } = load()
    sort.value = 'cost'
    direction.value = 'asc'
    const ids = visible.value.map((run) => run.id)
    expect(ids[0]).toBe('50839273707-1')
    expect(ids.slice(-2).sort()).toEqual(['9001-1', '9005-2'])
  })

  it('sorts by cost descending with null costs still last', () => {
    const { sort, direction, visible } = load()
    sort.value = 'cost'
    direction.value = 'desc'
    const runs = visible.value
    expect(runs[0]?.id).toBe('9007-1')
    expect(runs.slice(-2).every((run) => run.costUsd === null)).toBe(true)
  })

  it('sorts by duration with null durations last in both directions', () => {
    const { sort, direction, visible } = load()
    sort.value = 'duration'
    direction.value = 'asc'
    expect(visible.value.at(-1)?.id).toBe('9001-1')
    direction.value = 'desc'
    expect(visible.value.at(-1)?.id).toBe('9001-1')
  })

  it('reset clears every filter but keeps the sort', () => {
    const { outcome, risk, model, sort, reset, visible } = load()
    outcome.value = 'pr'
    risk.value = 'R1'
    model.value = 'claude-sonnet-5-5'
    sort.value = 'cost'
    reset()
    expect([outcome.value, risk.value, model.value]).toEqual(['all', 'all', 'all'])
    expect(sort.value).toBe('cost')
    expect(visible.value).toHaveLength(data.runs.length)
  })
})
