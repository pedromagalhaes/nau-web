import type { Locale } from '@/i18n/types'

const INTL_LOCALE: Record<Locale, string> = { en: 'en-GB', pt: 'pt-PT' }

export function formatUsd(value: number | null, locale: Locale): string {
  if (value === null) return '-'
  // Up to 3 decimals for sub-cent values so 0.007 does not render as $0.00.
  const small = value > 0 && value < 0.01
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: small ? 3 : 2,
  }).format(value)
}

export function formatDuration(ms: number | null, locale: Locale): string {
  if (ms === null) return '-'
  const intl = INTL_LOCALE[locale]
  const totalSeconds = Math.round(ms / 1000)
  const unit = (value: number, unit: 'minute' | 'second') =>
    new Intl.NumberFormat(intl, { style: 'unit', unit, unitDisplay: 'short' }).format(value)

  if (totalSeconds < 60) return unit(totalSeconds, 'second')
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (seconds === 0) return unit(minutes, 'minute')
  return `${unit(minutes, 'minute')} ${unit(seconds, 'second')}`
}

export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(iso))
}

export function formatShare(value: number | null, locale: Locale): string {
  if (value === null) return '-'
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatCount(value: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(value)
}
