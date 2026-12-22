import { expect, test } from '@playwright/test'

const SITE = 'https://pedromagalhaes.github.io/nau-web/'

test('every icon linked from the page is served', async ({ page, request }) => {
  await page.goto('/')
  const links = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]')
  await expect(links).toHaveCount(3)
  for (const href of await links.evaluateAll((all) =>
    all.map((l) => (l as HTMLLinkElement).href),
  )) {
    const response = await request.get(href)
    expect(response.status(), href).toBe(200)
    expect(response.headers()['content-type'], href).toMatch(/^image\//)
  }
})

test('link previews show the share image', async ({ page, request }) => {
  await page.goto('/')
  const meta = (key: string) => page.locator(`meta[property="${key}"], meta[name="${key}"]`)
  await expect(meta('og:title')).toHaveAttribute('content', 'AI Delivery Sandbox')
  await expect(meta('og:url')).toHaveAttribute('content', SITE)
  await expect(meta('og:image')).toHaveAttribute('content', `${SITE}og-image.png`)
  await expect(meta('twitter:card')).toHaveAttribute('content', 'summary_large_image')
  const description = await page.locator('meta[name="description"]').getAttribute('content')
  await expect(meta('og:description')).toHaveAttribute('content', description!)
  const image = await request.get('/og-image.png')
  expect(image.status()).toBe(200)
  expect(image.headers()['content-type']).toBe('image/png')
})
