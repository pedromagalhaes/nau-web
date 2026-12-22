<script setup lang="ts">
defineProps<{ text: string; count: number }>()
</script>

<template>
  <span
    >{{ text.slice(0, Math.max(0, count))
    }}<span v-if="count < text.length" class="pending" :class="{ cursor: count >= 0 }">{{
      text.slice(Math.max(0, count))
    }}</span></span
  >
</template>

<style scoped>
.pending {
  color: transparent;
}
.cursor::before {
  content: '';
  position: absolute;
  border-left: 2px solid var(--color-accent);
  height: 1.2em;
}
</style>
