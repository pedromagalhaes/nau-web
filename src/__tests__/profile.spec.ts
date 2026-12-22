// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('declares the approved Vue web profile and supplies its required scripts', () => {
  const config = readFileSync('nau.config.yml', 'utf8')
  expect(config.trim().split(/\r?\n/)).toEqual(['version: 1', 'stack: vue', 'profile: web'])
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'))
  for (const check of ['lint', 'format:check', 'type-check', 'test', 'build-only', 'test:e2e']) {
    expect(scripts[check]).toMatch(/\S/)
  }
})
