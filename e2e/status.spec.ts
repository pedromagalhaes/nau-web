import { expect, test } from '@playwright/test'

const tones = { success: 'R0', accent: 'R1', attention: 'R2', danger: 'R3' } as const
const tokens = {
  success: '--color-success',
  accent: '--color-accent',
  attention: '--color-attention',
  danger: '--color-danger',
}

for (const scheme of ['dark', 'light'] as const) {
  test(`the risk scale takes its colours from the ${scheme} theme tokens`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/#/#s-pipeline')
    await page.getByRole('button', { name: 'Risk and tests' }).click()
    await expect(page.getByTestId('risk')).toBeVisible()
    for (const [tone, level] of Object.entries(tones)) {
      const label = page.locator(`[data-testid="risk-level"] [data-tone="${tone}"]`)
      await expect(label).toHaveText(level)
      const expected = await page.evaluate(
        (token) => {
          const probe = document.createElement('span')
          probe.style.color = `var(${token})`
          document.body.append(probe)
          const colour = getComputedStyle(probe).color
          probe.remove()
          return colour
        },
        tokens[tone as keyof typeof tokens],
      )
      const text = await page.evaluate(() => getComputedStyle(document.body).color)
      expect(expected, `${tokens[tone as keyof typeof tokens]} is defined`).not.toBe(text)
      await expect(label).toHaveCSS('color', expected)
    }
  })
}
