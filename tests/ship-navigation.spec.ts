import { expect, test } from 'playwright/test'

const route =
  '/fr/ship?tier=tier-2&routeFrom=tier-2-screening-room&routeTo=tier-2-ministry-of-justice'

test('the alternative survives a reload, a nearby record and a round trip through the walk', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(route)
  const guidance = page.locator('.guidance')
  const planner = page.locator('.directions')
  await expect(planner.locator('.comparison button')).toHaveCount(2)
  await expect(planner.locator('.comparison')).toContainText('≈')
  await planner.locator('.alternate').click()
  await guidance.getByRole('button', { name: 'Étape suivante' }).click()
  await expect(page).toHaveURL(/routeStep=tier-2-aft-corridor/)
  await page.reload()
  await expect(guidance).toContainText('2 / 3')
  await expect(planner.locator('.alternate')).toHaveAttribute('aria-pressed', 'true')
  await planner.getByRole('button', { name: 'À proximité' }).click()
  await planner.locator('.nearby button').first().click()
  await expect(page.locator('.location-panel')).toBeVisible()
  await expect(planner).toBeHidden()
  await page.getByRole('button', { name: 'Reprendre le trajet' }).click()
  await expect(guidance).toContainText('2 / 3')
  await planner.getByRole('link', { name: 'Continuer en 3D' }).click()
  const walk = page.locator('.walk-directions')
  await expect(walk).toContainText('Ministère de la Justice', { timeout: 45000 })
  await walk.getByRole('button', { name: 'Étape suivante' }).click()
  await walk.getByRole('link', { name: 'Retour au trajet' }).click()
  await expect(guidance).toContainText('arrivé')
  await expect(page).toHaveURL(/routeVia=alternate/)
  await page.keyboard.press('Escape')
  await expect(page).not.toHaveURL(/routeFrom|routeTo|routeVia|routeStep/)
})

test('an intermediate room stays in the itinerary after reversing it', async ({ page }) => {
  await page.goto(route)
  const planner = page.locator('.directions')
  await planner.getByRole('button', { name: 'Modifier' }).click()
  await planner.getByRole('button', { name: 'Ajouter une escale' }).click()
  const stop = planner.getByRole('combobox', { name: 'Escale 1' })
  await stop.fill('protection')
  await planner
    .getByRole('option', { name: /protection/i })
    .first()
    .click()
  await expect(page).toHaveURL(/routeStop=/)
  const slug = new URL(page.url()).searchParams.get('routeStop')
  await planner.getByRole('button', { name: 'Inverser le trajet' }).click()
  await expect(page).toHaveURL(/routeFrom=tier-2-ministry-of-justice/)
  expect(new URL(page.url()).searchParams.get('routeStop')).toBe(slug)
  await expect(page.locator('.map-ink .route-marker')).toHaveCount(3)
})

test('portrait overview lists every level separately from the hull', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/ship')
  const index = page.locator('.levels.directory')
  await expect(index.locator('.level')).toHaveCount(5)
  await expect(index).toContainText('VIP et services')
  const hull = await page.locator('.overview .hull').first().boundingBox()
  expect(hull!.y + hull!.height).toBeLessThan((await index.boundingBox())!.y)
  await index.getByRole('button', { name: 'Niveau 2', exact: true }).click()
  await expect(page).toHaveURL(/tier=tier-2/)
})
