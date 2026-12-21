import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = join(__dirname, '..')
const tokensCss = readFileSync(
  join(root, '../node_modules/@pedromagalhaes/nau-lib-ui/dist/tokens.css'),
  'utf8',
)

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : files(path)
    return /\.(vue|css)$/.test(name) ? [path] : []
  })
}

const defined = (css: string) => new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))

describe('custom properties', () => {
  it('only uses properties that the library or the app defines', () => {
    const sources = files(root).map((path) => [path, readFileSync(path, 'utf8')] as const)
    const known = defined(tokensCss + sources.map(([, text]) => text).join('\n'))
    const missing = sources.flatMap(([path, text]) =>
      [...text.matchAll(/var\((--[\w-]+)\)/g)]
        .map((m) => m[1])
        .filter((name) => !known.has(name))
        .map((name) => `${path.slice(root.length + 1)}: ${name}`),
    )
    expect(missing).toEqual([])
  })
})
