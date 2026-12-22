import { expect, test, type Page } from '@playwright/test'

const tokenColour = (page: Page, token: string) =>
  page.evaluate((name) => {
    const probe = document.createElement('span')
    probe.style.color = `var(${name})`
    document.body.append(probe)
    const colour = getComputedStyle(probe).color
    probe.remove()
    return colour
  }, token)

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
    })

    test('the five process steps show their icons', async ({ page }) => {
      await page.goto('/')
      for (const name of ['ticket', 'sealed', 'risk', 'pr', 'checks']) {
        const icon = page.locator(
          `[data-testid="pipeline-diagram"] button svg[data-icon="${name}"]`,
        )
        await expect(icon).toBeVisible()
        const box = await icon.boundingBox()
        expect(box?.width).toBeGreaterThan(0)
      }
    })

    test('the isolation diagram shows agent, proxy and model icons', async ({ page }) => {
      await page.goto('/#/#isolation')
      for (const name of ['claude-code', 'sealed', 'claude']) {
        await expect(page.locator(`.exchange button svg[data-icon="${name}"]`)).toBeVisible()
      }
    })

    test('the diagram draws the proxy path in the accent colour', async ({ page }) => {
      await page.goto('/#/#isolation')
      const wire = page.locator('.exchange .circuit')
      await expect(wire).toBeVisible()
      const accent = await tokenColour(page, '--color-accent')
      await expect(wire.locator('.arrows')).toHaveCSS('stroke', accent)
      await expect(wire.locator('.incoming')).toHaveCSS('fill', accent)
    })
  })
}

for (const scheme of ['light', 'dark'] as const) {
  test(`the nav shows the brand symbol in the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/#/runs')
    const symbol = page.locator('.nav__brand svg[data-icon="brand-symbol"]')
    await expect(symbol).toBeVisible()
    const text = await tokenColour(page, '--color-text')
    await expect(symbol).toHaveCSS('color', text)
  })
}
