import { expect, test } from '@playwright/test'

const routes = [
  '/',
  '/#/pipeline',
  '/#/runs',
  '/#/runs/9008-1',
  '/#/packages',
  '/#/security',
  '/#/in-your-team',
]

for (const route of routes) {
  test(`${route} renders inside the layout`, async ({ page }) => {
    await page.goto(route)
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await expect(page.getByTestId('nav-link')).toHaveCount(5)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
}

test('makes no request to another origin', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin
  const foreign: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.origin !== origin) foreign.push(request.url())
  })
  for (const route of routes) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  expect(foreign).toEqual([])
})
