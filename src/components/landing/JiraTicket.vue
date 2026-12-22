<script setup lang="ts">
import { computed, ref, onBeforeUnmount, onMounted, watch } from 'vue'
import { useLocale } from '@/composables/useLocale'
import type { RunEntry } from '@/data/types'
import { ticketKey } from './runFacts'
import { useReducedMotion } from '@/composables/useReducedMotion'
import ApprovalFlow from './ApprovalFlow.vue'
import TicketText from './TicketText.vue'
import jiraLight from '@/assets/logos/jira-light.svg'
import jiraDark from '@/assets/logos/jira-dark.svg'

defineProps<{ run: RunEntry }>()
const { t, locale } = useLocale()
const ticket = computed(() => t.value.pipeline.ticket)
const reduced = useReducedMotion()
const fields = computed(() => [
  ticket.value.title,
  ticket.value.description,
  ...ticket.value.criteria,
])
const position = ref(Infinity)
const counts = computed(() => {
  let start = 0
  return fields.value.map((text) => {
    const count = position.value - start
    start += text.length
    return count
  })
})
let frame = 0
function finish() {
  if (frame) cancelAnimationFrame(frame)
  frame = 0
  position.value = Infinity
}
function startTyping() {
  finish()
  if (reduced.value || typeof requestAnimationFrame === 'undefined') return
  const length = fields.value.join('').length
  const start = performance.now()
  position.value = 0
  function type(now: number) {
    const progress = Math.max(0, now - start) / 4800
    if (progress >= 1) return finish()
    position.value = Math.floor(length * progress)
    frame = requestAnimationFrame(type)
  }
  frame = requestAnimationFrame(type)
}
onMounted(startTyping)
onBeforeUnmount(finish)
watch([locale, reduced], finish)
</script>

<template>
  <section class="ticket case" data-testid="jira-ticket" aria-labelledby="ticket-title">
    <header>
      <img :src="jiraLight" class="jira light" alt="Jira" />
      <img :src="jiraDark" class="jira dark" alt="Jira" />
    </header>
    <div class="body">
      <div>
        <h4 id="ticket-title"><TicketText :text="ticket.title" :count="counts[0]!" /></h4>
        <p><TicketText :text="ticket.description" :count="counts[1]!" /></p>
      </div>
      <div>
        <h5>{{ ticket.acceptance }}</h5>
        <ol>
          <li
            v-for="(criterion, index) in ticket.criteria"
            :key="criterion"
            :class="{ waiting: counts[index + 2]! < 0 }"
          >
            <TicketText :text="criterion" :count="counts[index + 2]!" />
          </li>
        </ol>
      </div>
    </div>
    <footer>
      <span
        >{{ t.pipeline.ticket.target }} <strong>{{ run.targetRepo }}</strong></span
      >
      <a
        v-if="!run.demo && run.runUrl"
        data-testid="example-link"
        :href="run.runUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ t.landing.example.link }} · {{ ticketKey(run) }} <span aria-hidden="true">→</span>
      </a>
    </footer>
  </section>
  <ApprovalFlow :run="run" :typing="position !== Infinity" />
</template>

<style scoped>
.ticket {
  grid-column: 1/-1;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  line-height: 1.55;
}
header,
footer {
  display: flex;
  align-items: center;

  padding: var(--space-3) var(--space-4);
  flex-wrap: wrap;
  color: var(--color-text-muted);
  gap: var(--space-2) var(--space-4);
}
header {
  background: var(--color-accent-wash);
  border-radius: var(--radius-md) var(--radius-md) 0 0;
}
.jira {
  display: block;
  height: var(--space-6);
  width: auto;
}
.light,
:root[data-theme='light'] .dark {
  display: none;
}
:root[data-theme='light'] .light {
  display: block;
}
@media (prefers-color-scheme: light) {
  :root:not([data-theme]) .light {
    display: block;
  }
  :root:not([data-theme]) .dark {
    display: none;
  }
}
strong {
  font: 600 var(--text-sm) var(--font-mono);

  color: var(--color-text);
  margin-left: var(--space-1);
}
footer {
  border-top: 1px solid var(--color-border);
  justify-content: space-between;
}
a {
  color: var(--color-accent);
  font: 600 var(--text-sm) var(--font-sans);
  text-decoration: none;
}
li.waiting::marker {
  color: transparent;
}
a:hover {
  text-decoration: underline;
}
.body {
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: var(--space-6);
  padding: var(--space-6);
}
h4,
h5,
p,
ol {
  margin: 0;
}
h4 {
  font: 600 var(--text-xl)/1.2 var(--font-display);
}
h5 {
  font-size: var(--text-base);
}
p,
ol {
  margin-top: var(--space-3);
}
p {
  color: var(--color-text-muted);
  font-size: var(--text-base);
}
ol {
  padding-left: var(--space-6);
}
li {
  padding-left: var(--space-2);
}
li + li {
  margin-top: var(--space-2);
}
li::marker {
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--color-accent);
}
@media (max-width: 760px) {
  .body {
    grid-template-columns: 1fr;
    padding: var(--space-4);
    gap: var(--space-4);
  }
}
</style>
