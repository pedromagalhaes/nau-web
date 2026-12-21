import { expect, test } from '@playwright/test'

test('a direct link opens the run', async ({ page }) => {
  await page.goto('/#/runs/9008-1')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Show the release date next to each package',
  )
  await expect(page.getByText('There is no run with this id.')).toHaveCount(0)
})

test('an unknown run id shows the not-found state with a way back', async ({ page }) => {
  await page.goto('/#/runs/nope')
  await expect(page.getByRole('navigation')).toBeVisible()
  await expect(page.getByText('There is no run with this id.')).toBeVisible()
  await page.getByRole('main').getByRole('link').first().click()
  await expect(page).toHaveURL(/#\/runs$/)
})

test('costs reformat in Portuguese', async ({ page }) => {
  await page.goto('/#/runs')
  const cost = page.getByTestId('cost').first()
  await expect(cost).toContainText('.')
  await page.getByTestId('lang-pt').click()
  await expect(cost).toContainText(',')
})

test('no horizontal page scroll at 390 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/runs')
  await expect(page.getByTestId('cost').first()).toBeVisible()
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test('a Jira row opens its public details in both languages', async ({ page }) => {
  await page.goto('/#/runs')
  const row = page.getByRole('row').filter({ hasText: 'NAU-40' })
  await expect(row).toContainText('nau-web')
  await row.getByRole('link', { name: 'NAU-40' }).click()
  await expect(page.getByText('Target repository', { exact: true })).toBeVisible()
  await expect(page.locator('a[href$="/nau-web/pull/37"]')).toBeVisible()
  await page.getByTestId('lang-pt').click()
  await expect(page.getByText('Repositório de destino', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'NAU-40' })).toBeVisible()
})
