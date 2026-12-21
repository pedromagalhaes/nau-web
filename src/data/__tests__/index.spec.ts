import { describe, expect, it } from 'vitest'
import { siteData } from '../index'
import fixture from '../fixture.json'
import demo from '../demo.json'

describe('siteData', () => {
  it('adds the demo runs when no snapshot exists', () => {
    expect(siteData.runs.filter((r) => r.demo)).toHaveLength(12)
    expect(siteData.runs).toHaveLength(fixture.runs.length + demo.runs.length)
  })

  it('orders runs newest first', () => {
    const dates = siteData.runs.map((r) => r.createdAt)
    expect(dates).toEqual([...dates].sort().reverse())
  })
})
