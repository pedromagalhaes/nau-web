<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { CASE_STUDY_DIFF } from '@/data/featured'
import { formatCount } from '@/data/format'
import type { RunEntry } from '@/data/types'
import { riskTone } from '@/data/status'
import StatusLabel from '@/components/StatusLabel.vue'
import { passedChecks, ticketKey } from './runFacts'
import FlowIcon from './FlowIcon.vue'
import ReplayButton from './ReplayButton.vue'

const props = defineProps<{ run: RunEntry | null }>()
const { t, locale } = useLocale()
const copy = computed(() => t.value.pipeline.publication)
const replay = ref(0)
const count = (value: number) => formatCount(value, locale.value)
const checks = computed(() => passedChecks(props.run))
const { branch, files } = CASE_STUDY_DIFF
const added = files.reduce((total, file) => total + file.added, 0)
const removed = files.reduce((total, file) => total + file.removed, 0)
</script>

<template>
  <section class="publication" data-testid="pr-flow">
    <div class="panel">
      <template v-if="run?.pr">
        <div :key="replay" class="scene">
          <div class="changes">
            <header>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="M6 7v10M6 17c0-7 12-1 12-10" />
                <circle cx="6" cy="5" r="2" />
                <circle cx="18" cy="5" r="2" />
                <circle cx="6" cy="19" r="2" />
              </svg>
              {{ copy.branch }}
              <span class="added" :aria-label="copy.additions.replace('{count}', count(added))"
                >+{{ count(added) }}</span
              >
              <span class="removed" :aria-label="copy.deletions.replace('{count}', count(removed))"
                >−{{ count(removed) }}</span
              >
            </header>
            <code class="branch">{{ branch }}</code>
            <ul>
              <li v-for="file in files" :key="file.path">
                <svg
                  width="15"
                  height="16"
                  viewBox="0 0 16 18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  aria-hidden="true"
                >
                  <path d="M2 1h7l5 5v11H2zM9 1v5h5M5 10h6m-6 3h4" />
                </svg>
                <code>{{ file.path }}</code>
              </li>
            </ul>
          </div>
          <div class="wire" aria-hidden="true"><i /></div>
          <div class="request flow-highlight">
            <header>
              <i class="github" aria-hidden="true" />{{ run.targetRepo }}
              <code>{{ copy.base }}</code>
            </header>
            <div class="proposal">
              <b
                ><FlowIcon step="pr" />{{
                  run.outcome === 'pr_draft' ? t.runs.outcomes.pr_draft : t.run.pullRequest
                }}
                #{{ count(run.pr.number) }}</b
              >
              <component
                :is="run.pr.url ? 'a' : 'span'"
                :href="run.pr.url ?? undefined"
                rel="noopener"
              >
                {{ copy.title.replace('{ticket}', ticketKey(run)).replace('{repo}', run.targetRepo)
                }}<span v-if="run.pr.url" aria-hidden="true"> ↗</span>
              </component>
              <div class="badges">
                <StatusLabel v-if="run.risk" :text="run.risk" :tone="riskTone(run.risk)" />
                <span v-if="checks" :class="{ passed: checks.passed === checks.total }">
                  {{
                    copy.checks.replace(
                      '{checks}',
                      count(checks.passed) + '/' + count(checks.total),
                    )
                  }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <ReplayButton @click="replay++" />
      </template>
      <p v-else>{{ run ? t.run.noPr : t.pipeline.steps.pr.summary }}</p>
      <div class="rule"><FlowIcon step="approval" />{{ t.pipeline.steps.pr.does }}</div>
    </div>
  </section>
</template>

<style scoped>
.publication {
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
.changes,
.request {
  min-width: 0;
  flex: 1;
  max-width: 25rem;
  padding: var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-bg);
}
.changes {
  outline: 1px dashed var(--color-accent);
  outline-offset: var(--space-1);
}
header,
li,
b,
.badges,
.rule {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
header {
  font-weight: 600;
}
header svg,
.rule svg {
  color: var(--color-accent);
}
.added,
.passed,
b svg {
  color: var(--color-success);
}
.removed {
  color: var(--color-danger);
}
.added,
header code {
  margin-left: auto;
}
code {
  font: 500 var(--text-xs)/1.5 var(--font-mono);
  overflow-wrap: anywhere;
}
.branch,
header code {
  background: var(--color-accent-wash);
  color: var(--color-accent-strong);
  border-radius: var(--radius-sm);
  padding: var(--space-1) var(--space-2);
}
.branch {
  display: inline-block;
  margin-top: var(--space-2);
}
ul,
.proposal {
  display: grid;
  gap: var(--space-2);
  margin: var(--space-3) 0 0;
  padding: var(--space-3) 0 0;
  border-top: 1px solid var(--color-border);
}
li svg {
  flex: none;
  color: var(--color-text-muted);
}
.wire {
  width: 9%;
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
.github {
  width: var(--space-6);
  height: var(--space-6);
  background: currentColor;
  mask: url('@/assets/logos/github-light.svg') left center / auto 100% no-repeat;
}
b {
  font: 600 var(--text-lg) var(--font-display);
}
a {
  color: var(--color-accent-strong);
  font-weight: 600;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
.badges {
  font-size: var(--text-xs);
  font-weight: 600;
}
.rule {
  justify-content: center;
  padding: var(--space-3);
  border-top: 1px solid var(--color-border);
}
p {
  margin: var(--space-4);
  text-align: center;
}
@container (max-width:760px) {
  .scene {
    flex-direction: column;
    padding: var(--space-8) var(--space-4) var(--space-4);
  }
  .changes,
  .request {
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
  .branch,
  li,
  .proposal,
  .badges {
    animation: appear 0.38s 0.2s backwards;
  }
  li:first-child {
    animation-delay: 0.65s;
  }
  li:nth-child(2) {
    animation-delay: 1s;
  }
  li:nth-child(3) {
    animation-delay: 1.35s;
  }
  .wire i {
    animation: push 0.75s 1.8s backwards;
  }
  .proposal {
    animation-delay: 2.55s;
  }
  .request {
    --arrival: 2.45s;
  }
  .badges {
    animation-delay: 3s;
  }
  .request:focus-within .proposal {
    animation: none;
  }
  @container (max-width:760px) {
    .wire i {
      animation-name: down;
    }
  }
}
@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
@keyframes push {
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
</style>
