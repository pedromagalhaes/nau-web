import { expect, test } from '@playwright/test'

const INNER = ['/#/#s-pipeline', '/#/#s-security']

for (const path of INNER) {
  test(`${path} uses the plain page header`, async ({ page }) => {
    await page.goto(path)
    const band = page.locator('.band').first()
    await expect(band).toBeVisible()
    const art = band.locator('svg[data-scene]')
    await expect(art).toBeVisible()
    expect(await art.evaluate((el) => el.getBoundingClientRect().right <= window.innerWidth)).toBe(
      true,
    )
    const style = await band.evaluate((node) => {
      const s = getComputedStyle(node)
      return { image: s.backgroundImage }
    })
    expect(style.image).toBe('none')
  })
}

test('aligns the visible pipeline artwork with the accordion edge and heading centre', async ({
  page,
}) => {
  await page.goto('/#/#s-pipeline')
  const offsets = await page.locator('#s-pipeline').evaluate((section) => {
    const art = section.querySelector<SVGSVGElement>('svg[data-scene="pipeline"]')!
    const view = art.viewBox.baseVal
    const edge = new DOMPoint(view.width, view.height / 2).matrixTransform(art.getScreenCTM()!)
    const copy = section.querySelector('.band__copy')!.getBoundingClientRect()
    const steps = section.querySelector('[data-testid="pipeline-diagram"]')!.getBoundingClientRect()
    return [edge.x - steps.right, edge.y - (copy.top + copy.height / 2)]
  })
  for (const offset of offsets) expect(Math.abs(offset)).toBeLessThan(1)
})

test('the page kicker is plain text, not an uppercase accent label', async ({ page }) => {
  await page.goto('/#/#s-pipeline')
  await expect(page.getByTestId('band-kicker')).toHaveCSS('text-transform', 'none')
})

test('the security safeguards never overlap', async ({ page }) => {
  await page.goto('/#/#s-security')
  const items = page.locator('#s-security .guardrails .control')
  await expect(items.first()).toBeVisible()
  const boxes = await items.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect),
  )
  expect(boxes).toHaveLength(6)
  for (let i = 0; i < boxes.length; i++) {
    for (const b of boxes.slice(i + 1)) {
      const a = boxes[i]!
      expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(
        true,
      )
    }
  }
})

test('the header scrolls out of view on both pages', async ({ page }) => {
  for (const path of ['/', '/#/runs']) {
    await page.goto(path)
    const header = page.locator('header.nav')
    await expect(header).toBeInViewport()
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
    await expect(header).not.toBeInViewport()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
  }
})

test('keyboard activation brings the requested pipeline step into view', async ({ page }) => {
  await page.goto('/#/#s-pipeline')
  const buttons = page.getByTestId('pipeline-diagram').locator('h3 button')
  await buttons.first().press('Enter')
  await buttons.last().press('Enter')
  await expect(buttons.last()).toBeFocused()
  await expect(buttons.last()).toHaveAttribute('aria-expanded', 'true')
  await expect(buttons.last()).toBeInViewport()
  await expect(page.getByTestId('step').last()).toBeInViewport()
})

test('security explains the agent route without motion or horizontal overflow', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/#isolation')
  const diagram = page.locator('.scene.exchange')
  const proxy = diagram.locator('.core')
  await proxy.press('Enter')
  await expect(proxy).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#isolation-info')).toBeVisible()
  expect(await diagram.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('shows the recorded risk and checks without nested panels', async ({ page }) => {
  await page.goto('/#/#s-pipeline')
  const buttons = page.getByTestId('pipeline-diagram').locator('h3').getByRole('button')
  await buttons.nth(1).click()
  await expect(page.getByTestId('step').nth(1)).toBeVisible()
  await expect(page.getByTestId('step').first()).toBeHidden()
  await expect(buttons.nth(1)).toHaveAttribute('aria-expanded', 'true')
  await expect(buttons.nth(1)).toBeInViewport()
  const scale = page.getByTestId('risk')
  await expect(scale).toBeHidden()
  await buttons.nth(2).press('Enter')
  await expect(page.getByTestId('example-link')).toHaveCount(0)
  const toggle = buttons.nth(2)
  await expect(scale).toBeVisible()
  await expect(scale.locator('details')).toHaveCount(0)
  await expect(scale.locator('[aria-current]')).toContainText('R1')
  await expect(scale.locator('.checks li')).toHaveCount(6)
  await expect(scale.locator('.checks .mark[aria-label="Passed"]')).toHaveCount(6)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await toggle.press('Space')
  await expect(scale).toBeHidden()
  await toggle.press('Enter')
  await buttons.nth(3).click()
  await expect(scale).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('every pipeline icon has room for its drawing inside its frame', async ({ page }) => {
  await page.goto('/#/#s-pipeline')
  const icons = page.getByTestId('pipeline-diagram').locator('button svg')
  await expect(icons).toHaveCount(5)
  const sizes = await icons.evaluateAll((nodes) =>
    nodes.map((node) => {
      const style = getComputedStyle(node)
      return Math.min(
        node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
        node.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom),
      )
    }),
  )
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(20)
})

for (const width of [1440, 900, 390, 320]) {
  test(`page edges match the header and footer at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/#/#s-security']) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const edges = await page
        .locator('.nav__inner, .landing-section__inner, .band__banner, .footer .inner')
        .evaluateAll((nodes) =>
          nodes.map((node) => {
            const { left, right } = node.getBoundingClientRect()
            return [left, right]
          }),
        )
      expect(edges.length).toBeGreaterThanOrEqual(3)
      for (const edge of edges) expect(edge).toEqual(edges[0])
    }
  })
}

test('centres the plus and minus strokes in both toggles', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const [topic, counts] of [
    ['security', [1, 2]],
    ['roadmap', [2, 1]],
  ] as const) {
    const summary = page.locator('#s-' + topic + ' summary').first()
    const toggle = summary.locator('svg.toggle')
    for (const strokes of counts) {
      const offsets = await toggle.evaluate((svg) => {
        const circle = svg.getBoundingClientRect()
        return Array.from(svg.querySelectorAll('path'))
          .filter((path) => getComputedStyle(path).display !== 'none')
          .map((path) => {
            const line = path.getBoundingClientRect()
            return Math.hypot(
              (line.left + line.right - circle.left - circle.right) / 2,
              (line.top + line.bottom - circle.top - circle.bottom) / 2,
            )
          })
      })
      expect(offsets).toHaveLength(strokes)
      for (const offset of offsets) expect(offset).toBeLessThan(1)
      await summary.click()
    }
  }
})

test('uses the same footer treatment for isolation and risk checks', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/#s-pipeline')
  const noteStyle = (id: string) =>
    page.locator(id).evaluate((node) => {
      const css = getComputedStyle(node)
      return [
        css.padding,
        css.borderTop,
        css.textAlign,
        css.backgroundColor,
        css.fontSize,
        css.lineHeight,
        css.fontWeight,
        css.gap,
      ]
    })
  await page.locator('#stage-title-1').click()
  const isolation = await noteStyle('#isolation-info .barrier')
  await expect(page.locator('#isolation-info [data-icon="sealed"]')).toBeVisible()
  await page.locator('#stage-title-2').click()
  expect(await noteStyle('[data-testid="risk"] .rule')).toEqual(isolation)
})

test('keeps space around the GitHub Actions frame and centres the connectors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/#isolation')
  const layout = await page.locator('.scene.exchange').evaluate((scene) => {
    const bounds = (selector: string) => scene.querySelector(selector)!.getBoundingClientRect()
    const frame = bounds('.infrastructure')
    const area = scene.getBoundingClientRect()
    const wire = bounds('.circuit')
    const agent = bounds('.source')
    return {
      top: frame.top - area.top,
      bottom: area.bottom - frame.bottom,
      offset: Math.abs(wire.top + wire.height / 2 - agent.top - agent.height / 2),
      width: area.width,
    }
  })
  expect(layout.top).toBe(layout.width <= 580 ? 24 : 32)
  expect(layout.bottom).toBe(layout.top)
  expect(layout.offset).toBeLessThan(1)
})

test('aligns the three isolation labels and keeps them clear of the icons', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/#isolation')
  const nodes = page.locator('.exchange button.node')
  await expect(nodes).toHaveCount(3)
  const rows = await nodes.evaluateAll((items) =>
    items.map((node) => {
      const bounds = (selector: string) => node.querySelector(selector)!.getBoundingClientRect()
      const icon = bounds(':scope > svg')
      const title = bounds('span').bottom
      const caption = bounds('small').top
      return { title, caption, gap: Math.min(icon.top - title, caption - icon.bottom) }
    }),
  )
  expect(new Set(rows.map((row) => row.title)).size).toBe(1)
  expect(new Set(rows.map((row) => row.caption)).size).toBe(1)
  for (const row of rows) expect(row.gap).toBeGreaterThanOrEqual(16)
})
