import { keepTourControls, revealTourControls } from './helpers/tour-toolbar'
import { expect, test } from 'playwright/test'

test.beforeEach(keepTourControls)

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/ship?tier=tier-1')
  await expect(page.locator('.ship-canvas .drawing')).toHaveCSS('transform', /matrix/, {
    timeout: 45000,
  })
})

test('translated place names, grouped pins and typo-tolerant search', async ({ page }) => {
  const field = page.getByRole('combobox', { name: 'Rechercher dans le Black Whale' })
  await field.fill('Chambre')
  await expect(page.locator('.result-pin').nth(1)).toBeAttached()
  await field.fill('Room 1014')
  await expect(page.locator('.finder [role=option]').first()).toContainText('Chambre 1014')
  await field.fill('kurapikaa')
  await field.press('Enter')
  await expect(page.locator('.character-card')).toContainText('Kurapika')
  await expect(page.locator('.result-pin')).toHaveCount(0)
})

test('each deck remembers its zoom and offers legible landmarks on mobile', async ({
  page,
  isMobile,
}) => {
  const zoom = page.locator('.zoom-controls span')
  if (isMobile) {
    await page.getByRole('button', { name: 'Agrandir · Quartiers des princes' }).click()
    await expect(zoom).not.toHaveText('100%')
    await page.locator('.zoom-controls .reset').click()
  }
  await page.locator('.zoom-controls button').first().click()
  await expect(zoom).toHaveText('125%')
  const levels = page.locator('.levels')
  await levels.getByRole('button', { name: 'Niveau 2', exact: true }).click()
  await expect(zoom).toHaveText('100%')
  await levels.getByRole('button', { name: 'Niveau 1', exact: true }).click()
  await expect(zoom).toHaveText('125%')
})

test('the floating chart tools stay accessible and the scale follows zoom', async ({ page }) => {
  const scale = page.locator('.chart-scale span')
  await expect(scale).toHaveText(/^\d+ m$/)
  const pixelsPerMetre = () =>
    scale.evaluate((bar) => bar.getBoundingClientRect().width / parseFloat(bar.textContent!))
  const initial = await pixelsPerMetre()
  await page.getByRole('button', { name: 'Zoomer', exact: true }).click()
  await expect.poll(pixelsPerMetre).toBeCloseTo(initial * 1.25, 1)
  await page.getByRole('button', { name: 'Réinitialiser la vue', exact: true }).click()
  await expect.poll(pixelsPerMetre).toBeCloseTo(initial, 1)
  await page.getByRole('combobox', { name: 'Rechercher dans le Black Whale' }).click()
  await expect(page.locator('.finder .results')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Open 1014', exact: true }).click()
  await expect(page.locator('.location-panel .plate')).toBeVisible()
  await expect(scale).toHaveCount(0)
})

test('a journey picked on the plan supports guided steps and a second path', async ({ page }) => {
  await page.locator('.ship-actions .route-action').click()
  await page.getByRole('button', { name: 'Départ sur la carte' }).click()
  await page.getByRole('button', { name: /^Choisir Chambre 1001 / }).click()
  await page.getByRole('button', { name: 'Arrivée sur la carte' }).click()
  await page.getByRole('button', { name: /^Choisir Chambre 1014 / }).click()
  await expect(page.locator('.map-ink .journey').first()).toBeAttached()
  await expect(page.locator('.guidance strong')).toContainText('1001')
  await page.getByRole('button', { name: 'Étape suivante' }).click()
  await expect(page.locator('.guidance small')).toContainText('2 /')
  await page.getByRole('button', { name: /Autre trajet/ }).click()
  await expect(page.locator('.guidance small')).toContainText('1 /')
  await expect(page.locator('.alternate')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(page.locator('.map-ink .journey')).toHaveCount(0)
})

test('reviewing a trail separates the sightings and possible overlaps', async ({ page }) => {
  const field = page.getByRole('combobox', { name: 'Rechercher dans le Black Whale' })
  await field.fill('Kurapika')
  await field.press('Enter')
  await page.getByRole('button', { name: 'Voir les déplacements' }).click()
  await page.getByRole('button', { name: 'Rejouer les déplacements' }).click()
  await expect(page.locator('.trail-lines .playing')).toBeVisible()
  await page.getByRole('button', { name: 'Mettre le tracé en pause' }).click()
  await page.getByRole('button', { name: 'Relevé suivant' }).click()
  await expect(page.locator('.trail-lines .playing')).toContainText('2')
  await page.locator('.trail-log .toggle').click()
  await page.getByRole('button', { name: /Croisements possibles/ }).click()
  await expect(page.locator('.trail-log')).toContainText('ne prouvent pas une rencontre')
})

test('a reference scene, faction layer and Nen toggle remain independently usable', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Filtres', exact: true }).click()
  await page.getByRole('button', { name: 'Présence des factions' }).click()
  await expect(page.locator('.scene-tools .rows button').first()).toBeVisible()
  await page.getByRole('button', { name: 'Zones de Nen' }).click()
  await expect(page.locator('.scene-tools')).toContainText('effet spatial documenté')
  await page.getByRole('button', { name: 'Zones de Nen' }).click()
  await page.locator('.scene-tools label select').selectOption({ index: 1 })
  await expect(page).toHaveURL(/compare=/, { timeout: 15000 })
  await expect(page.locator('.changes-list')).toBeAttached()
  await page.keyboard.press('Escape')
  await expect(page.locator('.delta-overlay')).toBeAttached()
  await page.locator('.layer-keys button').click()
  await expect(page.locator('.delta-overlay')).toHaveCount(0)
})

test('a map point and viewing direction survive a return link', async ({ page }) => {
  await page.getByRole('button', { name: 'Open 1014', exact: true }).click()
  await page.locator('.walk-point summary').click()
  await page.locator('.walk-point polygon').first().press('Enter')
  const href = await page.locator('.walk-point a').getAttribute('href')
  const target = new URL(href!, page.url())
  expect(target.pathname).toBe('/fr/tour')
  expect(target.searchParams.get('at')).toMatch(/^-?[\d.]+,-?[\d.]+$/)
  target.searchParams.set('heading', '1.75')
  await page.goto(target.href)
  await expect(page.locator('#tour-stage-container canvas').first()).toBeVisible({ timeout: 30000 })
  await revealTourControls(page)
  await page.locator('.tour-toolbar button[aria-label$="Options"]').click()
  const back = page.locator('.tour-options a.map')
  await expect(back).toHaveAttribute('href', /at=/, { timeout: 30000 })
  await back.click()
  await expect(page.locator('.walk-point g')).toBeAttached()
  const resume = new URL((await page.locator('.walk-point a').getAttribute('href'))!, page.url())
  for (const key of ['space', 'at', 'eventId'])
    expect(resume.searchParams.get(key)).toBe(target.searchParams.get(key))
  expect(Number(resume.searchParams.get('heading'))).toBeCloseTo(1.75)
})

test('Nen shortcuts zoom to an attested room in an allowed scene', async ({ page }) => {
  await page.getByRole('button', { name: 'Filtres', exact: true }).click()
  await page.getByRole('button', { name: 'Zones de Nen' }).click()
  const effects = page.getByLabel('Effet documenté dans une autre scène')
  const room = effects.locator('option').filter({ hasText: '375 ·' }).first()
  await effects.selectOption((await room.getAttribute('value'))!)
  await expect(page.locator('.map-ink .area').first()).toBeAttached({ timeout: 15000 })
  await expect(page.locator('.layer-keys')).toContainText('Nen · 1 lieu')
  await expect(page.locator('.zoom-controls span')).not.toHaveText('100%')
})
