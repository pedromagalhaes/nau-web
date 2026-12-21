import { onScopeDispose, ref, type Ref } from 'vue'

const QUERY = '(prefers-reduced-motion: reduce)'

export function useReducedMotion(): Ref<boolean> {
  const reduced = ref(false)
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return reduced
  const media = window.matchMedia(QUERY)
  reduced.value = media.matches
  const update = (event: MediaQueryListEvent) => (reduced.value = event.matches)
  media.addEventListener('change', update)
  onScopeDispose(() => media.removeEventListener('change', update))
  return reduced
}
