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

for (const lang of ['en', 'pt']) {
  test(`every nav link fits on a 390px phone in ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.getByTestId(`lang-${lang}`).click()
    const links = page.getByTestId('nav-link')
    await expect(links).toHaveCount(5)
    for (const box of await links.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect),
    )) {
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(390)
    }
  })
}
