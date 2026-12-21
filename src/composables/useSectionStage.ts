import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { useReducedMotion } from './useReducedMotion'

export type Later = (fn: () => void, ms: number) => void

export function useSectionStage(el: Ref<HTMLElement | null>, threshold = 0.55) {
  const active = ref(false)
  const reduced = useReducedMotion()
  const timers = new Set<ReturnType<typeof setTimeout>>()
  let observer: IntersectionObserver | null = null

  function clearTimers() {
    timers.forEach((timer) => clearTimeout(timer))
    timers.clear()
  }

  const later: Later = (fn, ms) => {
    if (reduced.value) return fn()
    if (!active.value) return
    const timer = setTimeout(() => {
      timers.delete(timer)
      fn()
    }, ms)
    timers.add(timer)
  }

  watch(
    active,
    (isActive) => {
      if (!isActive) clearTimers()
    },
    { flush: 'sync' },
  )

  onMounted(() => {
    if (typeof IntersectionObserver === 'undefined' || !el.value) {
      active.value = true
      return
    }
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        if (entry) active.value = entry.isIntersecting
      },
      { threshold },
    )
    observer.observe(el.value)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    active.value = false
    clearTimers()
  })

  return { active, later }
}
