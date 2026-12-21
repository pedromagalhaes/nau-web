import { expect, test, type Page } from '@playwright/test'

test('the theme switch sets the theme and survives reload', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('theme-dark').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByTestId('theme-light').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

const sectionBackground = (page: Page) =>
  page.locator('#s-hero').evaluate((node) => getComputedStyle(node).backgroundColor)

for (const [device, to] of [
  ['light', 'dark'],
  ['dark', 'light'],
] as const) {
  test(`the ${to} switch on a ${device} device restyles the landing`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: device })
    await page.goto('/')
    const before = await sectionBackground(page)
    await page.getByTestId(`theme-${to}`).click()
    await expect.poll(() => sectionBackground(page)).not.toBe(before)
  })
}
