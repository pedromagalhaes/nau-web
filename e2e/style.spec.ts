import { expect, test } from '@playwright/test'

const INNER = [
  '/#/pipeline',
  '/#/runs',
  '/#/runs/50839273707-1',
  '/#/security',
  '/#/in-your-team',
  '/#/packages',
]

for (const path of INNER) {
  test(`${path} uses the plain page header`, async ({ page }) => {
    await page.goto(path)
    const band = page.locator('.band').first()
    await expect(band).toBeVisible()
    const style = await band.evaluate((node) => {
      const s = getComputedStyle(node)
      return { image: s.backgroundImage }
    })
    expect(style.image).toBe('none')
  })
}

test('the page kicker is plain text, not an uppercase accent label', async ({ page }) => {
  await page.goto('/#/pipeline')
  await expect(page.getByTestId('band-kicker')).toHaveCSS('text-transform', 'none')
})

test('the security limits never overlap', async ({ page }) => {
  await page.goto('/#/security')
  const boxes = await page
    .locator('[data-testid="box-limit"] strong')
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect))
  expect(boxes).toHaveLength(4)
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!
      const b = boxes[j]!
      const apart = a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top
      expect(apart).toBe(true)
    }
  }
})

test('inner pages show their content without a scroll animation', async ({ page }) => {
  await page.goto('/#/pipeline')
  await expect(page.getByTestId('step').last()).toBeAttached()
  const opacity = await page
    .getByTestId('step')
    .last()
    .evaluate((node) => {
      let value = 1
      for (let el: Element | null = node; el; el = el.parentElement) {
        value *= Number(getComputedStyle(el).opacity)
      }
      return value
    })
  expect(opacity).toBe(1)
})
