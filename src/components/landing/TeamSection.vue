<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useLocale } from '@/composables/useLocale'

const { t } = useLocale()
</script>

<template>
  <h2 class="landing-title">{{ t.landing.team.title }}</h2>
  <p class="landing-lead">{{ t.landing.team.text }}</p>
  <RouterLink to="/in-your-team" class="team__link">{{ t.landing.team.link }} →</RouterLink>
</template>

<style scoped>
.team__link {
  display: inline-block;
  margin-top: var(--space-4);
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--section-accent);
  text-decoration: none;
}

.team__link:hover {
  text-decoration: underline;
}
</style>
