import { expect, test, type Page } from '@playwright/test'

const IDS = ['hero', 'proofs', 'example', 'team', 'closing']

const snapType = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)

const openLanding = async (page: Page) => {
  await page.goto('/')
  await expect(page.locator('#s-hero')).toBeVisible()
}

test('five sections in order', async ({ page }) => {
  await openLanding(page)
  await expect(page.locator('section.landing-section')).toHaveCount(IDS.length)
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

test('no horizontal scroll on a 390px phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openLanding(page)
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('checks every limit at once', async ({ page }) => {
    await openLanding(page)
    await expect(page.locator('#s-hero [data-testid="barrier"].is-on')).toHaveCount(4)
  })
})

for (const [scheme, other] of [
  ['dark', 'light'],
  ['light', 'dark'],
] as const) {
  test(`the tool logos match the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/')
    await expect(page.locator(`.works-with__logo--${scheme}`)).toHaveCount(3)
    for (const logo of await page.locator(`.works-with__logo--${scheme}`).all()) {
      await expect(logo).toBeVisible()
    }
    for (const logo of await page.locator(`.works-with__logo--${other}`).all()) {
      await expect(logo).toBeHidden()
    }
  })
}
