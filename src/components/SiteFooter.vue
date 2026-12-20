<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'
import { SANDBOX_REPO_URL } from '@/config/links'

const { t } = useLocale()
</script>

<template>
  <footer class="footer">
    <p>{{ t.footer.text }}</p>
    <a :href="SANDBOX_REPO_URL" rel="noopener">{{ t.footer.repo }}</a>
  </footer>
</template>

<style scoped>
.footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-8) var(--space-6);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.footer a {
  color: var(--color-text);
}
</style>
