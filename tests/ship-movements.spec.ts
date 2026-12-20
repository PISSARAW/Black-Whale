import { expect, test } from 'playwright/test'

const start = '/fr/ship?eventId=ch-373-camilla-resurrects-after-musse-kills-her'

test('reconstruction keeps the deck and filters through the corridor, reload and return', async ({
  page,
}) => {
  await page.goto(start)
  await page.waitForLoadState('networkidle')
  await page.getByRole('button', { name: 'Niveau 1', exact: true }).first().click()
  await page.getByRole('button', { name: 'Filtres', exact: true }).click()
  await page.getByLabel('Reconstruire les positions').check()
  await expect(page.locator('.group-badge[aria-label*="1002"]')).toBeVisible()
  await page
    .locator('select')
    .filter({ has: page.locator('option[value="CONFIRMED"]') })
    .selectOption('CONFIRMED')
  await page.getByLabel('Maisons royales').check()
  await page.keyboard.press('Escape')
  const next = page.getByRole('button', { name: 'Événement suivant', exact: true })
  await next.click()
  const title = page.locator('.event-title')
  await expect(title).toContainText('Après le réveil de Camilla')
  await next.click()
  await expect(title).toContainText('Camilla gagne le couloir')
  await expect(page.locator('.group-badge[aria-label*="Royal Residential Sector"]')).toBeVisible()
  const params = new URL(page.url()).searchParams
  expect(Object.fromEntries(params)).toMatchObject({
    tier: 'tier-1',
    positions: 'world',
    certainty: 'CONFIRMED',
    faction: 'princes',
    moment: 'phase:373.2-0',
  })
  await page.reload()
  await page.waitForLoadState('networkidle')
  await expect(title).toContainText('Camilla gagne le couloir')
  await next.click()
  await expect(title).toContainText('Camilla abat Wolfe et blesse Furykov')
  await next.click()
  await expect(title).toContainText('Camilla attaque Benjamin')
  await expect(page.locator('.group-badge[aria-label*="1001"]')).toBeVisible()
  await expect(page.locator('.group-badge[aria-label*="Royal Residential Sector"]')).toHaveCount(0)
  await page.keyboard.press('ArrowLeft')
  await expect(title).toContainText('Camilla abat Wolfe et blesse Furykov')
  await page.keyboard.press('ArrowLeft')
  await expect(title).toContainText('Camilla gagne le couloir')
})

test('the scene selector reaches both ends of the Magical Worm journey', async ({ page }) => {
  await page.goto(start + '&tier=tier-1&positions=world')
  await page.waitForLoadState('networkidle')
  await page.locator('.timeline-toggle').click()
  for (const [title, room] of [
    ['Magical Worm de Fugetsu', '1011'],
    ['Fugetsu traverse', '1010'],
  ] as const) {
    const option = page.locator('#ship-event option').filter({ hasText: title })
    await page.locator('#ship-event').selectOption((await option.getAttribute('value')) as string)
    await expect(page.locator('.event-title')).toContainText(title)
    await expect(page.locator('.group-badge[aria-label*="' + room + '"]')).toBeVisible()
  }
})

test('a direct map link can normalize its query after hydration without a page error', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  // Deliberately put the map options before eventId to trigger URL normalization.
  await page.goto(
    '/fr/ship?positions=world&tier=tier-1&eventId=ch-373-camilla-resurrects-after-musse-kills-her',
  )
  await page.waitForLoadState('networkidle')
  await expect(page.locator('.group-badge[aria-label*="1002"]')).toBeVisible()
  expect(errors).toEqual([])
  await page.getByRole('button', { name: 'Événement suivant', exact: true }).click()
  await expect(page.locator('.event-title')).toContainText('Après le réveil de Camilla')
  await page.getByRole('button', { name: 'Événement suivant', exact: true }).click()
  await expect(page.locator('.event-title')).toContainText('Camilla gagne le couloir')
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toMatchObject({
    tier: 'tier-1',
    positions: 'world',
    moment: 'phase:373.2-0',
  })
  expect(errors).toEqual([])
})
