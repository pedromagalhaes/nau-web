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

    test('the proof cards show their icons', async ({ page }) => {
      await page.goto('/')
      for (const name of ['proof-sealed', 'proof-verified', 'proof-real']) {
        const icon = page.locator(`[data-testid="proof"] svg[data-icon="${name}"]`)
        await expect(icon).toBeVisible()
        const box = await icon.boundingBox()
        expect(box?.width).toBeGreaterThan(0)
      }
    })

    test('the box shows its limit icons and diagram', async ({ page }) => {
      await page.goto('/#/security')
      for (const name of ['limit-budget', 'limit-proxy', 'limit-time', 'limit-offline']) {
        await expect(
          page.locator(`[data-testid="box-limit"] svg[data-icon="${name}"]`),
        ).toBeVisible()
      }
      const diagram = page.getByRole('img', {
        name: 'The agent reaches the model only through the proxy',
      })
      await expect(diagram).toBeVisible()
    })

    test('the diagram draws its proxy path in the accent and the rest in the text colour', async ({
      page,
    }) => {
      await page.goto('/#/security')
      const accent = await tokenColour(page, '--color-accent')
      const text = await tokenColour(page, '--color-text')
      expect(accent).not.toBe(text)
      const diagram = page.getByTestId('box-diagram')
      await expect(diagram.locator('.accent path')).toHaveCSS('stroke', accent)
      await expect(diagram.locator('.accent circle')).toHaveCSS('fill', accent)
      await expect(diagram.locator(':scope > path').first()).toHaveCSS('stroke', text)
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
