import { expect, test } from '@playwright/test'

test('the language switch changes the nav and survives reload', async ({ page }) => {
  await page.goto('/#/runs')
  await expect(page.getByTestId('nav-link').filter({ hasText: 'Runs' })).toBeVisible()

  await page.getByTestId('lang-pt').click()
  await expect(page.getByTestId('nav-link').filter({ hasText: 'Execuções' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt')

  await page.reload()
  await expect(page.getByTestId('nav-link').filter({ hasText: 'Execuções' })).toBeVisible()
})

test('an unknown route returns home', async ({ page }) => {
  await page.goto('/#/does-not-exist')
  await expect(page).toHaveURL(/#\/$/)
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('internal links stay on the landing page, Runs or Roadmap', async ({ page }) => {
  for (const url of ['/#/', '/#/runs', '/#/roadmap']) {
    await page.goto(url)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const paths = await page.locator('a[href]').evaluateAll((links) =>
      links
        .map((a) => new URL((a as HTMLAnchorElement).href))
        .filter((url) => url.origin === location.origin)
        .map((url) => url.hash.split('#')[1]),
    )
    expect([...new Set(paths)].sort()).toEqual(['/', '/roadmap', '/runs'])
  }
})

for (const lang of ['en', 'pt']) {
  test(`every nav link fits on a 390px phone in ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.getByTestId(`lang-${lang}`).click()
    const links = page.getByTestId('nav-link')
    await expect(links).toHaveCount(2)
    for (const box of await links.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect),
    )) {
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(390)
    }
  })
}

test('the mobile footer links to Runs and returns keyboard focus to the header', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  await footer.getByRole('link', { name: 'Runs' }).click()
  await expect(page).toHaveURL(/#\/runs$/)
  await page.getByTestId('lang-pt').click()
  await page.keyboard.press('End')
  await expect(footer.getByRole('link', { name: 'Execuções' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(footer.locator('.trace')).toHaveCSS('animation-name', 'none')
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true)
  await footer.getByRole('button', { name: 'Voltar ao topo' }).press('Enter')
  await expect(page.locator('.nav__brand')).toBeFocused()
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
})

test('the mobile header keeps all destinations in one row and highlights the current section', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/runs')
  await page.getByTestId('lang-pt').click()
  const header = page.getByRole('banner')
  await expect(header.locator('nav [aria-current="page"]')).toHaveText('Execuções')
  const tops = await page
    .getByTestId('nav-link')
    .evaluateAll((links) => links.map((el) => el.getBoundingClientRect().top))
  expect(new Set(tops).size).toBe(1)
  const github = header.getByRole('link', { name: 'GitHub' })
  await expect(github).toHaveAttribute(
    'href',
    'https://github.com/pedromagalhaes/ai-delivery-sandbox',
  )
  await expect(github.locator('.mark')).toBeVisible()
  await header.getByRole('link', { name: 'Execuções' }).press('Enter')
  await expect(header.locator('nav [aria-current="page"]')).toHaveText('Execuções')
  await page.keyboard.press('End')
  await expect(header).not.toBeInViewport()
  expect(await header.evaluate((el) => getComputedStyle(el, '::after').animationName)).toBe('none')
})

test('the header draws no progress line across the run history', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#/runs')
  await page.locator('tbody tr').last().scrollIntoViewIfNeeded()
  const header = page.locator('header.nav')
  await expect(header).not.toBeInViewport()
  expect(await header.evaluate((el) => getComputedStyle(el, '::after').content)).toBe('none')
})

test('opens the bilingual roadmap from the footer on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/')
  await page.getByRole('contentinfo').getByRole('link', { name: 'Roadmap' }).click()
  await expect(page).toHaveURL(/#\/roadmap$/)
  await expect(page.getByRole('heading', { name: 'Roadmap', level: 1 })).toBeVisible()
  const milestone = page.locator('main details').first()
  await milestone.locator('summary').click()
  await expect(milestone.locator('dd').first()).toContainText('pilot')
  await page.getByTestId('lang-pt').click()
  await expect(milestone.locator('dd').first()).toContainText('piloto')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
