<script setup lang="ts">
import PageTitle from '@/components/PageTitle.vue'
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()
</script>

<template>
  <section class="page" data-testid="not-found">
    <PageTitle :title="t.notFound.title" />
    <p>{{ t.notFound.text }}</p>
    <RouterLink to="/">{{ t.notFound.back }}</RouterLink>
  </section>
</template>
