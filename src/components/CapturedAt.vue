<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { formatDate } from '@/data/format'

const props = defineProps<{ iso: string }>()
const { locale, t } = useLocale()

const text = computed(() =>
  t.value.common.capturedAt.replace('{date}', formatDate(props.iso, locale.value)),
)
</script>

<template>
  <p class="captured-at" data-testid="captured-at">{{ text }}</p>
</template>

<style scoped>
.captured-at {
  margin: var(--space-8) 0 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}
</style>
