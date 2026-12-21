import { expect, test } from '@playwright/test'

test('the language switch changes the nav and survives reload', async ({ page }) => {
  await page.goto('/#/runs')
  await expect(page.getByTestId('nav-link').filter({ hasText: 'Runs' })).toBeVisible()

  await page.getByTestId('lang-pt').click()
  await expect(page.getByTestId('nav-link').filter({ hasText: 'Execuções' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt')

  await page.reload()
  await expect(page.getByTestId('nav-link').filter({ hasText: 'Execuções' })).toBeVisible()
})

test('an unknown route shows the not-found page inside the layout', async ({ page }) => {
  await page.goto('/#/does-not-exist')
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('In your team is reachable from the nav, and packages still renders', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('nav-link').filter({ hasText: 'In your team' }).click()
  await expect(page).toHaveURL(/#\/in-your-team$/)
  await expect(page.getByRole('heading', { level: 1, name: 'In your team' })).toBeVisible()
  await page.goto('/#/packages')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByTestId('nav-link').filter({ hasText: 'Packages' })).toHaveCount(0)
})
