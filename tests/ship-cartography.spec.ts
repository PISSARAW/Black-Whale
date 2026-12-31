import { expect, test } from 'playwright/test'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/ship?tier=tier-2')
  await expect(page.locator('.drawing')).toHaveCSS('transform', /matrix/, { timeout: 45000 })
})

test('schematic seating, group portraits and route lettering remain distinct', async ({
  page,
  isMobile,
}) => {
  await expect(page.locator('.deck-details .fittings').first()).toBeVisible()
  await expect(page.locator('.crowd.portraits img').first()).toBeVisible()
  if (isMobile) {
    await page.getByRole('button', { name: 'Zoomer', exact: true }).click()
    await page.getByRole('button', { name: 'Zoomer', exact: true }).click()
  }
  const labels = page.locator('#tier-2-zones text')
  const corridor = labels.filter({ hasText: 'Couloir arrière' })
  const passage = labels.filter({ hasText: 'Route C' })
  await expect(corridor).toBeVisible()
  await expect(passage).toBeVisible()
  // WebKit can give both SVG labels the drawing's origin in boundingBox().
  const labelGap = () =>
    labels.evaluateAll((texts) => {
      const [hall, gate] = ['Couloir arrière', 'Route C'].map((name) =>
        texts.find((text) => text.textContent === name)?.getBoundingClientRect(),
      )
      return hall && gate ? gate.left - hall.right : -1
    })
  await expect.poll(labelGap).toBeGreaterThan(3)
})

test('the mobile inset fits the whole hull and restores the closer view', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Portrait deck framing')
  const width = async () => (await page.locator('.drawing .hull').first().boundingBox())!.width
  const screen = page.viewportSize()!.width
  await expect.poll(width).toBeGreaterThan(screen * 1.25)
  await page.getByRole('button', { name: 'Voir tout le pont' }).click()
  await expect.poll(width).toBeLessThan(screen)
  await page.getByRole('button', { name: 'Recentrer le pont' }).click()
  await expect.poll(width).toBeGreaterThan(screen * 1.25)
})

test('guidance groups straight runs but retains individual passages and editing', async ({
  page,
}) => {
  await page.locator('.ship-actions .route-action').click()
  const planner = page.locator('.directions')
  const from = planner.getByRole('combobox', { name: 'Départ', exact: true })
  await from.fill('1001')
  await from.press('Enter')
  const to = planner.getByRole('combobox', { name: 'Arrivée', exact: true })
  await to.fill('1014')
  await to.press('Enter')
  await expect(page.locator('.guidance strong')).toContainText('1001')
  await expect(planner.locator('.endpoint input').first()).toBeHidden()
  await page.getByRole('button', { name: 'Étape suivante' }).click()
  await expect(page.locator('.guidance strong')).toContainText('Tournez')
  await expect(page.locator('.map-ink .journey.passed').first()).toBeAttached()
  await expect(page.locator('.map-ink .bearing')).toBeAttached()
  const viewport = page.viewportSize()!
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator('.map-ink .here')).toBeInViewport()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.map-ink .here')).toBeInViewport()
  await page.setViewportSize(viewport)
  await planner.locator('summary').click()
  await planner.locator('ol button').last().click()
  await expect(page.locator('.guidance')).toContainText('arrivé')
  await planner.getByRole('button', { name: 'Modifier', exact: true }).click()
  await expect(planner.locator('.endpoint input').first()).toBeVisible()
})

test('the screening room and Justice share two routes and a resumable link', async ({ page }) => {
  await page.locator('.ship-actions .route-action').click()
  const planner = page.locator('.directions')
  const from = planner.getByRole('combobox', { name: 'Départ', exact: true })
  await from.fill('projection')
  await planner
    .getByRole('option', { name: /Salle de projection/ })
    .first()
    .click()
  const destination = planner.getByRole('combobox', { name: 'Arrivée', exact: true })
  await destination.fill('ministere')
  await destination.press('Enter')
  await expect(planner.locator('.endpoints')).toContainText('Ministère de la Justice')
  await expect(page.locator('.map-ink .journey.inferred').first()).toBeVisible()
  await expect(page.locator('.map-ink .secondary').first()).toBeVisible()
  await planner.locator('summary').click()
  await expect(planner.locator('ol')).toContainText('Couloir principal')
  await page.getByRole('button', { name: 'Suivre le tracé secondaire' }).press('Enter')
  await expect(planner.locator('.alternate')).toHaveAttribute('aria-pressed', 'true')
  await planner.getByRole('button', { name: 'Étape suivante' }).click()
  const before = await planner.locator('.guidance').innerText()
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  )
  await planner.getByRole('button', { name: 'Partager le trajet' }).click()
  const link = await planner.getByLabel('Lien du trajet').inputValue()
  expect(link).toContain('routeVia=alternate')
  expect(link).toContain('routeStep=')
  await page.goto(link)
  await expect(planner.locator('.alternate')).toHaveAttribute('aria-pressed', 'true')
  await expect(planner.locator('.guidance')).toHaveText(before, { useInnerText: true })
  await page.keyboard.press('Escape')
  await expect(page.locator('.map-ink .secondary')).toHaveCount(0)
})

test('interdeck links focus the opposite landing and keep the return path', async ({ page }) => {
  const gate = page.getByRole('button', { name: 'Sas · Pont 3', exact: true })
  await gate.click()
  await expect(page).toHaveURL(/tier=tier-3/)
  const back = page.getByRole('button', { name: 'Sas · Pont 2', exact: true })
  await expect(back).toBeInViewport()
  await back.press('Enter')
  await expect(page).toHaveURL(/tier=tier-2/)
  await expect(gate).toBeInViewport()
})

test('shared endpoints and steps cannot bypass a reading limit', async ({ page, baseURL }) => {
  await page.context().addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  await page.goto(
    '/fr/ship?tier=tier-2&routeFrom=tier-2-screening-room&routeTo=tier-2-ministry-of-justice&routeStep=tier-2-main-corridor&routeVia=alternate',
  )
  const planner = page.locator('.directions')
  await expect(planner).toBeVisible()
  await expect(planner).not.toContainText('Ministère de la Justice')
  await expect(planner).not.toContainText('Couloir principal')
  await expect(planner.locator('.guidance')).toHaveCount(0)
  await expect(page.locator('.journey,.other-route')).toHaveCount(0)
  await expect(page).not.toHaveURL(/routeFrom|routeTo|routeStep/)
})

test('mobile exploration clears the floating tools until the next tap', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Touch layout')
  const workspace = page.locator('.ship-workspace')
  const finder = page.locator('.ship-toolbar .finder')
  await page.mouse.move(160, 226)
  await page.mouse.down()
  await page.mouse.move(230, 220, { steps: 5 })
  await expect(workspace).toHaveAttribute('data-exploring', '')
  await expect(finder).toHaveCSS('pointer-events', 'none')
  await page.mouse.up()
  await page.mouse.click(180, 200)
  await expect(workspace).not.toHaveAttribute('data-exploring', '')
  await expect(finder).toBeVisible()
})
