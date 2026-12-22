<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '@/components/icons/BaseIcon.vue'
import { useLocale } from '@/composables/useLocale'
import { AGENT_CPUS, AGENT_MEMORY_GIB } from '@/config/limits'
import { formatCount } from '@/data/format'

const { t, locale } = useLocale()
const copy = computed(() => t.value.pipeline.isolation)
</script>

<template>
  <div class="resources" role="note">
    <div class="hardware">
      <b>{{ copy.ubuntu }}</b>
      <span
        ><BaseIcon name="processor"
          ><rect x="5" y="5" width="14" height="14" rx="2" /><path
            d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z" /></BaseIcon
        >4 vCPU</span
      >
      <span
        ><BaseIcon name="ram"
          ><path d="M2 6h20v11H2zM5 10v3m4-3v3m4-3v3m4-3v3M6 17v2m6-2v2m6-2v2" /></BaseIcon
        >16 GB RAM</span
      >
      <span
        ><BaseIcon name="ssd"><path d="M2 14l4-9h12l4 9v5H2zM2 14h20m-5 2.5h2" /></BaseIcon>14 GB
        SSD</span
      >
    </div>
    <div class="limits">
      <b>{{ copy.limits }}</b>
      <span>
        <BaseIcon name="cpu">
          <rect x="5" y="5" width="14" height="14" rx="2" /><rect
            x="9"
            y="9"
            width="6"
            height="6"
            rx="1"
          />
          <path
            v-for="angle in [0, 90, 180, 270]"
            :key="angle"
            :transform="`rotate(${angle} 12 12)`"
            d="M8 2v3m4-3v3m4-3v3"
          />
        </BaseIcon>
        {{ copy.cpu.replace('{count}', formatCount(AGENT_CPUS, locale)) }}
      </span>
      <span>
        <BaseIcon name="memory">
          <path
            d="M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zM3 15h18M7 17v1m5-1v1m5-1v1M7 9v3m5-3v3m5-3v3"
          />
        </BaseIcon>
        {{ copy.memory.replace('{count}', formatCount(AGENT_MEMORY_GIB, locale)) }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.resources,
.hardware,
.limits,
span {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-3);
}
.resources {
  margin-block: var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  column-gap: var(--space-6);
}
span {
  gap: var(--space-1);
}
span svg {
  width: var(--space-4);
  height: var(--space-4);
}
@container (max-width: 640px) {
  .resources {
    flex-direction: column;
  }
  .hardware,
  .limits {
    column-gap: var(--space-2);
  }
}
@container (max-width: 365px) {
  b {
    width: 100%;
    text-align: center;
  }
}
</style>
