<script setup lang="ts">
import AgentGuardrails from './AgentGuardrails.vue'
defineProps<{ open: boolean }>()
</script>
<template>
  <div class="security">
    <AgentGuardrails :open="open" />
  </div>
</template>
<style scoped>
.security {
  font-size: var(--text-sm);
  line-height: 1.55;
}
</style>
