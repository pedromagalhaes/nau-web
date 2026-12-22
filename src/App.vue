<script setup lang="ts">
import { computed, provide } from 'vue'
import { useRoute } from 'vue-router'
import SiteFooter from '@/components/SiteFooter.vue'
import SiteNav from '@/components/SiteNav.vue'
import { SITE_DATA_KEY, siteData } from '@/data'

provide(SITE_DATA_KEY, siteData)

const route = useRoute()
const bleed = computed(() => Boolean(route.meta.section))
</script>

<template>
  <SiteNav />
  <main class="main" :class="bleed ? 'main--bleed' : 'site-container'">
    <RouterView />
  </main>
  <SiteFooter />
</template>

<style>
.site-container {
  --site-gutter: var(--space-6);
  width: min(var(--content-width), 100% - 2 * var(--site-gutter));
  margin-inline: auto;
}

@media (max-width: 760px) {
  .site-container {
    --site-gutter: var(--space-4);
  }
}

@media (max-width: 380px) {
  .site-container {
    --site-gutter: var(--space-2);
  }
}

a {
  color: var(--color-accent);
}
</style>

<style scoped>
.main {
  min-height: 70vh;
  padding-block: var(--space-12);
}

.main--bleed {
  width: 100%;
  padding: 0;
}
</style>
