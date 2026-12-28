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
  it('keeps run recovery instructions separate from the roadmap in both languages', () => {
    expect(en.runs.empty).toBe(
      'No runs match these filters. Try changing one filter. To see all runs, select “Clear filters”.',
    )
    expect(pt.runs.empty).toBe(
      'Nenhuma execução corresponde a estes filtros. Experimenta alterar um filtro. Para ver todas as execuções, seleciona «Limpar filtros».',
    )
    expect(en.roadmap.empty).toBe('No items match these filters.')
    expect(pt.roadmap.empty).toBe('Não há itens com estes filtros.')
  })

  it('have exactly the same keys in English and Portuguese', () => {
    expect(keyPaths(pt).sort()).toEqual(keyPaths(en).sort())
  })
})
