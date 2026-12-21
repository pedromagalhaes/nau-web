import { expect, test, type Page } from '@playwright/test'

const IDS = ['hero', 'input', 'box', 'shield', 'keys', 'output', 'repos', 'results']

const snapType = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)

const openLanding = async (page: Page) => {
  await page.goto('/')
  await expect(page.locator('#s-hero')).toBeVisible()
}

test('eight sections in order', async ({ page }) => {
  await openLanding(page)
  await expect(page.locator('section.landing-section')).toHaveCount(8)
  const ids = await page
    .locator('section.landing-section')
    .evaluateAll((nodes) => nodes.map((node) => node.id))
  expect(ids).toEqual(IDS.map((id) => `s-${id}`))
})

test('See the real PR points at nau-web pull 4', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('real-pr').first()).toHaveAttribute(
    'href',
    'https://github.com/pedromagalhaes/nau-web/pull/4',
  )
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 560 },
  { width: 390, height: 844 },
]) {
  test(`${viewport.width}x${viewport.height} scrolls freely to the footer`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await openLanding(page)
    expect(await snapType(page)).toBe('none')
    await page.keyboard.press('End')
    await expect(page.getByRole('contentinfo')).toBeInViewport()
  })
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('shows final values at once', async ({ page }) => {
    await openLanding(page)
    const cost = page.locator('#s-results .count-up [aria-hidden="true"]').first()
    const final = page.locator('#s-results [data-testid="count-final"]').first()
    await expect(cost).toHaveText((await final.textContent()) ?? '')
  })
})
