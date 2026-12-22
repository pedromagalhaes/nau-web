<script setup lang="ts">
import { useLocale } from '@/composables/useLocale'
import { SANDBOX_REPO_URL } from '@/config/links'

const { t } = useLocale()
</script>

<template>
  <footer class="footer">
    <p>{{ t.footer.text }}</p>
    <a :href="SANDBOX_REPO_URL" rel="noopener">{{ t.footer.repo }}</a>
    <p class="footer__trademarks" data-testid="trademarks">{{ t.footer.trademarks }}</p>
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

.footer__trademarks {
  flex-basis: 100%;
  margin: 0;
  font-size: var(--text-xs);
}
</style>
