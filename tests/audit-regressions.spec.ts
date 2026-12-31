import { expect, test, type Page } from 'playwright/test'
import { openPage } from './helpers/open-page'

async function cap(page: Page, chapter: number, url = page.url()) {
  await page
    .context()
    .addCookies([{ name: 'userSpoilerLimit', value: String(chapter), url: new URL('/', url).href }])
}

test('NenDex drops a previously open model from search, commands and deep links', async ({
  page,
}) => {
  const violations: string[] = []
  page.on('console', (message) => {
    if (/content security policy|inline event handler/i.test(message.text()))
      violations.push(message.text())
  })
  await openPage(page, '/fr/nen-archive?entry=cats-name')
  const title = page.locator('#specimen-name')
  await expect(title).toHaveText('Cat’s Name')
  await cap(page, 359)
  await page.reload()
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
  await expect(title).toBeVisible()
  await expect(title).not.toHaveText('Cat’s Name')
  await page.locator('.catalogue input[type=search]').fill('N-014')
  await expect(page.locator('.nd-noresult')).toBeVisible()
  await page.getByRole('button', { name: 'Voir toute la collection' }).click()
  await page.getByRole('button', { name: 'Commandes vocales et texte' }).click()
  await page.getByRole('textbox', { name: 'Saisir une commande' }).fill('N-014')
  await page.locator('#nd-send').click()
  await expect(title).not.toHaveText('Cat’s Name')
  await cap(page, 373)
  await page.reload()
  await expect(title).toHaveText('Cat’s Name')
  await expect(page.locator('#nd-strip img[src]').first()).toBeVisible()
  expect(violations).toEqual([])
})

test('the 3D source index and register discard a future room, its chapter and bookmark', async ({
  page,
}) => {
  await page.goto('/fr/tour/sources?space=tier-1-vip-casino')
  await expect(page.locator('#sources article h2')).toContainText(/casino/i)
  await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
  await page.getByRole('button', { name: 'Signet', exact: true }).click()
  await cap(page, 359)
  await page.reload()
  await expect(page.locator('#sources article h2')).toBeVisible()
  await expect(page.locator('#sources')).not.toContainText(/casino/i)
  await expect(page.locator('#sources canvas[data-distance]')).toBeVisible({ timeout: 30000 })
  const library = page.locator('#sources .shelf')
  if (!(await library.isVisible()))
    await page.getByRole('button', { name: 'Bibliothèque', exact: true }).click()
  await library.getByRole('button', { name: 'Chapitres', exact: true }).click()
  await library.getByRole('searchbox').fill('420')
  await expect(library.locator('.row')).toHaveCount(0)
  await library.getByRole('button', { name: 'Signets', exact: true }).click()
  await expect(library).not.toContainText(/casino/i)
  await library.getByRole('link', { name: 'Registre complet' }).click()
  const register = page.getByRole('dialog', { name: 'Registre complet' })
  await expect(register).toBeVisible()
  await expect(register).not.toContainText(/casino|chapitre 420/i)
})

test('game menus, operation links and direct visits unlock together', async ({ page, baseURL }) => {
  await cap(page, 359, baseURL)
  await openPage(page, '/fr/tour/modes')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('.hub-menu')).toBeVisible()
  await expect(
    page.locator('main a[href*="/tour/meteor-city"], main a[href$="/strategy"]'),
  ).toHaveCount(0)
  for (const [path, chapter] of [
    ['/fr/strategy', 363],
    ['/strategy?scenario=mafia-war-390', 390],
    ['/fr/strategy?scenario=succession-lockdown-400', 400],
    ['/fr/tour/meteor-city?lieu=foret', 397],
  ] as const) {
    await cap(page, chapter - 1)
    expect((await page.request.get(path)).status()).toBe(404)
    await cap(page, chapter)
    expect((await page.request.get(path)).status()).toBe(200)
  }
  await cap(page, 363)
  await openPage(page, '/fr/strategy')
  await expect(page).toHaveTitle(/Stratégie/)
  await expect(page.locator('main a[href*="scenario="]')).toHaveCount(1)
  await expect(page.locator('.faction-options strong')).toHaveText([
    'Woble Hui Guo Rou',
    'Benjamin Hui Guo Rou',
    'Camilla Hui Guo Rou',
  ])
})

test('the nine game pages fit the default HTTP header budget', async ({ request }) => {
  for (const route of [
    'arena',
    'fighting',
    'fighting/characters',
    'fighting/teams',
    'hunt',
    'tour/morena',
    'reconstruction',
    'infiltration',
    'strategy',
  ]) {
    const response = await request.get('/fr/' + route)
    expect(response.status(), route).toBe(200)
    const size = response
      .headersArray()
      .reduce((n, { name, value }) => n + Buffer.byteLength(name + ': ' + value + '\r\n'), 0)
    expect(size, route).toBeLessThan(16384)
    if (route === 'fighting/teams') expect(await response.text()).toMatch(/<title>Clash en équipes/)
  }
})

test('the room finder reports a busy service and retries the same question', async ({ page }) => {
  const calls: string[] = []
  await page.route('**/tour/search', (route) => {
    calls.push(route.request().postDataJSON().query)
    return route.fulfill({
      json: calls.length === 1 ? { keywords: [], reason: 'busy' } : { keywords: ['réfectoire'] },
    })
  })
  await page.goto('/fr/tour?deck=tier-1')
  await page.getByRole('button', { name: 'Chercher une pièce', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('où trouver de quoi déjeuner')
  await expect(dialog).toContainText('Service momentanément occupé')
  await dialog.getByRole('button', { name: 'Réessayer' }).click()
  await expect(dialog).toContainText('Compris comme')
  await expect(
    dialog
      .getByRole('button')
      .filter({ hasText: /Réfectoire/i })
      .first(),
  ).toBeVisible()
  expect(calls).toEqual(['où trouver de quoi déjeuner', 'où trouver de quoi déjeuner'])
})

test('the knowledge card and its graph describe the same fact in each language', async ({
  page,
}) => {
  for (const [prefix, statement] of [
    ['/fr', 'est le 1er prince de la famille Hui Guo Rou'],
    ['', 'is the 1st Prince of the Hui Guo Rou family'],
  ]) {
    await openPage(page, prefix + '/knowledge/kurapika')
    await expect(page.locator('.entries')).toContainText(statement)
    await expect(page.locator('.predicate').first()).toHaveText(statement)
  }
})
