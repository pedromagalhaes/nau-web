import { describe, expect, it } from 'vitest'
import en from '../en.json'
import pt from '../pt.json'

function keyPaths(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return [prefix]
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  )
}

describe('copy files', () => {
  it('have exactly the same keys in English and Portuguese', () => {
    expect(keyPaths(pt).sort()).toEqual(keyPaths(en).sort())
  })
})
