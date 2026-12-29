import { expect, test, type Page } from 'playwright/test'

const search = (page: Page) =>
  page.getByRole('combobox', { name: 'Rechercher dans le Black Whale' })

async function find(page: Page, query: string) {
  await search(page).fill(query)
  await expect(page.getByRole('option').first()).toBeVisible()
  await search(page).press('Enter')
}

test.beforeEach(async ({ page }) => {
  await page.goto('/fr/ship')
  await page.waitForLoadState('networkidle')
})

test('find a room, manipulate the cutaway and plan a reversible trip to it', async ({ page }) => {
  await find(page, '1014')
  const room = page.locator('.location-panel')
  await expect(room).toContainText('Chambre 1014')
  await expect(page).toHaveURL(/tier=tier-1&location=.*1014/)
  await room.getByRole('button', { name: 'Aperçu 3D' }).click()
  const floor = room.locator('.model polygon').first()
  const before = await floor.getAttribute('points')
  await room.locator('.model').press('ArrowRight')
  await expect(floor).not.toHaveAttribute('points', before!)
  await room.getByRole('button', { name: 'Itinéraire' }).click()
  const planner = page.locator('.directions')
  const from = planner.locator('select').nth(0)
  const to = planner.locator('select').nth(1)
  await expect(to.locator('option:checked')).toHaveText('Chambre 1014 (Woble)')
  await from.selectOption({ label: 'Chambre 1001 (Benjamin)' })
  await expect(to.locator('option:checked')).toHaveText('Chambre 1014 (Woble)')
  await planner.getByRole('button', { name: 'Inverser le trajet' }).click()
  await expect(from.locator('option:checked')).toHaveText('Chambre 1014 (Woble)')
  await expect(to.locator('option:checked')).toHaveText('Chambre 1001 (Benjamin)')
})

test('a saved room survives reload, shares the selected scene and respects Escape', async ({
  page,
}) => {
  await find(page, '1014')
  const room = page.locator('.location-panel')
  await room.getByRole('button', { name: 'Enregistrer', exact: true }).click()
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  )
  await room.getByRole('button', { name: 'Partager' }).click()
  const url = new URL(await room.getByLabel('Lien vers le lieu').inputValue())
  expect(url.searchParams.get('eventId')).toBeTruthy()
  expect(url.searchParams.get('location')).toMatch(/1014$/)
  await page.reload()
  await page.waitForLoadState('networkidle')
  await search(page).click()
  await expect(page.getByRole('option').first()).toContainText('1014')
  await page.getByRole('button', { name: 'Enregistrés', exact: true }).click()
  await expect(page.getByRole('option')).toHaveCount(1)
  await expect(page.getByRole('option')).toContainText('1014')
  await page.keyboard.press('Escape')
  await expect(room).toBeVisible()
  await expect(page.getByRole('listbox')).toHaveCount(0)
})

test('a character opens the mapped record and its trail stays on that deck', async ({ page }) => {
  await find(page, 'kurapika')
  const card = page.locator('.character-card')
  await expect(card).toContainText('Kurapika')
  await card.getByRole('button', { name: 'Voir les déplacements' }).click()
  await expect(page.locator('.trail-log')).toContainText('Kurapika')
  expect(new URL(page.url()).searchParams.get('tier')).toBe('tier-1')
  await expect(page.locator('.trail-lines line').first()).toBeAttached()
  await page.locator('.trail-log .toggle').click()
  const stop = page.locator('.trail-log .stops button').filter({ hasText: '1014' }).first()
  await stop.click()
  await expect(page.locator('.location-panel')).toContainText('Chambre 1014')
  await page.keyboard.press('Escape')
  await expect(page.locator('.trail-log')).toContainText('Kurapika')
  await page.getByRole('button', { name: 'Fermer le tracé' }).click()
  await expect(page.locator('.trail-log')).toHaveCount(0)
})

test('event results and recent searches are rebuilt when lowering the chapter limit', async ({
  page,
  baseURL,
}) => {
  await find(page, 'chapitre 420')
  await expect(page).toHaveURL(/eventId=/)
  await page.context().addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  await page.goto('/fr/ship')
  await page.waitForLoadState('networkidle')
  await search(page).click()
  await expect(page.getByRole('option')).toHaveCount(0)
  await search(page).fill('chapitre 420')
  await expect(page.locator('.results')).toContainText('Aucun résultat')
  await search(page).fill('chapitre 359')
  await expect(page.getByRole('option').first()).toContainText('Chapitre 359')
})

test('selecting an object uses tracking and the current object record', async ({ page }) => {
  await search(page).click()
  await page.locator('.finder').getByRole('button', { name: 'Objets', exact: true }).click()
  await expect(page.getByRole('option').first()).toBeVisible()
  await search(page).press('ArrowDown')
  await expect(search(page)).toHaveAttribute('aria-activedescendant', 'ship-result-1')
  await search(page).press('Enter')
  await expect(page).toHaveURL(/target=object%3A/)
  await expect(page.locator('.ship-actions .tracking-active')).toBeVisible()
  await expect(page.getByRole('complementary', { name: 'Objet suivi' })).toBeVisible()
})

test('the room list and the map use the same character record', async ({ page, isMobile }) => {
  await find(page, '1014')
  const room = page.locator('.location-panel')
  if (isMobile) {
    await room.getByRole('button', { name: 'Développer le panneau' }).click()
    await expect(room).toHaveClass(/raised/)
  }
  await room.getByRole('button', { name: 'Kurapika', exact: true }).click()
  await expect(page.locator('.character-card')).toContainText('Kurapika')
  await expect(room).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(room).toContainText('1014')
})

test('the grouped object badge opens a keyboard accessible list', async ({ page }) => {
  const group = page.locator('.object-marker.grouped').first()
  await expect(group).toBeVisible()
  await group.press('Enter')
  const list = page.locator('dialog.group-dialog[open]')
  await expect(list).toBeVisible()
  await list.locator(':scope > button').first().click()
  await expect(page.locator('.character-card')).toBeVisible()
  await expect(list).toHaveCount(0)
})

test('the mobile sheet expands, collapses and dismisses by dragging', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Touch layout only')
  await find(page, '1014')
  const sheet = page.locator('.location-panel')
  const handle = sheet.locator('.sheet-handle')
  async function drag(distance: number) {
    const box = await handle.boundingBox()
    const x = box!.x + box!.width / 2
    const y = box!.y + box!.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + distance, { steps: 5 })
    await page.mouse.up()
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(handle).toBeVisible()
  await drag(-80)
  await expect(handle).toHaveAttribute('aria-expanded', 'true')
  await drag(80)
  await expect(handle).toHaveAttribute('aria-expanded', 'false')
  await drag(80)
  await expect(sheet).toHaveCount(0)
  await expect(page.locator('.levels')).toBeVisible()
})
