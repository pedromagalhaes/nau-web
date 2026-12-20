<script setup lang="ts">
import { provide } from 'vue'
import SiteFooter from '@/components/SiteFooter.vue'
import SiteNav from '@/components/SiteNav.vue'
import { SITE_DATA_KEY, siteData } from '@/data'

provide(SITE_DATA_KEY, siteData)
</script>

<template>
  <SiteNav />
  <main class="main">
    <RouterView />
  </main>
  <SiteFooter />
</template>

<style scoped>
.main {
  width: min(1100px, 100%);
  min-height: 70vh;
  margin: 0 auto;
  padding: var(--space-12) var(--space-6);
}
</style>
