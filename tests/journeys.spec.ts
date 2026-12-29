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
    '/photos/timeline/woble-bathroom.webp',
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
