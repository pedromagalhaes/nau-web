import * as format from '@pedromagalhaes/nau-lib-core'
import type { Locale } from '@/i18n/types'

const INTL_LOCALE: Record<Locale, string> = { en: 'en-GB', pt: 'pt-PT' }

export const formatUsd = (value: number | null, locale: Locale) =>
  format.formatUsd(value, INTL_LOCALE[locale])
export const formatDuration = (ms: number | null, locale: Locale) =>
  format.formatDuration(ms, INTL_LOCALE[locale])
export const formatDate = (iso: string, locale: Locale) =>
  format.formatDate(iso, INTL_LOCALE[locale])
export const formatShare = (value: number | null, locale: Locale) =>
  format.formatShare(value, INTL_LOCALE[locale])
export const formatCount = (value: number, locale: Locale) =>
  format.formatCount(value, INTL_LOCALE[locale])
