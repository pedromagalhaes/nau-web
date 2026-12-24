<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatCount } from '@/data/format'
import PageBand from '@/components/PageBand.vue'
import { useLocale } from '@/composables/useLocale'

const { t, locale } = useLocale()
const status = ref('')
const priority = ref('')
const filtered = computed(() => Boolean(status.value || priority.value))
const categories = computed(() =>
  t.value.roadmap.phases.map((phase, index) => ({
    ...phase,
    index,
    items: phase.items.filter((item) => !priority.value || item.priority === priority.value),
  })),
)
const totals = computed(() => categories.value.flatMap((phase) => phase.items))
const visible = computed(() =>
  categories.value
    .map((phase) => ({
      ...phase,
      items: phase.items.filter((item) => !status.value || item.status === status.value),
    }))
    .filter((phase) => phase.items.length),
)

const icons = [
  'M4 5h5v5H4zM15 14h5v5h-5zM9 7h5q4 0 4 4v3M4 15v4h6',
  'M12 3l8 3v6q0 6-8 9-8-3-8-9V6zM8 12l3 3 5-6',
  'M4 7a8 3 0 1 0 16 0 8 3 0 1 0-16 0v10a8 3 0 0 0 16 0V7M4 12a8 3 0 0 0 16 0',
  'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 18h7m-3.5-3.5v7',
]
</script>

<template>
  <PageBand scene="pipeline" :title="t.nav.roadmap" :intro="t.roadmap.intro" />
  <div class="toolbar">
    <div role="group" :aria-label="t.roadmap.statusLabel">
      <button
        v-for="(label, key) in { '': t.roadmap.all, ...t.roadmap.states }"
        :key="key"
        type="button"
        :aria-pressed="status === key"
        @click="status = key"
      >
        {{ label }}
        <b>{{
          formatCount(totals.filter((item) => !key || item.status === key).length, locale)
        }}</b>
      </button>
    </div>
    <label
      >{{ t.roadmap.priorityLabel }}
      <select v-model="priority">
        <option value="">{{ t.roadmap.allPriorities }}</option>
        <option v-for="(label, key) in t.roadmap.priorities" :key="key" :value="key">
          {{ label }}
        </option>
      </select>
    </label>
  </div>
  <p v-if="!visible.length" role="status">{{ t.roadmap.empty }}</p>
  <ol v-else class="timeline">
    <li v-for="phase in visible" :key="phase.index" :class="{ security: phase.index === 1 }">
      <details :key="status + priority" :open="filtered">
        <summary>
          <span class="marker" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path :d="icons[phase.index]" />
            </svg>
          </span>
          <span class="phase">{{ phase.label }}</span>
          <span class="copy"
            ><strong>{{ phase.title }}</strong
            >{{ phase.text }}</span
          >
          <span class="toggle" aria-hidden="true"></span>
        </summary>
        <dl>
          <div v-for="item in phase.items" :key="item.title">
            <dt>
              <span :class="item.status">{{ t.roadmap.states[item.status] }}</span><span
                v-if="item.priority"
                class="priority"
                >{{ t.roadmap.priorityLabel }} · {{ t.roadmap.priorities[item.priority] }}</span
              >{{ item.title }}
            </dt>
            <dd>{{ item.detail }}</dd>
          </div>
        </dl>
      </details>
    </li>
  </ol>
</template>

<style scoped>
.toolbar,
.toolbar div,
label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}
.toolbar {
  justify-content: space-between;
  margin-bottom: var(--space-6);
  gap: var(--space-4);
}
button,
select,
label {
  font-size: var(--text-sm);
}
button,
select {
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
  cursor: pointer;
}
button[aria-pressed='true'],
button:hover {
  border-color: var(--color-accent);
  background: var(--color-accent-wash);
  color: var(--color-accent);
}
button b {
  margin-left: var(--space-1);
  font-variant-numeric: tabular-nums;
}
dt span {
  margin-bottom: var(--space-1);
  color: var(--color-text-muted);
}
dt .active {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
dt .available {
  color: var(--color-success);
}

.timeline {
  --marker: calc(var(--space-6) + var(--space-4));
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  --tone: var(--color-accent);
  position: relative;
  padding-left: calc(var(--marker) + var(--space-6));
}
li.security {
  --tone: var(--color-success);
}

li + li {
  margin-top: var(--space-4);
}
li:not(:last-child)::before {
  content: '';
  position: absolute;
  top: var(--space-6);
  left: calc(var(--marker) / 2);
  height: calc(100% + var(--space-4));
  border-left: 1px dashed var(--color-border);
}
details {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}
details:hover,
details[open] {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 var(--space-1) var(--color-accent-wash);
}
summary {
  display: grid;
  grid-template-columns: 1fr 4fr auto;
  align-items: start;
  gap: var(--space-4);
  padding: var(--space-6);
  cursor: pointer;
  list-style: none;
}
summary::-webkit-details-marker {
  display: none;
}
.marker,
.toggle {
  display: grid;
  place-items: center;
  border-radius: 50%;
}
.marker {
  width: var(--marker);
  height: var(--marker);
  position: absolute;
  left: 0;
  top: var(--space-4);
  color: var(--tone);
  background: var(--color-surface);
  border: 1px solid currentColor;
}
.marker svg {
  width: var(--space-6);
}
details[open] .marker {
  background: var(--tone);
  color: var(--color-on-accent);
  box-shadow: 0 0 0 var(--space-1) var(--color-accent-wash);
}
.phase {
  color: var(--tone);
  font: 600 var(--text-sm)/1.6 var(--font-display);
}
.copy,
dd {
  color: var(--color-text-muted);
  line-height: 1.6;
}
strong {
  display: block;
  font: 600 var(--text-lg)/1.3 var(--font-display);
  color: var(--color-text);
  margin-bottom: var(--space-2);
}
.toggle {
  background: var(--color-accent-wash);
  color: var(--color-accent);
  width: var(--space-8);
  height: var(--space-8);
}
.toggle::before,
.toggle::after {
  content: '';
  grid-area: 1 / 1;
  width: var(--space-3);
  height: 2px;
  background: currentColor;
}
.toggle::after {
  transform: rotate(90deg);
  transition: transform 0.2s;
}
details[open] .toggle::after {
  transform: rotate(0);
}
dl {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: var(--space-4) var(--space-6);
  background: var(--color-accent-wash);
  color: var(--color-text);
}
dt {
  font-weight: 600;
}
dt span {
  display: inline-block;
  margin-right: var(--space-3);
  font-size: var(--text-xs);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-md);
}
dd {
  margin: var(--space-1) 0 0;
  color: var(--color-text);
}
dl > div + div {
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-4);
}
@media (max-width: 760px) {
  .timeline {
    --marker: var(--space-8);
  }
  li {
    padding-left: calc(var(--marker) + var(--space-3));
  }
  summary {
    grid-template-columns: 1fr auto;
    padding: var(--space-4);
    gap: var(--space-2);
    align-items: center;
  }
  .toggle {
    grid-area: 1/2;
  }
  .copy {
    grid-column: 1/-1;
  }
  dl {
    padding: var(--space-4);
  }
}
@media (prefers-reduced-motion: reduce) {
  details,
  .toggle::after {
    transition: none;
  }
}
</style>
