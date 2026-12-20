import { computed, ref, watchEffect } from 'vue'
import { copy, defaultLocale, LOCALE_STORAGE_KEY, locales, type Locale } from '@/i18n'

function storedLocale(): Locale {
  try {
    const value = localStorage.getItem(LOCALE_STORAGE_KEY)
    return locales.includes(value as Locale) ? (value as Locale) : defaultLocale
  } catch {
    return defaultLocale
  }
}

const locale = ref<Locale>(storedLocale())

watchEffect(
  () => {
    if (typeof document !== 'undefined') document.documentElement.lang = locale.value
  },
  { flush: 'sync' },
)

export function useLocale() {
  const t = computed(() => copy[locale.value])

  function setLocale(next: Locale) {
    locale.value = next
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next)
    } catch {
      // Private mode or storage disabled: the choice lasts for this visit only.
    }
  }

  return { locale, locales, t, setLocale }
}
