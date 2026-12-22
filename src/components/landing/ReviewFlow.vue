<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLocale } from '@/composables/useLocale'
import BaseIcon from '@/components/icons/BaseIcon.vue'
import FlowIcon from './FlowIcon.vue'
import ReplayButton from './ReplayButton.vue'

const { t } = useLocale()
const copy = computed(() => t.value.pipeline.review)
const choices = ['changes', 'reject', 'merge'] as const
const selected = ref<(typeof choices)[number] | null>(null)
const replay = ref(0)
function restart() {
  selected.value = null
  replay.value++
}
</script>

<template>
  <section class="review" data-testid="review-flow">
    <div class="panel">
      <div :key="replay" class="scene">
        <div class="inspect">
          <h4><FlowIcon step="approval" />{{ t.pipeline.steps.review.owner }}</h4>
          <ul>
            <li><FlowIcon step="ticket" />{{ t.pipeline.ticket.acceptance }}</li>
            <li>
              <BaseIcon name="diff"><path d="M3 6h6M6 3v6m-3 9h6M13 6h8m-8 12h8" /></BaseIcon
              >{{ copy.code }}
            </li>
            <li><FlowIcon step="checks" />{{ copy.tests }}</li>
          </ul>
        </div>
        <div class="wire" aria-hidden="true"><i /></div>
        <div class="options flow-highlight" role="group" :aria-label="copy.title">
          <h4>{{ copy.title }}</h4>
          <button
            v-for="choice in choices"
            :key="choice"
            type="button"
            :class="choice"
            :aria-pressed="selected === choice"
            aria-controls="review-info"
            @click="selected = selected === choice ? null : choice"
          >
            <BaseIcon :name="choice">
              <path v-if="choice === 'changes'" d="M4 10h10a6 6 0 0 1 0 12h-2M10 4l-6 6 6 6" />
              <path v-else-if="choice === 'reject'" d="M5 5l14 14m0-14L5 19" />
              <g v-else>
                <path d="M6 7v10M6 8c0 8 12 1 12 9" />
                <circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle
                  cx="18"
                  cy="19"
                  r="2"
                />
              </g>
            </BaseIcon>
            {{ copy.choices[choice].title }}
          </button>
        </div>
      </div>
      <ReplayButton @click="restart" />
      <p id="review-info" aria-live="polite">
        {{ selected ? copy.choices[selected].text : t.pipeline.steps.review.does }}
      </p>
    </div>
  </section>
</template>

<style scoped>
.review {
  grid-column: 1/-1;
  min-width: 0;
  container-type: inline-size;
  font-size: var(--text-sm);
  line-height: 1.45;
}
.panel {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-bg);
}
.scene {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8) var(--space-6);
  background:
    radial-gradient(var(--color-border) 0.8px, transparent 1px) center / var(--space-4)
      var(--space-4),
    linear-gradient(120deg, var(--color-bg), var(--color-accent-wash));
}
.inspect,
.options {
  min-width: 0;
  flex: 1;
  max-width: 23rem;
  padding: var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-bg);
}
.inspect {
  outline: 1px dashed var(--color-accent);
  outline-offset: var(--space-1);
}
h4,
li,
.options button {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
h4 {
  margin: 0 0 var(--space-3);
  font: 600 var(--text-base) var(--font-display);
}
h4 .icon {
  color: var(--color-accent);
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li,
.options button {
  padding: var(--space-2);
  border-radius: var(--radius-sm);
}
li .icon {
  color: var(--color-text-muted);
}
.wire {
  width: 10%;
  height: 2px;
  position: relative;
  background: var(--color-accent);
}
.wire i {
  position: absolute;
  top: 50%;
  right: 0;
  width: var(--space-3);
  height: var(--space-3);
  transform: translate(50%, -50%);
  border-radius: 3px;
  background: var(--color-accent);
  box-shadow: 0 0 0 2px var(--color-bg);
}
.options button {
  width: 100%;
  border: 1px solid var(--color-border);
  background: var(--color-bg);
  font: inherit;
  color: var(--color-text);
  cursor: pointer;
}
.options button + button {
  margin-top: var(--space-2);
}
.options button:is(:hover, :focus-visible, [aria-pressed='true']) {
  background: var(--color-accent-wash);
  border-color: var(--color-accent);
}
.options button::after {
  content: '';
  margin-left: auto;
  width: var(--space-2);
  height: var(--space-2);
  border-top: 1px solid;
  border-right: 1px solid;
  transform: rotate(45deg);
  margin-right: var(--space-2);
}
.options button[aria-pressed='true']::after {
  background: var(--color-accent);
  border: 1px solid var(--color-accent);
  border-radius: 50%;
}
.options .icon {
  width: 1.25rem;
  height: 1.25rem;
}
.changes .icon {
  color: var(--color-accent);
}
.reject .icon {
  color: var(--color-danger);
}
.merge .icon {
  color: var(--color-success);
}
p {
  margin: 0;
  padding: var(--space-3);
  text-align: center;
  border-top: 1px solid var(--color-border);
}
@container (max-width:680px) {
  .scene {
    flex-direction: column;
    padding: var(--space-8) var(--space-4) var(--space-4);
  }
  .inspect,
  .options {
    width: 100%;
    padding: var(--space-3);
    box-sizing: border-box;
  }
  .wire {
    width: 2px;
    height: var(--space-8);
  }
  .wire i {
    top: 100%;
    right: 50%;
  }
}
@media (prefers-reduced-motion: no-preference) {
  li {
    animation: scan 0.8s 0.15s;
  }
  li:nth-child(2) {
    animation-delay: 0.8s;
  }
  li:nth-child(3) {
    animation-delay: 1.45s;
  }
  .options {
    --arrival: 2.75s;
  }
  .wire i {
    animation: send 0.65s 2.15s backwards;
  }
  .options button {
    animation: reveal 0.4s 2.8s backwards;
  }
  .options button:nth-of-type(2) {
    animation-delay: 3s;
  }
  .options button:nth-of-type(3) {
    animation-delay: 3.2s;
  }
  @container (max-width:680px) {
    .wire i {
      animation-name: down;
    }
  }
}
@keyframes scan {
  45% {
    transform: translateX(var(--space-1));
    background: var(--color-accent-wash);
    color: var(--color-accent-strong);
  }
}
@keyframes send {
  from {
    right: 100%;
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
}
@keyframes down {
  from {
    top: 0;
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
}
@keyframes reveal {
  from {
    transform: translateY(4px);
    opacity: 0.5;
  }
}
</style>
