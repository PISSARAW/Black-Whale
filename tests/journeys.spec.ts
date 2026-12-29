import { expect, test } from 'playwright/test'

test('filters journeys, shares the selected step and opens its evidence', async ({ page }) => {
  await page.goto('/fr/journeys', { waitUntil: 'networkidle' })
  const rows = page.locator('.directory li a')
  await expect(rows).toHaveCount(13)
  const search = page.getByRole('searchbox', { name: 'Rechercher un parcours' })
  await search.pressSequentially('Morena 410')
  await expect(search).toHaveValue('Morena 410')
  await page.getByRole('button', { name: 'Jeux', exact: true }).click()
  await expect(rows).toHaveCount(1)
  await rows.first().click()
  await expect(page).toHaveURL(/\/fr\/journeys\/morena\?q=Morena\+410&format=game$/)
  await page.getByRole('link', { name: 'Étape suivante' }).click()
  await expect(page).toHaveURL(/format=game&step=2$/)
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.locator('.stages [aria-current="step"]')).toContainText(
    'Deux réponses possibles',
  )
  await expect(search).toHaveValue('Morena 410')
  await expect(page.locator('.on-map')).toHaveAttribute(
    'href',
    '/fr/ship?tier=tier-2&location=t2-vip&eventId=ch-410-borksen-accepts-morena-s-offer',
  )
  await page.locator('.frame').click()
  const modal = page.locator('dialog.journey-photo')
  await expect(modal).toBeVisible()
  await expect(modal).toContainText('Deux réponses possibles')
  await page.keyboard.press('Escape')
  await expect(modal).toBeHidden()
  await page.locator('.evidence summary').click()
  await expect(page.locator('.evidence p')).toBeVisible()
  await expect(page.locator('.evidence a')).toHaveAttribute('href', '/fr/questions/morena#q9')
  await page.locator('.shelf .back').click()
  await expect(page.locator('.shelf h1')).toHaveText('Parcours du Black Whale')
  await expect(rows).toHaveCount(1)
  await search.fill('xyzxyz')
  await expect(page.locator('.no-results')).toBeVisible()
  await page.getByRole('button', { name: 'Tout afficher' }).click()
  await expect(rows).toHaveCount(13)
  await expect(page).toHaveURL(/\/fr\/journeys$/)
})

test('keeps the filtered list when returning from a step on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/journeys', { waitUntil: 'networkidle' })
  await expect(page.locator('.reader')).toBeHidden()
  await expect(page.getByRole('link', { name: 'Guide des chapitres' }).first()).toBeVisible()
  await page.getByRole('searchbox', { name: 'Rechercher un parcours' }).fill('1014')
  await page.locator('.directory li a').first().click()
  await expect(page.locator('#journey-title')).toContainText('Les gardes de la chambre 1014')
  await expect(page.locator('.directory')).toBeHidden()
  await page.getByRole('link', { name: 'Étape suivante' }).click()
  await expect(page.locator('.frame img')).toHaveAttribute(
    'src',
    '/photos/journeys/suite-1014-2.webp',
  )
  await expect(page.locator('figcaption a').first()).toHaveAttribute(
    'href',
    '/fr/timeline#event-ch-359-woody-is-found-dead',
  )
  await expect(page.locator('.journey-desk')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.locator('.back').first().click()
  await expect(page.getByRole('searchbox', { name: 'Rechercher un parcours' })).toHaveValue('1014')
})

test('follows the twins from the concert hall to the lifeboats', async ({ page }) => {
  await page.goto('/fr/journeys/melody', { waitUntil: 'networkidle' })
  await expect(page.locator('.on-map')).toHaveAttribute(
    'href',
    /location=banquet-hall&eventId=ch-383-/,
  )
  await page.getByRole('link', { name: /La capsule/ }).click()
  await expect(page.locator('.on-map')).toHaveAttribute(
    'href',
    /location=lifeboats&eventId=ch-383-/,
  )
  await expect(page.locator('.on-map')).toContainText('canots de sauvetage')
  await page.getByRole('link', { name: 'Étape précédente' }).click()
  await expect(page.locator('.on-map')).toContainText('Salle du banquet')
  await page.getByRole('link', { name: 'Parcours suivant' }).click()
  await expect(page).toHaveURL(/\/fr\/journeys\/theta$/)
  await expect(page.locator('.directory [aria-current="page"]')).toBeInViewport()
})

test('restricts the English list and direct entry on the server', async ({
  page,
  context,
  baseURL,
}) => {
  const limit = (value: string) =>
    context.addCookies([{ name: 'userSpoilerLimit', value, url: baseURL! }])
  await limit('359')
  const response = await page.goto('/journeys', { waitUntil: 'networkidle' })
  expect(response?.headers()['cache-control']).toContain('private')
  await expect(page.locator('.directory li a')).toHaveCount(1)
  await expect(page.locator('.journey-desk')).not.toContainText('Morena')
  await expect(page.locator('.formats')).not.toContainText('Games')
  expect((await page.request.get('/journeys/morena')).status()).toBe(404)
  await limit('358')
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.locator('.journey-desk h2')).toHaveText(
    'The first journey starts at chapter 359.',
  )
  await expect(page.locator('.frame')).toHaveCount(0)
})

test('follows a character to another chapter and restores the map on reload', async ({ page }) => {
  await page.goto('/fr/journeys', { waitUntil: 'networkidle' })
  const viewer = page.locator('.viewport')
  await page.getByLabel('Suivre un personnage').selectOption('kurapika')
  await expect(page).toHaveURL(/suite-1014\?step=2&follow=kurapika$/)
  await page.getByRole('button', { name: 'Carte', exact: true }).click()
  await expect(viewer.locator('.map-label')).toContainText('1014')
  await expect(viewer.locator('image')).toHaveAttribute('href', /kurapika.webp/)
  await page.getByRole('button', { name: 'Zoom avant' }).click()
  await page.getByRole('button', { name: 'Recentrer la carte' }).click()
  const next = page.getByRole('link', { name: 'Étape suivante' })
  await next.click()
  await expect(page).toHaveURL(/suite-1014\?step=3&view=map&follow=kurapika$/)
  await next.click()
  await expect(page).toHaveURL(/nen-lessons\?view=map&follow=kurapika$/)
  await page.reload({ waitUntil: 'networkidle' })
  await expect(viewer.locator('.map-label')).toContainText('Salon')
  await expect(page.locator('.trail')).toContainText('Kurapika')
  await page.getByRole('button', { name: 'Arrêter le suivi' }).click()
  await expect(page.locator('.trail')).toHaveCount(0)
  await expect(viewer).toHaveAttribute('data-mode', 'map')
})

test('turns the 3D camera, changes rooms and opens a scene in the large viewer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/journeys/melody?view=3d', { waitUntil: 'networkidle' })
  const camera = page.locator('.turn')
  await expect(camera).toHaveAttribute('aria-valuenow', '0')
  await camera.press('ArrowLeft')
  await expect(camera).not.toHaveAttribute('aria-valuenow', '0')
  await page.getByRole('link', { name: 'Étape suivante' }).click()
  await expect(page.locator('.locations a').last()).toHaveAttribute(
    'href',
    /space=tier-1-lifeboats-port-pod-cabin/,
  )
  await expect(camera).toHaveAttribute('aria-valuenow', '0')
  await page.locator('.expand').click()
  const big = page.locator('dialog.journey-photo')
  await expect(big).toBeVisible()
  await big.getByRole('button', { name: 'Carte', exact: true }).click()
  await expect(big.locator('.map-label')).toContainText('Cabine de la capsule')
  await big.getByRole('link', { name: 'Étape suivante' }).click()
  await expect(big.locator('.map-label')).toContainText('Magical Worm')
  await big.getByRole('button', { name: 'Fermer', exact: true }).click()
  await expect(big).toBeHidden()
  await expect(page.locator('.stages [aria-current]')).toContainText('Le retour de Fugetsu')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('plays from the preview through the last step and stops', async ({ page }) => {
  await page.goto('/fr/journeys', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Lecture automatique' }).click()
  await expect(page.locator('.directory')).toBeHidden()
  await expect(page).toHaveURL(/suite-1014\?step=2$/, { timeout: 16000 })
  await expect(page.getByRole('button', { name: 'Mettre en pause' })).toBeVisible()
  await expect(page).toHaveURL(/suite-1014\?step=3$/, { timeout: 16000 })
  await expect(page.getByRole('button', { name: 'Revoir le parcours' })).toBeVisible()
})

test('keeps the expanded story open when leaving the directory preview', async ({ page }) => {
  await page.goto('/fr/journeys', { waitUntil: 'networkidle' })
  await page.locator('.frame').click()
  const modal = page.locator('dialog.journey-photo')
  await modal.getByRole('link', { name: 'Étape suivante' }).click()
  await expect(modal).toBeVisible()
  await expect(modal.locator('.guide-note strong')).toHaveText('Kurapika · La salle de bains')
  await page.keyboard.press('Escape')
  await expect(modal).toBeHidden()
  await expect(page.locator('.stages [aria-current]')).toContainText('La salle de bains')
})

test('keeps the unknown destination off the map until the reveal', async ({
  page,
  context,
  baseURL,
}) => {
  const limit = (value: string) =>
    context.addCookies([{ name: 'userSpoilerLimit', value, url: baseURL! }])
  await limit('394')
  await page.goto('/fr/journeys/room-3101?step=2&view=map&follow=tassi', {
    waitUntil: 'networkidle',
  })
  const viewer = page.locator('.viewport')
  await expect(viewer.locator('.map-label')).toContainText('Dernier repère connu')
  await expect(viewer.locator('image')).toHaveCount(0)
  await expect(page.locator('.locations a').last()).toHaveAttribute('href', /space=tier-3-/)
  await limit('398')
  await page.reload({ waitUntil: 'networkidle' })
  await expect(viewer.locator('.map-label')).not.toContainText('Dernier repère connu')
  await expect(page.locator('.locations a').last()).toHaveAttribute('href', /space=tier-2-/)
})

test('starts with a character and keeps all appearances while filtering the directory', async ({
  page,
}) => {
  await page.goto('/fr/journeys', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Personnages', exact: true }).click()
  await page
    .locator('.directory')
    .getByRole('link', { name: /Kurapika.*17 scènes/ })
    .click()
  await expect(page).toHaveURL(/suite-1014\?step=2&follow=kurapika$/)
  const bar = page.locator('.journey-player')
  await expect(bar).toContainText('1 / 17')
  await page.getByRole('link', { name: 'Parcours suivant' }).click()
  await expect(page).toHaveURL(/nen-lessons\?follow=kurapika$/)
  await page.getByRole('button', { name: 'Vues manga' }).click()
  await expect(bar).toContainText('3 / 17')
  await bar.locator('.timeline-toggle').click()
  await expect(bar.locator('option')).toHaveCount(17)
  await bar.locator('select').selectOption({ index: 6 })
  await expect(page).toHaveURL(/silent-majority\?format=view&follow=kurapika$/)
  await expect(bar).toContainText('7 / 17')
  await expect(page.locator('.observation')).toContainText('Kurapika voit')
  await page.getByLabel('Suivre un personnage').selectOption('loberry')
  await expect(page.locator('.observation')).toContainText('Seuls Loberry')
})

test('expands the viewport and keeps navigation available above the mobile story', async ({
  page,
}) => {
  await page.goto('/fr/journeys/nen-lessons?step=3&view=map&follow=kurapika', {
    waitUntil: 'networkidle',
  })
  const viewer = page.locator('.viewport')
  const width = await viewer.evaluate((e) => e.clientWidth)
  await page.getByRole('button', { name: 'Masquer le catalogue' }).click()
  await expect(page.locator('.directory')).toBeHidden()
  expect(await viewer.evaluate((e) => e.clientWidth)).toBeGreaterThan(width)
  await page.getByRole('button', { name: 'Afficher le catalogue' }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(viewer).toBeInViewport()
  await expect(page.locator('.stages [aria-current]')).toBeInViewport()
  await expect(page.locator('.stages a:visible')).toHaveCount(1)
  await page.locator('.sheet-handle').click()
  await expect(page.locator('.stages a:visible')).toHaveCount(4)
  await page.locator('.journey-player').getByRole('link', { name: 'Étape suivante' }).click()
  await expect(page.locator('.stages [aria-current]')).toBeInViewport()
  await expect(page.locator('.stages a:visible')).toHaveCount(1)
  await expect(page.locator('.journey-player')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('identifies a delegate on the map, follows him and restores the reading position', async ({
  page,
}) => {
  await page.goto('/fr/journeys/nen-lessons?step=3&view=map', { waitUntil: 'networkidle' })
  const dot = page.getByRole('button', { name: 'Identifier Furykov', exact: true })
  await dot.click()
  await expect(page.locator('.witness')).toContainText('A levé la main')
  await page.getByRole('button', { name: 'Suivre Furykov' }).click()
  await expect(page).toHaveURL(/view=map&follow=furykov$/)
  await page.getByRole('button', { name: 'Scène', exact: true }).click()
  await expect(page.locator('.frame img')).toHaveAttribute(
    'src',
    '/photos/journeys/nen-lessons-3.webp',
  )
  await page.goto('/fr/journeys', { waitUntil: 'networkidle' })
  await expect(page.locator('.journey-player')).toContainText('Furykov')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('link', { name: /Reprendre.*Deux mains levées/ }).click()
  await expect(page).toHaveURL(/nen-lessons\?step=3&follow=furykov$/)
})

test('keeps the active chapter, transition and saved scene within the spoiler limit', async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto('/fr/journeys/silent-majority?step=7&follow=kurapika', {
    waitUntil: 'networkidle',
  })
  await page.getByRole('link', { name: 'Étape suivante' }).click()
  await expect(page.locator('.source a').first()).toHaveAttribute('href', '/fr/chapters/388')
  await expect(page.locator('.bridge').first()).toContainText('démonstration')
  await expect(page.locator('.journey-player')).toContainText('Ch. 388')
  await context.addCookies([{ name: 'userSpoilerLimit', value: '370', url: baseURL! }])
  await page.goto('/fr/journeys', { waitUntil: 'networkidle' })
  await expect(page.locator('.resume')).toHaveCount(0)
  await expect(page.locator('.journey-desk')).not.toContainText('La graine de Bill')
})
