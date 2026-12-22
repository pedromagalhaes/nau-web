import { expect, test } from '@playwright/test'

test('old in-your-team bookmarks return to the landing page', async ({ page }) => {
  await page.goto('/#/in-your-team')
  await expect(page).toHaveURL(/#\/$/)
  await expect(page.locator('#s-hero')).toBeInViewport()
  await expect(page.locator('a[href*="#/in-your-team"]')).toHaveCount(0)
})
