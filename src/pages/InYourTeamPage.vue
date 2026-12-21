<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import PageBand from '@/components/PageBand.vue'
import { useLocale } from '@/composables/useLocale'
import { useSiteData } from '@/composables/useSiteData'
import { AGENT_BUDGET_USD } from '@/config/limits'
import { formatUsd } from '@/data/format'
import { headlineStats } from '@/data/stats'
import { LINKEDIN } from '@/data/types'

const data = useSiteData()
const { locale, t } = useLocale()

const costs = computed(() => [
  {
    label: t.value.team.cost.average,
    value: formatUsd(headlineStats(data.runs).averageCostUsd, locale.value),
  },
  { label: t.value.team.cost.cap, value: formatUsd(AGENT_BUDGET_USD, locale.value) },
])
</script>

<template>
  <section class="page">
    <PageBand :title="t.team.title" :intro="t.team.intro" />

    <div class="team">
      <section class="team__card" data-testid="needs">
        <h2 class="team__heading">{{ t.team.needs.title }}</h2>
        <ul class="team__list">
          <li v-for="item in t.team.needs.items" :key="item">{{ item }}</li>
        </ul>
      </section>

      <section class="team__card" data-testid="member">
        <h2 class="team__heading">{{ t.team.member.title }}</h2>
        <p class="team__text">{{ t.team.member.text }}</p>
      </section>

      <section class="team__card" data-testid="human">
        <h2 class="team__heading">{{ t.team.human.title }}</h2>
        <ul class="team__list">
          <li v-for="item in t.team.human.items" :key="item">{{ item }}</li>
        </ul>
      </section>

      <section class="team__card" data-testid="cost">
        <h2 class="team__heading">{{ t.team.cost.title }}</h2>
        <dl class="team__costs">
          <div v-for="cost in costs" :key="cost.label" class="team__cost">
            <dt>{{ cost.label }}</dt>
            <dd>{{ cost.value }}</dd>
          </div>
        </dl>
        <p class="team__muted">{{ t.team.cost.runner }}</p>
      </section>

      <section class="team__card" data-testid="not-yet">
        <h2 class="team__heading">{{ t.team.notYet.title }}</h2>
        <p class="team__text">{{ t.team.notYet.text }}</p>
        <RouterLink to="/security" class="team__link">{{ t.team.notYet.link }} →</RouterLink>
      </section>
    </div>

    <p class="team__contact">
      <a :href="LINKEDIN" rel="noopener" class="team__button" data-testid="contact">{{
        t.team.contact
      }}</a>
    </p>
  </section>
</template>

<style scoped>
.team {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  gap: var(--space-4);
}

.team__card {
  padding: var(--space-4) var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.team__heading {
  margin: 0 0 var(--space-3);
  font: 600 var(--text-lg) var(--font-sans);
  color: var(--color-text);
}

.team__text,
.team__list {
  margin: 0;
  color: var(--color-text);
  line-height: 1.6;
}

.team__list {
  padding-left: var(--space-6);
}

.team__costs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-6);
  margin: 0;
}

.team__cost {
  display: flex;
  flex-direction: column-reverse;
}

.team__costs dd {
  margin: 0;
  font: 600 var(--text-2xl) var(--font-sans);
  color: var(--color-text);
}

.team__costs dt {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.team__muted {
  margin: var(--space-4) 0 0;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.team__link {
  display: inline-block;
  margin-top: var(--space-3);
  color: var(--color-accent);
  font-weight: 600;
  text-decoration: none;
}

.team__link:hover {
  text-decoration: underline;
}

.team__contact {
  margin: var(--space-12) 0 0;
}

.team__button {
  display: inline-block;
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-sm);
  background: var(--color-accent);
  color: var(--color-on-accent);
  font-weight: 600;
  text-decoration: none;
}
</style>
