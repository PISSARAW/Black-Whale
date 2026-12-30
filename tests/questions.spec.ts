import { expect, test, type Page } from 'playwright/test'
const home = '/fr/questions'
async function open(page: Page, path = '') {
  await page.goto(home + path, { waitUntil: 'networkidle' })
  await expect(page.locator('.aq h1')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}
test('search, combine filters and follow a link to the room on Ship', async ({ page }) => {
  await open(page)
  await expect(page.locator('.tile')).toHaveCount(6)
  await page.getByRole('button', { name: 'Filtres', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Personnage').selectOption('Kurapika')
  await dialog.getByLabel('Chapitre du manga').selectOption('361')
  await dialog.getByRole('button', { name: /Afficher/ }).click()
  await expect(page.locator('.results a[href$="kurapika#q1"]')).toBeVisible()
  await page.getByRole('button', { name: 'Tout effacer' }).click()
  const input = page.getByRole('searchbox', { name: 'Rechercher une question' })
  await input.fill('plan cabine 1014 Kurapika')
  await input.press('ArrowDown')
  await input.press('Enter')
  await expect(page).toHaveURL(/questions\/map#q2$/)
  await expect(page.locator('#q2 .links a').first()).toHaveAttribute(
    'href',
    '/fr/ship?tier=tier-1&location=room-1014',
  )
})
test('deep link, preview, citation formats, bookmarks and reading limit', async ({
  page,
  context,
}) => {
  await open(page, '/kurapika#q8')
  const answer = page.locator('#q8')
  await expect(answer.locator('.answer')).toBeVisible()
  await answer.getByRole('button', { name: 'Favori' }).click()
  await answer.getByRole('button', { name: 'Oui' }).click()
  await answer.getByRole('button', { name: 'Chapitre 369' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('a').first()).toHaveAttribute('href', '/fr/chapters/369')
  await dialog.getByRole('button', { name: 'Fermer' }).click()
  await answer.getByRole('button', { name: 'Citer' }).click()
  for (const format of ['Texte', 'Markdown', 'HTML', 'Wiki']) {
    await dialog.getByRole('button', { name: format, exact: true }).click()
    await expect(dialog.locator('pre')).toContainText('#q8')
    await expect(dialog.locator('pre')).toContainText('369')
  }
  await dialog.getByRole('button', { name: 'Fermer' }).click()
  await page.reload({ waitUntil: 'networkidle' })
  await expect(answer.getByRole('button', { name: 'Oui' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Favoris', exact: true }).click()
  await expect(dialog.locator('a[href$="kurapika#q8"]')).toBeVisible()
  await context.addCookies([
    { name: 'userSpoilerLimit', value: '361', url: new URL(page.url()).origin },
  ])
  await open(page)
  for (const name of ['Favoris', 'Historique']) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('a')).toHaveCount(0)
    await dialog.getByRole('button', { name: 'Fermer' }).click()
  }
  await expect(page.locator('.aq')).not.toContainText('369')
})
test('directory, table of contents and accordions', async ({ page, isMobile }) => {
  await open(page)
  await page.getByRole('button', { name: 'Nen et pouvoirs' }).click()
  await page.locator('dialog a[href$="/kurapika"]').click()
  if (isMobile) await page.getByRole('button', { name: 'Sommaire' }).click()
  await page.locator(isMobile ? 'dialog a[href="#q6"]' : 'nav a[href="#q6"]').click()
  await expect(page.locator('#q6 .answer')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Tout déplier' }).click()
  await expect(page.locator('.answer')).toHaveCount(10)
  await page.getByRole('button', { name: 'Tout replier' }).click()
  await expect(page.locator('.answer')).toHaveCount(0)
  await page.locator('#q2 h2 button').click()
  await expect(page.locator('#q2 .answer')).toBeVisible()
  await expect(page).toHaveURL(/kurapika#q2$/)
})
