import en from './en.json'
import pt from './pt.json'
import type { Locale, SiteCopy } from './types'

export const copy: Record<Locale, SiteCopy> = { en, pt }
export const locales: Locale[] = ['en', 'pt']
export const defaultLocale: Locale = 'en'
export const LOCALE_STORAGE_KEY = 'nau-locale'

export type { Locale, SiteCopy }
