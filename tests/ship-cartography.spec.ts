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
  await expect
    .poll(async () => {
      const a = await corridor.boundingBox()
      const b = await passage.boundingBox()
      return b!.x - a!.x - a!.width
    })
    .toBeGreaterThan(3)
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
  await planner.locator('select').nth(0).selectOption({ label: 'Chambre 1001 (Benjamin)' })
  await planner.locator('select').nth(1).selectOption({ label: 'Chambre 1014 (Woble)' })
  await expect(page.locator('.guidance strong')).toContainText('1001')
  await expect(planner.locator('select').first()).toBeHidden()
  await page.getByRole('button', { name: 'Étape suivante' }).click()
  await expect(page.locator('.guidance strong')).toContainText('Tournez')
  await expect(page.locator('.map-ink .journey.passed').first()).toBeAttached()
  await expect(page.locator('.map-ink .bearing')).toBeAttached()
  await planner.locator('summary').click()
  await planner.locator('ol button').last().click()
  await expect(page.locator('.guidance')).toContainText('arrivé')
  await planner.getByRole('button', { name: 'Modifier', exact: true }).click()
  await expect(planner.locator('select').first()).toBeVisible()
})
