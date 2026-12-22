<script setup lang="ts">
import { computed, ref, onUnmounted } from 'vue'
import { isValidEmail } from '@pedromagalhaes/nau-lib-core'
import {
  BaseButton,
  CountdownTimer,
  RevealOnScroll,
  SectionHeading,
  ThemeSwitcher,
} from '@pedromagalhaes/nau-lib-ui'
import PageBand from '@/components/PageBand.vue'
import CapturedAt from '@/components/CapturedAt.vue'
import BaseIcon from '@/components/icons/BaseIcon.vue'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'

const data = useSiteData()
const { t } = useLocale()
const copy = computed(() => t.value.packages)
const cards = computed(() =>
  data.packages.map((pkg) => ({
    ...pkg,
    kind: pkg.name.endsWith('nau-lib-ui')
      ? ('ui' as const)
      : pkg.name.endsWith('nau-lib-core')
        ? ('core' as const)
        : null,
    command: 'pnpm add ' + pkg.name,
  })),
)
const examples = ['team@example.org', 'team.example.org', 'team@'] as const
const email = ref<string>(examples[0])
const valid = computed(() => isValidEmail(email.value))
const components = [
  'BaseButton',
  'CountdownTimer',
  'RevealOnScroll',
  'SectionHeading',
  'ThemeSwitcher',
] as const
const active = ref<(typeof components)[number]>('BaseButton')
const ghost = ref(false)
const replay = ref(0)
const deadline = ref('')
function selectDemo(name: typeof active.value) {
  if (name === 'CountdownTimer') deadline.value = new Date(Date.now() + 60000).toISOString()
  active.value = name
}
const feedback = ref<{ name: string; success: boolean }>()
let timer: ReturnType<typeof setTimeout>
async function copyCommand(name: string, command: string) {
  try {
    await navigator.clipboard.writeText(command)
    feedback.value = { name, success: true }
  } catch {
    feedback.value = { name, success: false }
  }
  clearTimeout(timer)
  timer = setTimeout(() => (feedback.value = undefined), 3000)
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <section class="page">
    <PageBand scene="packages" :title="copy.title" :intro="copy.intro" />
    <div class="packages">
      <article
        v-for="card in cards"
        :key="card.name"
        class="package"
        :class="card.kind"
        data-testid="package-card"
        :data-package="card.name"
      >
        <header>
          <BaseIcon class="symbol" :name="card.kind ?? 'package'">
            <path
              v-if="card.kind === 'core'"
              d="M12 2 2 7l10 5 10-5z M2 12l10 5 10-5 M2 17l10 5 10-5"
            />
            <path v-else d="M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z" />
          </BaseIcon>
          <h2>
            <small v-if="card.name.includes('/')">{{
              card.name.slice(0, card.name.lastIndexOf('/') + 1)
            }}</small>{{ card.name.split('/').pop() }}
          </h2>
          <span class="version">{{ copy.version }} {{ card.version }}</span>
        </header>
        <p v-if="card.kind" class="description">{{ copy.descriptions[card.kind] }}</p>
        <section v-if="card.kind === 'core'" class="demo">
          <h3>{{ copy.validation }}</h3>
          <p>{{ copy.sample }}</p>
          <div class="choices" role="group" :aria-label="copy.validation">
            <button
              v-for="example in examples"
              :key="example"
              :aria-pressed="email === example"
              @click="email = example"
            >
              {{ example }}
            </button>
          </div>
          <div class="stage">
            <samp>isValidEmail(<wbr />'{{ email }}')</samp>
            <strong role="status" :class="{ invalid: !valid }">{{
              valid ? copy.valid : copy.invalid
            }}</strong>
          </div>
        </section>
        <section v-else-if="card.kind === 'ui'" class="demo">
          <h3>{{ copy.components }}</h3>
          <p>{{ copy.hints[active] }}</p>
          <div class="choices" role="group" :aria-label="copy.components">
            <button
              v-for="name in components"
              :key="name"
              data-testid="component"
              :aria-pressed="name === active"
              @click="selectDemo(name)"
            >
              {{ name }}
            </button>
          </div>
          <div class="stage" data-testid="ui-preview" role="group" :aria-label="copy.preview">
            <BaseButton
              v-if="active === 'BaseButton'"
              :variant="ghost ? 'ghost' : 'primary'"
              :aria-pressed="ghost"
              @click="ghost = !ghost"
              >{{ copy.previewButton }}</BaseButton
            >
            <CountdownTimer
              v-else-if="active === 'CountdownTimer'"
              :key="deadline"
              :starts-at="deadline"
              :labels="copy.countdown"
            />
            <template v-else-if="active === 'RevealOnScroll'">
              <RevealOnScroll :key="replay"
                ><strong>{{ copy.preview }}</strong></RevealOnScroll
              >
              <button @click="replay++">{{ copy.replay }}</button>
            </template>
            <SectionHeading v-else-if="active === 'SectionHeading'" :title="copy.heading" />
            <ThemeSwitcher v-else :labels="t.theme" />
          </div>
        </section>
        <footer>
          <h3>{{ copy.install }}</h3>
          <div class="command">
            <code>{{ card.command }}</code>
            <button
              :title="copy.copy"
              :aria-label="copy.copy + ' ' + card.name"
              @click="copyCommand(card.name, card.command)"
            >
              <BaseIcon name="copy"
                ><path
                  v-if="feedback?.name === card.name && feedback.success"
                  d="M4 12l5 5L20 6" /><path v-else d="M8 8h13v13H8z M15 5V3H3v12h2"
              /></BaseIcon>
            </button>
          </div>
          <span role="status">{{
            feedback?.name === card.name ? (feedback.success ? copy.copied : copy.failed) : ''
          }}</span>
          <nav :aria-label="card.name">
            <a :href="card.npmUrl" rel="noopener" data-testid="npm-link"
              >{{ copy.npm }} <span aria-hidden="true">↗</span></a
            >
            <a :href="card.repoUrl" rel="noopener" data-testid="repo-link"
              >{{ copy.repo }} <span aria-hidden="true">↗</span></a
            >
          </nav>
        </footer>
      </article>
    </div>
    <CapturedAt :iso="data.capturedAt" />
  </section>
</template>
<style scoped>
.packages {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-6);
}
.package {
  --ink: var(--color-accent);
  --wash: var(--color-accent-wash);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  overflow-wrap: anywhere;
}
.core {
  --ink: var(--color-success);
  --wash: var(--color-success-subtle);
}
header,
nav,
.choices,
.command {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}
.symbol {
  box-sizing: content-box;
  padding: var(--space-3);
  background: var(--wash);
  color: var(--ink);
  border-radius: var(--radius-md);
}
h2,
h3,
p {
  margin: 0;
}
h2 {
  font: 600 var(--text-xl)/1.2 var(--font-display);
  letter-spacing: -0.025em;
}
small {
  display: block;
  color: var(--color-text-muted);
  font: 400 var(--text-sm) var(--font-mono);
  letter-spacing: normal;
}
.version,
strong {
  background: var(--wash);
  color: var(--ink);
  font: 600 var(--text-sm) var(--font-sans);
  border-radius: var(--radius-pill);
  padding: var(--space-1) var(--space-3);
}
.version {
  margin-left: auto;
}
p {
  color: var(--color-text-muted);
  line-height: 1.55;
}
h3 {
  font: 600 var(--text-lg) var(--font-display);
}
.demo,
footer {
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-4);
}
.demo {
  display: flex;
  flex-direction: column;
  flex: 1;
}
.demo p {
  font-size: var(--text-sm);
  margin-top: var(--space-1);
}
.choices {
  gap: var(--space-2);
  margin: var(--space-3) 0;
}
button:not(.btn) {
  cursor: pointer;
  font: 500 var(--text-sm) var(--font-sans);
  color: var(--color-text);
  background: var(--color-bg);
  border-radius: var(--radius-sm);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
}
button:not(.btn):hover {
  border-color: var(--ink);
  color: var(--ink);
}
button:not(.btn)[aria-pressed='true'] {
  border-color: var(--ink);
  color: var(--ink);
  background: var(--wash);
}
.stage {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: var(--space-3);
  min-height: calc(var(--space-16) * 2);
  margin-top: auto;
  padding: var(--space-3);
  background:
    radial-gradient(var(--color-border) 1px, transparent 1px) center / var(--space-4) var(--space-4),
    var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.stage :deep(.section-heading) {
  margin: 0;
  text-align: center;
}
.stage :deep(.countdown) {
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
}
.stage :deep(.countdown__unit) {
  min-width: var(--space-12);
}
.invalid {
  background: var(--color-attention-subtle);
  color: var(--color-attention);
}
code,
samp {
  font: var(--text-sm)/1.5 var(--font-mono);
  user-select: all;
}
.command {
  flex-wrap: nowrap;
  justify-content: space-between;
  margin-top: var(--space-3);
  background: var(--color-bg);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  padding: var(--space-1) var(--space-1) var(--space-1) var(--space-3);
}
.command button:not(.btn) {
  display: grid;
  padding: var(--space-2);
  color: var(--ink);
  border-color: transparent;
}
.command svg {
  width: var(--space-4);
  height: var(--space-4);
}
footer > span {
  display: block;
  min-height: var(--space-6);
  font-size: var(--text-sm);
}
a {
  font: 600 var(--text-sm) var(--font-sans);
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
@media (prefers-reduced-motion: no-preference) {
  button:not(.btn) {
    transition:
      background var(--transition),
      border-color var(--transition);
  }
  a span,
  .symbol {
    display: inline-block;
    transition: transform var(--transition);
  }
  a:hover span {
    transform: translateY(calc(-1 * var(--space-1)));
  }
  .package:is(:hover, :focus-within) .symbol {
    transform: translateY(calc(-1 * var(--space-1)));
  }
}
@media (max-width: 880px) {
  .packages {
    grid-template-columns: minmax(0, 1fr);
  }
  .package {
    padding: var(--space-4);
  }
}
@media (max-width: 480px) {
  samp,
  code {
    font-size: var(--text-xs);
  }
  samp {
    text-align: center;
  }
  .version {
    margin-left: 0;
  }
}
</style>
