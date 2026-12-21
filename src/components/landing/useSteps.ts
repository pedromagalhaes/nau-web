import { ref, watch, type Ref } from 'vue'
import type { Later } from '@/composables/useSectionStage'

// Counts how many of `count` steps are lit; restarts each time the section becomes active.
export function useSteps(
  props: { active: boolean; later: Later },
  count: () => number,
  first = 300,
  gap = 450,
): Ref<number> {
  const lit = ref(0)
  watch(
    () => props.active,
    (active) => {
      lit.value = 0
      if (!active) return
      for (let index = 0; index < count(); index++) {
        props.later(() => (lit.value = Math.max(lit.value, index + 1)), first + index * gap)
      }
    },
    { immediate: true },
  )
  return lit
}
