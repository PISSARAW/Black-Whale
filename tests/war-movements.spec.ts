import { expect, test, type Page } from 'playwright/test'

async function open(page: Page, path: string) {
  await page.goto(path)
  await expect(page.locator('.movements')).toBeVisible()
  await page.waitForLoadState('networkidle')
}

async function showRegister(page: Page) {
  const panel = page.locator('.mv-fold')
  if ((await panel.getAttribute('aria-expanded')) === 'false') await panel.click()
}

test('replays the recorded stops and opens the list of visits to a room', async ({ page }) => {
  await open(page, '/fr/war/movements?follow=kurapika&chapter=360')
  const rows = page.locator('.mv-rows .stop')
  await expect(rows).toHaveCount(4)
  await page.getByRole('button', { name: 'Lire le trajet' }).click()
  await expect(rows.first()).toHaveAttribute('aria-current', 'step')
  await expect(page.locator('.reading h2')).toHaveText('Salle du banquet')
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByRole('button', { name: 'Étape suivante' }).click()
  await expect(rows.nth(2)).toHaveAttribute('aria-current', 'step')
  await showRegister(page)
  await page.getByRole('button', { name: /Lieux \d/ }).click()
  await page.locator('.place-entry').filter({ hasText: 'Chambre 1014' }).click()
  await expect(rows).toHaveCount(2)
  await expect(page.locator('.mv-map a[href*="/tour?space="]')).toBeVisible()
  await expect(page.locator('.mv-map a[href*="/ship?tier="]')).toBeVisible()
  await page.reload()
  await expect(rows).toHaveCount(2)
  await expect(page.locator('.reading h2')).toHaveText('Chambre 1014')
})

test('compares passengers, restores the selected stop and filters the full register', async ({
  page,
}) => {
  await open(page, '/fr/war?view=positions&chapter=420')
  await page.getByRole('button', { name: 'Comparer', exact: true }).click()
  const modal = page.getByRole('dialog', { name: 'Choisir les passagers' })
  await modal.getByRole('searchbox').fill('oito')
  await modal.getByRole('button', { name: /Oito Hui/ }).click()
  await modal.getByRole('button', { name: /Afficher/ }).click()
  await expect(page.locator('.mv-compare button')).toHaveCount(2)
  await expect(page.locator('.mark.active .medal')).toHaveCount(2)
  await showRegister(page)
  await page.locator('.mv-rows .stop').first().click()
  await expect(page.locator('.mv-compare button:disabled')).toHaveCount(1)
  await page.reload()
  await page.waitForLoadState('networkidle')
  await expect(page.locator('.mv-compare button:disabled')).toHaveCount(1)
  await showRegister(page)
  await page.getByRole('button', { name: 'Tout voir', exact: true }).click()
  await expect(page.locator('.mv-rows .stop').nth(200)).toBeAttached()
  const height = await page.locator('.movement-deck').evaluate((el) => el.clientHeight)
  expect(height).toBeGreaterThan(page.viewportSize()!.height * 0.8)
  expect(height).toBeLessThanOrEqual(page.viewportSize()!.height)
  await page.locator('.mv-search input').fill('Kurapika 1014')
  await expect(page.locator('.mv-rows .stop')).toHaveCount(3)
  await page.getByLabel('Filtrer par pont').selectOption('tier-2')
  await expect(page.locator('.mv-rows .stop')).toHaveCount(0)
  await page.getByRole('button', { name: 'Effacer les filtres' }).click()
  await expect(page.locator('.mv-rows .stop').nth(200)).toBeAttached()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
})

test('caps every visit at the spoiler limit and handles an empty chapter range', async ({
  context,
  page,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '360', url: baseURL! }])
  await open(page, '/war/movements?chapter=420&q=Kurapika')
  await expect(page.locator('.mv-rows .stop')).toHaveCount(4)
  await expect(page.locator('.mv-title input[name=chapter]')).toHaveValue('360')
  await page.getByRole('button', { name: 'Select chapters' }).click()
  await page.locator('.mv-title input[name=chapter]').fill('350')
  await page.locator('.mv-title button[type=submit]').click()
  await expect(page.locator('.mv-map')).toContainText('No recorded movements')
  await expect(page.locator('.mv-rows .stop')).toHaveCount(0)
})

test('switches from the 3D scene to the interactive 2D plan', async ({ page }) => {
  await open(page, '/fr/war/movements')
  await page.getByRole('button', { name: 'Passages dans ce lieu' }).click()
  const visits = page.getByRole('dialog', { name: 'Chambre 1014' })
  await expect(visits.getByRole('button', { name: /Comparer avec Oito Hui/ })).toBeVisible()
  await visits.getByRole('button', { name: 'Fermer' }).click()
  await expect(page.locator('.mv-scene.ready')).toBeVisible({ timeout: 30000 })
  await page.getByRole('button', { name: 'Afficher le plan 2D' }).click()
  const drawing = page.locator('.floor > g').first()
  await expect(page.locator('.mv-leg').first()).toBeVisible()
  await expect(page.locator('.room-number')).toHaveCount(14)
  const initial = await drawing.getAttribute('transform')
  await page.getByRole('button', { name: 'Zoom avant' }).click()
  await expect(drawing).not.toHaveAttribute('transform', initial!)
  await page.getByRole('button', { name: 'Recadrer le trajet' }).click()
  await expect(drawing).toHaveAttribute('transform', initial!)
  await expect(drawing).toHaveAttribute('transform', /matrix\(1 0 0 1 0 0\)/)
  await page.getByRole('button', { name: 'Détails du plan' }).click()
  await expect(page.locator('.room-number')).toHaveCount(0)
  await page.getByRole('button', { name: 'Suivre le passager' }).click()
  await page.getByRole('button', { name: 'Étape précédente' }).click()
  await expect(page.locator('.reading h2')).toHaveText('Chambre 1003')
  await expect(page.locator('.mark.active')).toBeInViewport()
  await page.locator('.legend').click()
  await expect(page.locator('.mv-info')).toContainText('chemin possible')
})

test('moves the camera and passenger together through the first doorway, pauses and reframes', async ({
  page,
  isMobile,
}) => {
  await open(page, '/fr/war/movements')
  const scene = page.locator('canvas.mv-scene.ready')
  await expect(scene).toBeVisible({ timeout: 30000 })
  const read = async () =>
    scene.evaluate((el) => {
      const d = (el as HTMLCanvasElement).dataset
      return {
        x: Number(d.x),
        z: Number(d.z),
        cameraX: Number(d.cameraX),
        cameraZ: Number(d.cameraZ),
        bearing: Number(d.bearing),
        distance: Number(d.distance),
      }
    })
  const start = await read()
  if (isMobile) {
    // The short phone toolbar offers route framing. The full-height toolbar also has deck and compass controls.
    await page.getByRole('button', { name: 'Recadrer le trajet' }).click()
    await expect(scene).toHaveAttribute('data-camera', 'route')
    await page.setViewportSize({ width: 390, height: 844 })
  }
  await page.getByRole('button', { name: 'Voir tout le pont' }).click()
  await expect(scene).toHaveAttribute('data-camera', 'deck')
  await page.getByLabel('Vitesse de lecture').selectOption({ label: '×4' })
  await page.getByRole('button', { name: 'Lire le trajet' }).click()
  await expect(scene).toHaveAttribute('data-camera', 'stop')
  await expect(page.locator('.mv-destination')).toContainText('Salle du banquet')
  await expect.poll(async () => (await read()).distance, { timeout: 20000 }).toBeGreaterThan(2)
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await expect(scene).toHaveAttribute('data-playing', 'false')
  const paused = await read()
  expect(paused.z).toBeGreaterThan(start.z + 1)
  expect(
    Math.hypot(paused.cameraX - start.cameraX, paused.cameraZ - start.cameraZ),
  ).toBeGreaterThan(1)
  await page.getByRole('button', { name: 'Tourner à gauche' }).click()
  await expect
    .poll(async () => Math.abs((await read()).bearing - paused.bearing))
    .toBeGreaterThan(3)
  expect((await read()).distance).toBeCloseTo(paused.distance, 2)
  await page.getByLabel('Étape du trajet').fill('0.2')
  await expect.poll(async () => (await read()).distance).toBeGreaterThan(15)
  const turn = await read()
  expect(turn.x).toBeLessThan(start.x - 2)
  expect(Math.hypot(turn.cameraX - turn.x, turn.cameraZ - turn.z)).toBeCloseTo(6.28, 1)
  await page.getByRole('button', { name: 'Lire le trajet' }).click()
  await expect.poll(async () => (await read()).distance).toBeGreaterThan(turn.distance + 0.5)
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
})

test('keeps the working map and player when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = new Proxy(getContext, {
      apply(target, element, args) {
        return args[0] === 'webgl2' ? null : Reflect.apply(target, element, args)
      },
    })
  })
  await open(page, '/fr/war/movements')
  await expect(page.locator('.floor')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Afficher la vue 3D' })).toBeDisabled()
  await page.getByRole('button', { name: 'Lire le trajet' }).click()
  await expect(page.locator('.mv-destination')).toContainText('Salle du banquet')
})
