import { expect, test } from '@playwright/test'

const pages = [
  '/#/',
  '/#/pipeline',
  '/#/runs',
  '/#/runs/50839273707-1',
  '/#/packages',
  '/#/security',
  '/#/in-your-team',
]

for (const scheme of ['dark', 'light'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme })

    for (const path of pages) {
      test(`text links on ${path} use the accent colour`, async ({ page }) => {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const off = await page.evaluate(() => {
          const probe = document.createElement('span')
          probe.style.color = 'var(--color-accent)'
          document.body.append(probe)
          const accent = getComputedStyle(probe).color
          probe.remove()
          return [...document.querySelectorAll('main a, footer a')]
            .filter((a) => !/button/.test(a.className) && !a.querySelector('img'))
            .filter((a) => getComputedStyle(a).color !== accent)
            .map((a) => a.textContent?.trim().slice(0, 40))
        })
        expect(off).toEqual([])
      })
    }
  })
}
