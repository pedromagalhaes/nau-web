<script setup lang="ts">
import PageBand from '@/components/PageBand.vue'
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()
</script>

<template>
  <section class="page" data-testid="not-found">
    <PageBand scene="missing" :title="t.notFound.title" :intro="t.notFound.text">
      <RouterLink class="not-found__back" to="/">{{ t.notFound.back }}</RouterLink>
    </PageBand>
  </section>
</template>

<style scoped>
.not-found__back {
  display: inline-block;
  margin-top: var(--space-6);
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: var(--color-on-accent);
  font-weight: 700;
  text-decoration: none;
}
</style>
