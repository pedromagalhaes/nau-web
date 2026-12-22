<script setup lang="ts">
import { computed, provide } from 'vue'
import { useRoute } from 'vue-router'
import SiteFooter from '@/components/SiteFooter.vue'
import SiteNav from '@/components/SiteNav.vue'
import { SITE_DATA_KEY, siteData } from '@/data'

provide(SITE_DATA_KEY, siteData)

const route = useRoute()
const bleed = computed(() => route.name === 'home')
</script>

<template>
  <SiteNav />
  <main class="main" :class="{ 'main--bleed': bleed }">
    <RouterView />
  </main>
  <SiteFooter />
</template>

<style>
a {
  color: var(--color-accent);
}
</style>

<style scoped>
.main {
  width: min(1100px, 100%);
  min-height: 70vh;
  margin: 0 auto;
  padding: var(--space-12) var(--space-6);
}

.main--bleed {
  width: 100%;
  padding: 0;
}
</style>
