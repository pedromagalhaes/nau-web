import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import en from '@/i18n/en.json'
import pt from '@/i18n/pt.json'

async function freshUseLocale() {
  vi.resetModules()
  return (await import('../useLocale')).useLocale
}

describe('useLocale', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => localStorage.clear())

  it('starts in English', async () => {
    const useLocale = await freshUseLocale()
    const { locale, t } = useLocale()
    expect(locale.value).toBe('en')
    expect(t.value.nav).toEqual(en.nav)
  })

  it('switches to Portuguese, sets the page language and remembers the choice', async () => {
    const useLocale = await freshUseLocale()
    const { setLocale, t } = useLocale()
    setLocale('pt')
    expect(t.value.nav).toEqual(pt.nav)
    expect(document.documentElement.lang).toBe('pt')
    expect(localStorage.getItem('nau-locale')).toBe('pt')
  })

  it('starts in the remembered language', async () => {
    localStorage.setItem('nau-locale', 'pt')
    const useLocale = await freshUseLocale()
    expect(useLocale().locale.value).toBe('pt')
  })

  it('ignores an unknown remembered value', async () => {
    localStorage.setItem('nau-locale', 'xx')
    const useLocale = await freshUseLocale()
    expect(useLocale().locale.value).toBe('en')
  })
})
