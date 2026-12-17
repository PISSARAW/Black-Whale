import { expect, test } from 'playwright/test'

test('uses the selected French chapter and keeps future facts out of the response', async ({
  page,
}) => {
  await page.goto('/fr')
  await page.getByRole('link', { name: 'Reprendre la lecture', exact: true }).click()
  const chapter = page.getByRole('combobox', { name: 'Dernier chapitre lu' })
  await expect(chapter).toHaveValue('406')
  await chapter.selectOption('407')
  await page.getByRole('button', { name: 'Voir le récapitulatif' }).click()
  await expect(page.getByRole('heading', { name: 'Morena et Borksen' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '407 La proposition' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Voir le film', exact: true })).toHaveCount(0)

  await chapter.selectOption('410')
  await page.getByRole('button', { name: 'Voir le récapitulatif' }).click()
  await expect(
    page.getByRole('link', { name: 'Jouer au Jeu de Morena', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: '410 Borksen, sous manipulation, répond « Oui »' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Voir l’intrigue dans la chronologie' }).click()
  await expect(page.getByRole('heading', { name: 'Morena et Borksen' })).toBeVisible()
  await expect(page.locator('[id^="chapter-"]')).toHaveCount(4)
})

test('applies the cookie limit to direct SSR requests and navigation data', async ({
  page,
  context,
  baseURL,
}) => {
  const pilot = '/fr/recap?chapter=410'
  const timeline = '/fr/timeline?story=morena-borksen&chapter=410'
  const resolution = '/fr/events/ch-410-borksen-accepts-morena-s-offer'
  await context.addCookies([{ name: 'userSpoilerLimit', value: '406', url: baseURL! }])

  for (const path of [pilot, '/fr/recap/__data.json?chapter=410', timeline]) {
    const response = await page.request.get(path)
    expect(response.ok()).toBe(true)
    const headers = response.headers()
    expect(`${headers.vary ?? ''} ${headers['cache-control'] ?? ''}`).toMatch(/cookie|no-store/i)
    expect(await response.text()).not.toMatch(
      /Morena et Borksen|ch-407-morena-begins|proposition de recrutement|morenas-game|tour\/morena/i,
    )
  }
  expect((await page.request.get(resolution)).status()).toBe(404)

  await context.addCookies([{ name: 'userSpoilerLimit', value: '407', url: baseURL! }])
  await page.goto(pilot)
  await expect(page.getByRole('combobox', { name: 'Dernier chapitre lu' })).toHaveValue('407')
  await expect(page.getByRole('heading', { name: '407 La proposition' })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: /Borksen, sous manipulation, répond/ }),
  ).toHaveCount(0)
})

test('shows deductions before the resolution in English', async ({ page }) => {
  await page.goto('/recap?chapter=409')
  await expect(page.getByRole('heading', { name: 'Morena and Borksen' })).toBeVisible()
  await expect(page.getByText('Revealed to the reader', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Locate the hideout on the ship map' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Watch the film', exact: true })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Play Morena’s game', exact: true })).toHaveCount(0)
})
