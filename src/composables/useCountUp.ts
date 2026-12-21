import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { useReducedMotion } from './useReducedMotion'

const easeOut = (progress: number) => 1 - (1 - progress) ** 3

export function useCountUp(
  target: Ref<number | null>,
  active: Ref<boolean>,
  durationMs = 1200,
): Ref<number | null> {
  const value = ref<number | null>(null)
  const reduced = useReducedMotion()
  let frame: number | null = null

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
  }

  function run() {
    stop()
    const end = target.value
    if (end === null) return (value.value = null)
    if (reduced.value || typeof requestAnimationFrame !== 'function') return (value.value = end)
    if (!active.value) return (value.value = 0)
    value.value = 0
    let start: number | null = null
    const step = (now: number) => {
      start ??= now
      const progress = Math.min(1, (now - start) / durationMs)
      value.value = progress === 1 ? end : end * easeOut(progress)
      frame = progress === 1 ? null : requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }

  watch([target, active, reduced], run, { immediate: true })
  onBeforeUnmount(stop)
  return value
}
