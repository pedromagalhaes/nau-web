<script setup lang="ts">
import { ref } from 'vue'
import BaseIcon from '@/components/icons/BaseIcon.vue'
import ReplayButton from './ReplayButton.vue'

defineProps<{
  topic: 'roadmap' | 'response'
  items: { title: string; text: string; phase?: string }[]
  label: string
}>()
const selected = ref(0)
const replay = ref(0)
const icons = {
  roadmap: [
    'M5 12l5 5L20 6',
    'M3 5h6v6H3zM15 13h6v6h-6zM9 8h6q3 0 3 3v2M5 15v4h5',
    'M4 21V4m0 1q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
  ],
  response: [
    'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M10 7v4m0 2v.1',
    'M12 3 4 6v6q0 5 8 9 8-4 8-9V6zM9 12h6',
    'M3 12l4 4 9-10m-5 8 3 3 8-10',
  ],
}
</script>
<template>
  <div class="timeline" :data-timeline="topic">
    <ol :key="replay" :aria-label="label">
      <li v-for="(item, index) in items" :key="index">
        <button
          type="button"
          :aria-pressed="selected === index"
          :aria-controls="topic + '-info'"
          @click="selected = index"
        >
          <BaseIcon :name="topic + '-' + index"><path :d="icons[topic][index]" /></BaseIcon>
          <span>
            <small v-if="item.phase">{{ item.phase }}</small>
            {{ item.title }}
          </span>
        </button>
      </li>
    </ol>
    <ReplayButton @click="replay++" />
    <p :id="topic + '-info'" aria-live="polite">
      <span :key="selected">{{ items[selected]?.text }}</span>
    </p>
  </div>
</template>
<style scoped>
.timeline {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-bg);
  container-type: inline-size;
}
ol {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: var(--space-8) var(--space-6) var(--space-6);
  margin: 0;
  list-style: none;
  background:
    radial-gradient(var(--color-border) 0.8px, transparent 1px) center / var(--space-4)
      var(--space-4),
    linear-gradient(120deg, var(--color-bg), var(--color-accent-wash));
}
li {
  position: relative;
}
li + li::before {
  content: '';
  position: absolute;
  top: var(--space-6);
  width: 100%;
  right: 50%;
  height: 2px;
  background: var(--color-accent);
  transform-origin: left;
}
button {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  width: 100%;
  padding: 0 var(--space-2);
  background: none;
  border: none;
  align-items: center;
  cursor: pointer;
  font: 600 var(--text-base)/1.35 var(--font-display);
  color: var(--color-text);
}
.icon {
  box-sizing: border-box;
  width: var(--space-12);
  height: var(--space-12);
  padding: var(--space-3);
  background: var(--color-bg);
  border: 1px solid var(--color-accent);
  color: var(--color-accent);
  border-radius: var(--radius-md);
  position: relative;
  z-index: 1;
  transition: transform var(--transition);
}
button:is(:hover, :focus-visible) .icon {
  transform: translateY(-3px);
}
button[aria-pressed='true'] .icon {
  background: var(--color-accent);
  color: var(--color-on-accent);
  box-shadow: 0 0 0 var(--space-1) var(--color-accent-wash);
}
button[aria-pressed='true'] span {
  color: var(--color-accent-strong);
}
small {
  display: block;
  color: var(--color-text-muted);
  font: 600 var(--text-xs)/1.5 var(--font-sans);
  margin-bottom: var(--space-1);
}
li:first-child small {
  color: var(--color-success);
}
p {
  margin: 0;
  padding: var(--space-4);
  border-top: 1px solid var(--color-border);
  font-size: var(--text-sm);
  line-height: 1.55;
  text-align: center;
}
p span {
  display: block;
  max-width: 76ch;
  margin: auto;
}
@container (max-width:620px) {
  ol {
    grid-template-columns: 1fr;
    padding: var(--space-4);
    gap: var(--space-4);
  }
  button {
    flex-direction: row;
    text-align: left;
    padding: 0 var(--space-6) 0 0;
    font-size: var(--text-sm);
  }
  li + li::before {
    top: auto;
    bottom: 50%;
    left: var(--space-6);
    width: 2px;
    height: calc(100% + var(--space-4));
    transform-origin: top;
  }
  p {
    text-align: left;
  }
}
@media (prefers-reduced-motion: no-preference) {
  li + li::before {
    animation: connect 0.65s 0.2s backwards;
  }
  li:last-child::before {
    animation-delay: 1s;
  }
  .icon {
    animation: pulse 0.5s;
  }
  li:nth-child(2) .icon {
    animation-delay: 0.75s;
  }
  li:last-child .icon {
    animation-delay: 1.55s;
  }
  p span {
    animation: enter 0.25s;
  }
}
@keyframes connect {
  from {
    transform: scale(0);
  }
}
@keyframes pulse {
  50% {
    transform: scale(1.09);
    box-shadow: 0 0 0 var(--space-2) var(--color-accent-wash);
  }
}
@keyframes enter {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}
</style>
