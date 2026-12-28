import { afterEach, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { useLocale } from '@/composables/useLocale'
import InstallPage from '../InstallPage.vue'

afterEach(() => useLocale().setLocale('en'))

it.each(['en', 'pt'] as const)('explains each rehearsal step in %s', (locale) => {
  const { setLocale, t } = useLocale()
  setLocale(locale)
  const guide = mount(InstallPage)
  const steps = guide.findAll('ol details')
  expect(steps).toHaveLength(5)
  steps.forEach((step, index) => {
    expect(step.attributes('open')).toBeUndefined()
    expect(step.get('summary').text()).toBe(t.value.install.steps[index]!.summary)
    expect(step.findAll('p').length).toBeGreaterThan(1)
  })
  expect(guide.findAll('ol .check')).toHaveLength(5)
  expect(steps[0]!.text()).toContain('playwright.config.ts')
  expect(steps[1]!.text()).toContain('AI_AGENT_APP_CLIENT_ID')
  expect(steps[2]!.text()).toMatch(/nau.platform.yml.*nau.config.yml.*PR checks/)
  expect(steps[3]!.text()).toContain('JIRA_APPROVER_ID')
  expect(steps[4]!.text()).toMatch(/access.*preview.*transition/)
  guide.unmount()
})
