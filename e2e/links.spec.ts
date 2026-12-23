import { expect, test } from '@playwright/test'

const pages = ['/#/', '/#/#s-pipeline', '/#/runs', '/#/#s-security']

for (const scheme of ['dark', 'light'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme })

    for (const path of pages) {
      test(`text links on ${path} use the accent colour except neutral tool names`, async ({
        page,
      }) => {
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const off = await page.evaluate(() => {
          const probe = document.createElement('span')
          probe.style.color = 'var(--color-accent)'
          document.body.append(probe)
          const accent = getComputedStyle(probe).color
          probe.style.color = 'var(--color-text)'
          const neutral = getComputedStyle(probe).color
          probe.remove()
          return [...document.querySelectorAll('main a, footer a')]
            .filter((a) => !/button/.test(a.className) && !a.querySelector('img'))
            .filter(
              (a) =>
                getComputedStyle(a).color !== (a.matches('.works-with__link') ? neutral : accent),
            )
            .map((a) => a.textContent?.trim().slice(0, 40))
        })
        expect(off).toEqual([])
      })
    }
  })
}
