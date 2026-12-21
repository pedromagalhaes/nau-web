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
