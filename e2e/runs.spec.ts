import { expect, test } from '@playwright/test'

test('old run bookmarks return to history', async ({ page }) => {
  await page.goto('/#/runs#run-50839273707-1')
  await expect(page).toHaveURL(/#\/runs$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Run history')
  await expect(page.getByTestId('run-details')).toHaveCount(0)
})

test('costs reformat in Portuguese', async ({ page }) => {
  await page.goto('/#/runs')
  const cost = page.getByTestId('cost').first()
  await expect(cost).toContainText('.')
  await page.getByTestId('lang-pt').click()
  await expect(cost).toContainText(',')
})

test('no horizontal page scroll at 390 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/runs')
  await expect(page.getByTestId('cost').first()).toBeVisible()
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test('real tickets link to their Actions run in both languages', async ({ page }) => {
  await page.goto('/#/runs')
  const link = page.getByRole('link', { name: /NAU-4 · View the run on GitHub Actions/ })
  await expect(link).toHaveAttribute(
    'href',
    'https://github.com/pedromagalhaes/ai-delivery-sandbox/actions/runs/50839273707',
  )
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link.locator('svg[data-icon="external"]')).toBeVisible()
  await page.getByTestId('lang-pt').click()
  await expect(
    page.getByRole('link', { name: /NAU-4 · Ver a execução no GitHub Actions/ }),
  ).toBeVisible()
})

test('examples keep their labels and never link to simulated runs', async ({ page }) => {
  await page.goto('/#/runs')
  const rows = page.locator('tbody tr').filter({ has: page.getByTestId('example-tag') })
  await expect(rows.first()).toBeVisible()
  await expect(rows.locator('a')).toHaveCount(0)
  await expect(page.getByTestId('example-tag').first()).toHaveCSS('font-family', /ui-monospace/)
})

test('repository and reset controls align and work together in both languages', async ({
  page,
}) => {
  await page.goto('/#/runs')
  const repository = page.getByTestId('filter-target-repo')
  const clear = page.locator('.run-filters__clear')
  const rows = page.locator('tbody tr')
  await expect(rows.first()).toBeVisible()
  const total = await rows.count()
  for (const language of ['en', 'pt']) {
    await page.getByTestId('lang-' + language).click()
    await expect(repository).toHaveValue('all')
    await page.setViewportSize({ width: 1280, height: 800 })
    const field = await repository.boundingBox()
    const button = await clear.boundingBox()
    expect(button!.y + button!.height).toBeCloseTo(field!.y + field!.height, 0)
    expect(button!.x).toBeGreaterThan(field!.x)
    await page.setViewportSize({ width: 390, height: 844 })
    const mobileField = await repository.boundingBox()
    const mobileButton = await clear.boundingBox()
    expect(mobileButton!.y).toBeGreaterThanOrEqual(mobileField!.y + mobileField!.height)
    expect(mobileButton!.width).toBeCloseTo(mobileField!.width, 0)
    await repository.selectOption('nau-web')
    await expect(rows.first()).toBeVisible()
    expect(await rows.count()).toBeLessThan(total)
    await expect(page.locator('.runs-table__repo')).toHaveText(
      Array(await rows.count()).fill('nau-web'),
    )
    await page.getByRole('searchbox').fill('NAU-4')
    await expect(rows.first().locator('.runs-table__source')).toHaveText('Jira')
    await clear.click()
    await expect(repository).toHaveValue('all')
    await expect(rows).toHaveCount(total)
  }
})

test('history can be narrowed to a real ticket', async ({ page }) => {
  await page.goto('/#/runs')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Run history')
  await expect(page.getByRole('searchbox')).toBeInViewport()
  await expect(page.locator('main .band, .overview, [data-testid="latest-run"]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Real', exact: true }).click()
  await page.getByRole('searchbox').fill('nau-4')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.locator('tbody')).toContainText('NAU-4')
  await expect(page.locator('tbody a')).toHaveAttribute('href', /actions\/runs\/50839273707$/)
  await expect(page.getByRole('searchbox')).toHaveValue('nau-4')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await expect(page.getByTestId('example-tag').first()).toBeVisible()
})
