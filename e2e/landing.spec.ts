import { expect, test, type Page } from '@playwright/test'

const IDS = ['hero', 'pipeline', 'security', 'roadmap']

const snapType = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)

const openLanding = async (page: Page) => {
  await page.goto('/')
  await expect(page.locator('#s-hero')).toBeVisible()
}

test('four sections in order with room around dividers', async ({ page }) => {
  await openLanding(page)
  await expect(page.locator('section.landing-section')).toHaveCount(IDS.length)
  const ids = await page
    .locator('section.landing-section')
    .evaluateAll((nodes) => nodes.map((node) => node.id))
  expect(ids).toEqual(IDS.map((id) => `s-${id}`))
  const spacing = await page.locator('section.landing-section').evaluateAll((nodes) =>
    nodes.map((el) => {
      const style = getComputedStyle(el)
      return [parseFloat(style.paddingTop), parseFloat(style.paddingBottom)]
    }),
  )
  for (const pair of spacing) expect(Math.min(...pair)).toBeGreaterThan(32)
})

test('See the real PR points at nau-web pull 4', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('real-pr').first()).toHaveAttribute(
    'href',
    'https://github.com/pedromagalhaes/nau-web/pull/4',
  )
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 560 },
  { width: 390, height: 844 },
]) {
  test(`${viewport.width}x${viewport.height} scrolls freely to the footer`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await openLanding(page)
    expect(await snapType(page)).toBe('none')
    const strip = await page.locator('.works-with').evaluate((el) => {
      const tops = Array.from(el.querySelectorAll('li'), (item) => item.offsetTop)
      return {
        rows: new Set(tops).size,
        overflow: el.scrollWidth - el.clientWidth,
        width: el.clientWidth,
        viewport: document.documentElement.clientWidth,
        inner: el.querySelector('.site-container')!.clientWidth,
        hero: document.querySelector('#s-hero .site-container')!.clientWidth,
        background: getComputedStyle(el).backgroundColor,
        pattern: getComputedStyle(el, '::before').backgroundImage,
        image: getComputedStyle(el).backgroundImage,
        neighbours: [el.previousElementSibling!, el.nextElementSibling!].map(
          (node) => getComputedStyle(node).backgroundColor,
        ),
      }
    })
    expect(strip.width).toBe(strip.viewport)
    expect(strip.inner).toBe(strip.hero)
    expect(strip.neighbours).not.toContain(strip.background)
    expect(strip.pattern).toBe('none')
    expect(strip.image).toBe('none')
    expect(strip.overflow).toBe(0)
    expect(strip.rows).toBe(viewport.width === 390 ? 2 : 1)
    await page.keyboard.press('End')
    await expect(page.getByRole('contentinfo')).toBeInViewport()
  })
}

test('no horizontal scroll on a 390px phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openLanding(page)
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
  const gaps = await page.locator('#s-hero').evaluate((hero) => {
    const bounds = (selector: string) => hero.querySelector(selector)!.getBoundingClientRect()
    const diagram = bounds('.hero__box')
    return [
      diagram.top - bounds('.hero__actions').bottom,
      document.querySelector('.works-with')!.getBoundingClientRect().top - diagram.bottom,
    ]
  })
  for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(16)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('checks every limit at once', async ({ page }) => {
    await openLanding(page)
    await expect(page.locator('#s-hero [data-testid="barrier"].is-on')).toHaveCount(2)
  })
})

for (const [scheme, other] of [
  ['dark', 'light'],
  ['light', 'dark'],
] as const) {
  test(`the tool logos match the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/')
    await page.getByTestId('pipeline-diagram').locator('h3 button').first().click()
    const ticket = page.getByTestId('jira-ticket')
    await expect(ticket.locator(`img.${scheme}`)).toBeVisible()
    await expect(ticket.locator(`img.${other}`)).toBeHidden()
    await expect(page.locator('.works-with svg:visible')).toHaveCount(3)
    await expect(page.locator(`.works-with__logo--${scheme}`)).toHaveCount(2)
    const neutral = await page.locator('.works-with').evaluate((el) => getComputedStyle(el).color)
    for (const link of await page.locator('.works-with__link').all()) {
      await expect(link).toHaveCSS('color', neutral)
    }
    for (const logo of await page.locator(`.works-with__logo--${scheme}`).all()) {
      await expect(logo).toBeVisible()
    }
    for (const logo of await page.locator(`.works-with__logo--${other}`).all()) {
      await expect(logo).toBeHidden()
    }
  })
}

test('explores the example by keyboard with motion reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openLanding(page)
  const stages = page.getByTestId('pipeline-diagram').locator('h3').getByRole('button')
  await expect(page.locator('#s-example')).toHaveCount(0)
  await expect(stages).toHaveCount(5)
  await stages.last().press('Enter')
  await expect(page.locator('#s-pipeline button[aria-expanded=true]')).toHaveCount(1)
  const review = page.getByTestId('review-flow')
  await expect(review).toBeVisible()
  expect(await review.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  await stages.last().press('Space')
  await expect(review).toHaveCount(0)
  await stages.nth(2).press('Enter')
  await expect(page.getByTestId('risk').locator('[aria-current]')).toContainText('R1')
  await expect(page.getByTestId('example-link')).toHaveCount(0)
})

test('loops the hero in order and leaves it static with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openLanding(page)
  const diagram = page.locator('#s-hero .diagram.playing')
  const replay = page.locator('#s-hero .replay')
  await replay.press('Enter')
  const firstCycle = await diagram.elementHandle()
  await expect(diagram.locator('.traces')).toHaveCSS('animation-iteration-count', '2')
  const timing = await diagram.evaluate((el) =>
    ['.incoming', '.core svg', '.outgoing', '.result svg'].map((selector) => {
      const animation = el.querySelector(selector)!.getAnimations()[0]!
      const { delay, iterations } = animation.effect!.getTiming()
      return { delay, iterations }
    }),
  )
  expect(timing).toEqual([
    { delay: 450, iterations: 1 },
    { delay: 1150, iterations: 2 },
    { delay: 2650, iterations: 1 },
    { delay: 3300, iterations: 1 },
  ])
  await expect(diagram.locator('.result svg')).toHaveCSS(
    'color',
    await diagram.locator('.outgoing').evaluate((el) => getComputedStyle(el).color),
  )
  await firstCycle.waitForElementState('hidden', { timeout: 7500 })
  await expect(diagram.locator('.incoming')).toHaveCSS('animation-duration', '0.85s')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(replay).toBeHidden()
  expect(await diagram.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
})

test('process accordions support keyboard navigation with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openLanding(page)
  const card = page.getByTestId('pipeline-diagram').locator('h3').getByRole('button').first()
  await card.focus()
  await expect(card).toHaveCSS('outline-style', 'solid')
  await card.hover()
  await expect(card).toHaveCSS('transform', 'none')
  expect(await card.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  await card.press('Enter')
  await expect(card).toHaveAttribute('aria-expanded', 'true')
})

test.describe('touch navigation', () => {
  test.use({ hasTouch: true })

  test('opens a process step by tapping its summary', async ({ page }) => {
    await openLanding(page)
    await page.getByTestId('pipeline-diagram').locator('.summary').nth(1).tap()
    await expect(page.getByTestId('step').nth(1)).toBeVisible()
  })
})

test('section shortcuts preserve the chosen step when opening the security overview', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openLanding(page)
  const nav = page.getByRole('contentinfo')
  await page.getByTestId('how-it-works').click()
  const stages = page.getByTestId('pipeline-diagram').locator('h3').getByRole('button')
  await expect(stages.first()).toBeInViewport()
  await stages.nth(1).press('Enter')
  const isolation = page.getByTestId('step').nth(1)
  await expect(
    isolation.locator('details, [data-dimension], [data-testid="jobs"], [data-testid="evidence"]'),
  ).toHaveCount(0)
  await expect(isolation.locator('.barrier')).toBeVisible()
  expect(
    await isolation
      .getByTestId('isolation-flow')
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0)
  await expect(page.locator('#s-team')).toHaveCount(0)
  await nav.getByText('Security').click()
  await expect(page.locator('#s-security .band__title')).toBeInViewport()
  await expect(page.locator('#s-security details')).toHaveAttribute('open', '')
  await expect(stages.nth(1)).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
})

test('omits repeated run links and bottom-left shortcuts in every step', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openLanding(page)
  const steps = page.getByTestId('step')
  for (const stage of await page.getByTestId('pipeline-diagram').locator('h3 button').all()) {
    await stage.click()
    await expect(steps.locator('.step > a')).toHaveCount(0)
    await expect(page.getByTestId('example-link')).toHaveCount(0)
  }
})

test('highlights the receiving panel when the signal arrives', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await openLanding(page)
  for (const [index, selector] of [
    '.actions',
    '.core',
    '.results',
    '.request',
    '.options',
  ].entries()) {
    await page.locator('#stage-title-' + index).click()
    const panel = page.getByTestId('step').nth(index).locator(selector).first()
    const shadow = await panel.evaluate((node) => {
      const animation = node.getAnimations()[0]!
      animation.pause()
      const timing = animation.effect!.getTiming()
      animation.currentTime =
        timing.delay + (node.classList.contains('core') ? Number(timing.duration) * 0.05 : 350)
      return getComputedStyle(node).boxShadow
    })
    expect(shadow).toContain('8px')
  }
})

test('decision topics still support direct navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [path, id] of [
    ['/#s-roadmap', 's-roadmap'],
    ['/#s-security', 's-security'],
  ] as const) {
    await page.goto('/#' + path)
    await expect(page.locator('#roadmap-info')).toBeHidden()
    await expect(page.locator('#' + id)).toBeFocused()
    await expect(page.locator('#' + id)).toBeInViewport()
  }
})

test('moving forward on a phone reveals the new step inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 })
  await page.goto('/#/#s-pipeline')
  const heading = page.getByTestId('pipeline-diagram').locator('h3').getByRole('button').nth(1)
  await heading.press('Enter')
  await expect(heading).toBeFocused()
  await expect(page.getByTestId('step').nth(1)).toBeVisible()
  await expect(heading).toBeInViewport()
  await expect(page.getByRole('banner')).not.toBeInViewport()
  expect(await heading.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0)
})

test('keeps details optional and resets them when changing steps on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/#s-pipeline')
  const steps = page.getByTestId('step')
  const triggers = page.getByTestId('pipeline-diagram').locator('h3').getByRole('button')
  const toggle = triggers.first()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(steps.first().getByTestId('approval-flow')).toBeHidden()
  await toggle.press('Enter')
  await expect(steps.first().getByTestId('approval-flow')).toBeVisible()
  await expect(
    steps.first().locator('[data-dimension], [data-testid="may"], [data-testid="never"]'),
  ).toHaveCount(0)
  await expect(steps.first().locator('details')).toHaveCount(0)
  await expect(steps.first().getByTestId('jira-ticket').locator('.card')).toHaveCount(1)
  await expect(toggle).toBeFocused()
  await triggers.nth(1).click()
  await expect(steps.first().getByTestId('approval-flow')).toBeHidden()
  await expect(steps.nth(1).getByTestId('isolation-flow')).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

test('keeps pipeline navigation on the landing page', async ({ page }) => {
  await page.goto('/#/#s-pipeline')
  await page.getByTestId('pipeline-diagram').locator('h3').getByRole('button').nth(3).click()
  const panel = page.getByTestId('step').nth(3)
  await expect(
    panel.locator('details, [data-dimension], [data-testid="jobs"], [data-testid="evidence"]'),
  ).toHaveCount(0)
  await expect(panel.getByTestId('pr-flow')).toBeVisible()
  await expect(panel.locator('.request a')).toHaveAttribute(
    'href',
    'https://github.com/pedromagalhaes/nau-web/pull/4',
  )
})

test('the ticket follows the site language without separate controls on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByTestId('lang-pt').click()
  await page.getByRole('button', { name: 'Ticket no Jira' }).click()
  const ticket = page.getByTestId('jira-ticket')
  await expect(ticket.locator('li,h5')).toHaveCount(0)
  await expect(ticket.locator('.card')).toContainText('NAU-4')
  await expect(ticket.locator('button')).toHaveCount(0)
  await page.getByTestId('lang-en').click()
  await expect(ticket.locator('.card span')).toHaveText('Update the homepage headline')
  await page.getByTestId('lang-pt').click()
  await expect(ticket.locator('.card span')).toHaveText('Atualizar o título da página inicial')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('shows approval without nested panels on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/#s-pipeline')
  await page.getByRole('button', { name: 'Jira ticket and approval', exact: true }).press('Enter')
  const flow = page.getByTestId('approval-flow')
  await expect(flow.locator('.actions ol li')).toHaveText([
    'Confirm approval',
    'Validate ticket',
    'Test existing code',
  ])
  await expect(flow.locator('.handoff')).toHaveCount(1)
  await expect(flow.locator('.actions ol')).toHaveAccessibleName('Automatic validation')
  for (const row of await flow.locator('.actions li').all()) {
    expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
  const approval = page.getByTestId('step').first()
  await expect(approval.locator('details, [data-dimension]')).toHaveCount(0)
  await expect(approval.locator('.card')).toContainText('NAU-4')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('opens directly on the Jira board and resets on reopening', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#/#s-pipeline')
  const stages = page.getByTestId('pipeline-diagram').locator('h3 button')
  await stages.first().click()
  const ticket = page.getByTestId('jira-ticket')
  await expect(ticket.locator('.card .cursor')).toHaveCount(1)
  await expect(ticket.locator('.pending,ol')).toHaveCount(0)
  await stages.first().press('Enter')
  await expect(ticket).toHaveCount(0)
  await stages.first().press('Enter')
  await expect(ticket.locator('.lane').first()).toHaveText('To Do')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await stages.nth(1).click()
  const flow = page.getByTestId('isolation-flow')
  await flow.getByRole('button', { name: 'Model Claude Haiku 5.5', exact: true }).press('Enter')
  await expect(flow.locator('#isolation-info')).toContainText('code excerpts')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('moves the Jira card before starting automatic checks and respects reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const toggle = page.getByRole('button', { name: 'Jira ticket and approval', exact: true })
  await toggle.click()
  const flow = page.getByTestId('approval-flow')
  const card = flow.locator('.card')
  const lane = flow.locator('.ready')
  const status = flow.locator('.status path')
  const caption = flow.locator('.handoff')
  await expect(card).toHaveCSS('animation-play-state', 'running')
  const destination = (await lane.boundingBox())!
  await expect(caption).toContainText('Ready for AI')
  expect((await card.boundingBox())!.x).toBeLessThan(destination.x)
  await expect.poll(async () => (await card.boundingBox())!.x).toBeGreaterThan(destination.x)
  await expect(status.first()).toHaveCSS('opacity', '0')
  await expect(caption).toContainText('by hand')
  for (const check of await status.all()) await expect(check).toHaveCSS('opacity', '1')
  await expect(caption).toContainText('Ready for AI')
  expect((await card.boundingBox())!.x).toBeLessThan(destination.x)
  await toggle.click()
  await toggle.click()
  expect((await card.boundingBox())!.x).toBeLessThan(destination.x)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(async () => (await card.boundingBox())!.x).toBeGreaterThan(destination.x)
  for (const check of await status.all()) await expect(check).toHaveCSS('opacity', '1')
  expect(await flow.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
})

test('updates one caption as the request and response cross the proxy', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByTestId('lang-pt').click()
  const toggle = page.getByRole('button', { name: 'Agente isolado', exact: true })
  await toggle.click()
  const flow = page.getByTestId('isolation-flow')
  await expect(flow.locator('#isolation-info .barrier b')).toHaveText(
    'Sem acesso direto à internet',
  )
  await expect(flow.locator('#isolation-info p')).toHaveCount(0)
  await expect(flow.getByRole('note')).toHaveCount(0)
  const labels = flow.locator('.environment')
  await expect(labels).toHaveCount(3)
  for (const label of await labels.all()) {
    await expect(label).toHaveCSS('border-top-style', 'solid')
    await expect(label).toHaveCSS('border-top-width', '1px')
  }
  await expect(flow.locator('.incoming')).toHaveCSS('animation-iteration-count', 'infinite')
  await expect(flow.locator('.incoming')).toHaveCSS('animation-duration', '20s')
  await flow.locator('.exchange').evaluate((scene) => {
    for (const animation of scene.getAnimations({ subtree: true })) animation.updatePlaybackRate(2)
  })
  const caption = flow.locator('#isolation-info .rule')
  await expect(caption).toHaveCount(1)
  const height = (await caption.boundingBox())!.height
  await expect(caption).toContainText('guarda a chave')
  expect((await caption.boundingBox())!.height).toBe(height)
  await expect(caption).toContainText('excertos de código')
  expect((await caption.boundingBox())!.height).toBe(height)
  await expect(flow.locator('.arrows')).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)')
  await expect(caption).toContainText('regista o consumo')
  expect((await caption.boundingBox())!.height).toBe(height)
  await expect(flow.locator('.arrows')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await expect(caption).toContainText('Sem acesso direto à internet')
  await flow.getByRole('button', { name: 'Proxy Valida pedidos' }).press('Enter')
  await expect(caption).toContainText('guarda a chave')
  await expect(caption).not.toContainText('Sem histórico Git')
  await flow.locator('.source').press('Enter')
  await expect(flow.locator('.barrier span')).toHaveText(
    'Sem histórico Git, token do GitHub ou chave do modelo.',
  )
  await toggle.click()
  await expect(flow).toHaveCount(0)
  await toggle.click()
  await expect(flow.getByRole('button', { name: 'Agente' })).toHaveAttribute('aria-pressed', 'true')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(flow.locator('.replay')).toBeHidden()
  await expect(flow.locator('.incoming')).toHaveCSS('animation-name', 'none')
})

test('loops through risk, recorded checks and the outcome in one caption', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Risk and tests', exact: true }).click()
  const flow = page.getByTestId('risk')
  const replay = flow.locator('.replay')
  await replay.press('Enter')
  const marks = flow.locator('.mark')
  const transparent = 'rgba(0, 0, 0, 0)'
  const caption = flow.locator('.rule')
  await expect(caption).toHaveCount(1)
  await expect(caption).toContainText('R1')
  await expect(marks.first()).toHaveCSS('color', transparent)
  await expect(caption).toContainText('Checks run in isolation', { timeout: 6500 })
  await expect(marks.first()).not.toHaveCSS('color', transparent)
  await expect(marks.last()).toHaveCSS('color', transparent)
  await expect(marks.last()).not.toHaveCSS('color', transparent)
  await expect(caption).toContainText('All 6 checks passed.', { timeout: 6500 })
  await expect(caption).toContainText('PR #4')
  await expect(caption).toContainText('R1', { timeout: 6500 })
  await expect(marks.first()).toHaveCSS('color', transparent)
  await replay.press('Enter')
  await expect(caption).toContainText('R1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(replay).toBeHidden()
  await expect(marks.last()).not.toHaveCSS('color', transparent)
  await expect(caption).toContainText('A failed check prevents the PR from opening.')
  expect(await flow.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
})

test('animates the branch and checked files before the pull request', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByTestId('lang-pt').click()
  await page.getByTestId('pipeline-diagram').locator('h3 button').nth(3).press('Enter')
  const flow = page.getByTestId('pr-flow')
  const replay = flow.locator('.replay')
  await replay.press('Enter')
  await expect(flow.locator('.branch')).toHaveCSS('opacity', '1')
  await expect(flow.locator('.proposal')).toHaveCSS('opacity', '0')
  await expect(flow.locator('li').last()).toHaveCSS('opacity', '1')
  await expect(flow.locator('.badges')).toHaveCSS('opacity', '1')
  await expect(flow.locator('.badges')).toContainText('6/6 verificações')
  await replay.press('Enter')
  await expect(flow.locator('.proposal')).toHaveCSS('opacity', '0')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(replay).toBeHidden()
  await expect(flow.locator('.proposal')).toHaveCSS('opacity', '1')
  expect(await flow.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('animates human review without a run footer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByTestId('lang-pt').click()
  const toggle = page
    .getByTestId('pipeline-diagram')
    .getByRole('button', { name: 'Revisão humana', exact: true })
  await toggle.press('Enter')
  const flow = page.getByTestId('review-flow')
  await flow.locator('.replay').press('Enter')
  await expect(flow.locator('.options .merge')).toHaveCSS('opacity', '0.5')
  await expect(flow.locator('.options .merge')).toHaveCSS('opacity', '1')
  await flow.getByRole('button', { name: 'Pedir alterações' }).press('Enter')
  await expect(flow.locator('#review-info')).toContainText('fica aberto')
  await expect(flow.locator('.example')).toHaveCount(0)
  await expect(flow.getByTestId('example-link')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(flow.locator('.replay')).toBeHidden()
  await toggle.press('Enter')
  await toggle.press('Enter')
  await expect(flow.locator('[aria-pressed=true],details,[data-dimension]')).toHaveCount(0)
  expect(await flow.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('explores safeguards and project milestones without nested topics', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/#s-security')
  const security = page.locator('#s-security')
  await expect(security.locator('summary')).toContainText('Anthropic API through the NAU proxy')
  await expect(security.getByText('Execution isolation', { exact: true })).toBeVisible()
  await expect(security.locator('.play')).toHaveCount(0)
  await security.locator('.control').nth(1).press('Enter')
  await expect(security.locator('#guardrail-info')).toContainText('no direct internet access')
  await expect(security.locator('#response, #response-info, .timeline')).toHaveCount(0)
  await expect(security).not.toContainText('The pilot does not yet guarantee')
  await page.getByTestId('lang-pt').click()
  await expect(security.locator('summary')).toContainText(
    'API da Anthropic através do proxy do NAU',
  )
  await expect(security).not.toContainText('O piloto ainda não garante')
  const roadmap = page.locator('#s-roadmap')
  await expect(roadmap.locator('#roadmap-info')).toBeHidden()
  await roadmap.locator('summary').press('Enter')
  await expect(roadmap.locator('#roadmap-info')).toBeVisible()
  await roadmap.locator('ol button').nth(2).press('Enter')
  await expect(roadmap.locator('#roadmap-info')).toContainText('bibliotecas')
  await roadmap.locator('ol button').last().press('Enter')
  await expect(roadmap.locator('#roadmap-info')).toContainText('Cifrar os patches')
  await expect(roadmap.locator('.replay')).toBeHidden()
  await roadmap.locator('summary').press('Space')
  await expect(roadmap.locator('#roadmap-info')).toBeHidden()
  await expect(security.locator('#guardrail-info')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await expect(security.locator('a')).toHaveAttribute(
    'href',
    'https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html',
  )
  await expect(security.locator('#guardrail-info')).toContainText('acesso direto')
})

test('the infrastructure logos open the isolated agent step', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openLanding(page)
  for (const name of ['Codex', 'Claude', 'Docker']) {
    await page.getByRole('link', { name, exact: true }).click()
    await expect(page.getByTestId('agent-infrastructure')).toBeVisible()
    await page.locator('#stage-title-1').click()
    await expect(page.getByTestId('agent-infrastructure')).toBeHidden()
  }
})

test('guardrails rotate only when open and pause on selection', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#/#s-security')
  const panel = page.locator('#s-security')
  const signal = panel.locator('.signal')
  const active = panel.locator('.control[aria-pressed=true]')
  await expect(signal).toBeVisible()
  await expect(active).toHaveText('Execution isolation')
  await expect(active).toHaveText('Network restrictions', { timeout: 7500 })
  await panel.locator('.control').last().press('Enter')
  await expect(signal).toHaveCount(0)
  await expect(panel.locator('#guardrail-info')).toContainText('cannot merge')
  await panel.getByRole('button', { name: 'Resume animation' }).click()
  await expect(signal).toBeVisible()
  await panel.locator('summary').click()
  await expect(signal).toHaveCount(0)
  await panel.locator('summary').click()
  await expect(active).toHaveText('Execution isolation')
  await expect(signal).toBeVisible()
})
