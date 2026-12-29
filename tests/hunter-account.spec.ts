import { test, expect } from 'playwright/test'

const profile = {
  id: '12345678-9123-4567-8123-a123456789ac',
  alias: 'Hunter',
  revision: 1,
  chapter: 370,
  favorites: ['theory-saved'],
  diploma: true,
}

test('Hunter ID keeps sign-in above the fold and shows the new key only once', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const secret = 'x'.repeat(43)
  await page.route('**/hunter/session', async (route) => {
    const req = route.request()
    if (req.method() === 'GET') return route.fulfill({ json: { profile: null } })
    const body = req.postDataJSON()
    if (body.action === 'login') return route.fulfill({ status: 401 })
    expect(body).toEqual({ action: 'create', alias: 'Hunter' })
    return route.fulfill({ json: { profile, key: secret } })
  })
  await page.goto('/fr/hunter')
  await expect(page.getByText('Utilise la clé affichée à la création de ton compte.')).toBeVisible()
  const submit = page.getByRole('button', { name: 'Me connecter' })
  await expect(submit).toBeInViewport({ ratio: 1 })
  const key = page.getByLabel('Clé secrète', { exact: true })
  await key.fill('invalid')
  await page.getByRole('button', { name: 'Afficher la clé' }).click()
  await expect(key).toHaveAttribute('type', 'text')
  await submit.click()
  await expect(page.getByText('Clé incorrecte ou session expirée.')).toBeVisible()
  await page.getByRole('button', { name: 'Créer un compte', exact: true }).click()
  await expect(key).toHaveCount(0)
  await expect(page.getByText('Clé incorrecte ou session expirée.')).toHaveCount(0)
  await page.getByLabel('Pseudo privé').fill('Hunter')
  await page.getByRole('button', { name: 'Créer mon Hunter ID' }).click()
  await expect(page.getByText(secret)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Retourner la licence' })).toHaveCount(0)
  await page.getByRole('button', { name: 'J’ai sauvegardé ma clé' }).click()
  await expect(page.getByText(secret)).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Ma licence/ })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Théories favorites/ })).toHaveAttribute(
    'href',
    '/fr/theories/community#favorites',
  )
})

test('Hunter ID keeps the local notebook accessible without an account', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.route('**/hunter/session', (route) => route.fulfill({ json: { profile: null } }))
  await page.goto('/fr/hunter#earth-book')
  await expect(page.getByRole('heading', { name: 'Mon carnet' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ouvrir l’atlas' })).toHaveAttribute(
    'href',
    '/fr/earth',
  )
  await page.locator('main').getByRole('link', { name: 'Hunter ID', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Me connecter' })).toBeVisible()
  await page.getByRole('link', { name: 'Mon carnet Hunter Earth' }).click()
  await expect(page.getByRole('heading', { name: 'Mon carnet' })).toBeInViewport()
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(320)
})

test('Hunter ID compares and merges favorites, saves on request and signs out', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const requests: string[] = []
  await page.addInitScript(() =>
    localStorage.setItem('black-whale.theories.favorites.v1', '["local"]'),
  )
  await page.route('**/hunter/session', async (route) => {
    const req = route.request()
    if (req.method() === 'GET') return route.fulfill({ json: { profile: null } })
    const body = req.postDataJSON()
    requests.push(body.action)
    if (body.action === 'logout') return route.fulfill({ json: { profile: null } })
    if (body.action === 'save') {
      expect(body).toEqual({
        action: 'save',
        revision: 1,
        id: profile.id,
        favorites: ['local', 'theory-saved'],
      })
      return route.fulfill({
        json: { profile: { ...profile, revision: 2, favorites: body.favorites, chapter: null } },
      })
    }
    expect(body.key).toBe('s'.repeat(43))
    return route.fulfill({ json: { profile } })
  })
  await page.goto('/fr/hunter')
  await page.getByLabel('Clé secrète', { exact: true }).fill('s'.repeat(43))
  await page.getByRole('button', { name: 'Me connecter' }).click()
  await expect(page.getByRole('navigation', { name: 'Hunter ID', exact: true })).toBeHidden()
  const back = page.getByRole('link', { name: 'Retour au profil' })
  const backup = page.getByRole('link', { name: /Sauvegarde manuelle/ })
  await expect(backup).toContainText('Listes de favoris différentes')
  await expect(backup).toContainText('Ch. 370')
  await expect(backup).toContainText('Sans limite')
  await expect(backup).toContainText('Comparer')
  await backup.click()
  await expect(page.getByRole('heading', { name: 'Sauvegarde manuelle' })).toBeInViewport()
  await expect(
    page.getByText('Les deux listes ont la même taille, mais leur contenu diffère.'),
  ).toBeVisible()
  await page.getByRole('button', { name: /Ajouter les favoris/ }).click()
  await expect(page.getByText('Favoris fusionnés.')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Remplacer la sauvegarde' }),
  ).toHaveAccessibleDescription(
    'Ton compte passera de 1 à 2 favoris. La limite du chapitre 370 sera supprimée.',
  )
  expect(requests).toEqual(['login'])
  await page.getByRole('button', { name: 'Remplacer la sauvegarde' }).click()
  await expect(page.getByText('Sauvegarde effectuée.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Remplacer la sauvegarde' })).toHaveCount(0)
  await back.click()
  await expect(backup).toHaveAccessibleName(/À jour/)
  await page.getByRole('link', { name: /Carnet Hunter Earth/ }).click()
  await expect(page.getByRole('heading', { name: 'Mon carnet' })).toBeInViewport()
  await back.click()
  await page.getByRole('link', { name: 'Gérer mon compte' }).click()
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page.getByRole('button', { name: 'Me connecter' })).toBeVisible()
  expect(requests).toEqual(['login', 'save', 'logout'])
  await page.getByLabel('Clé secrète', { exact: true }).fill('s'.repeat(43))
  await page.getByRole('button', { name: 'Me connecter' }).click()
  await expect(page.getByRole('button', { name: /Ma licence/ })).toBeVisible()
})

test('Profile actions fit on mobile and desktop with the license collapsed', async ({ page }) => {
  await page.route('**/hunter/session', (route) => route.fulfill({ json: { profile } }))
  await page.goto('/fr/hunter')
  const main = page.getByRole('main')
  const limit = main.locator('summary').filter({ hasText: 'Limite de lecture' })
  const backup = main.getByRole('link', { name: /Comparer/ })
  const notebook = main.getByRole('link', { name: /Carnet Hunter Earth/ })
  const account = main.getByRole('link', { name: /mon compte/i })
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(main.getByRole('button', { name: /Ma licence/ })).toBeInViewport({ ratio: 1 })
    await expect(limit).toBeInViewport({ ratio: 1 })
    await expect(main.getByRole('link', { name: /Théories favorites/ })).toBeInViewport({
      ratio: 1,
    })
    await expect(backup).toBeInViewport({ ratio: 1 })
    await expect(notebook).toHaveCount(1)
    await expect(notebook).toBeInViewport({ ratio: 1 })
    await expect(account).toHaveCount(1)
    if (width > 320) await expect(account).toBeInViewport({ ratio: 1 })
    if (width === 390) expect((await limit.boundingBox())!.y).toBeLessThan(280)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width)
  }
})

test('The profile edits the device limit without overwriting the account', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.route('**/hunter/session', (route) => {
    expect(route.request().method()).toBe('GET')
    return route.fulfill({ json: { profile } })
  })
  await page.goto('/hunter')
  const limit = page.locator('main summary').filter({ hasText: 'Reading limit' })
  await limit.click()
  const form = page.locator('main form[action="/spoiler-limit"]')
  await form.getByRole('spinbutton').fill('365')
  await form.locator('button[value="apply"]').click()
  await expect(limit).toContainText('Ch. 365')
  await page.getByRole('link', { name: /Manual backup.*Compare/ }).click()
  await expect(page.getByRole('row', { name: 'This device Ch. 365 0' })).toBeVisible()
  await expect(page.getByRole('row', { name: 'Hunter ID Ch. 370 1' })).toBeVisible()
  await page.getByRole('button', { name: 'Limit to chapter 370' }).click()
  await expect(page.getByRole('row', { name: 'This device Ch. 370 0' })).toBeVisible()
  await expect(page).toHaveURL(/\/hunter#sync$/)
})

test('The profile and backup show both changes in the same order without saving', async ({
  page,
}) => {
  const saved = { ...profile, favorites: ['one', 'two'] }
  await page.addInitScript(() =>
    localStorage.setItem('black-whale.theories.favorites.v1', '["one","two","three"]'),
  )
  await page.route('**/hunter/session', (route) => {
    expect(route.request().method()).toBe('GET')
    return route.fulfill({ json: { profile: saved } })
  })
  await page.goto('/fr/hunter')
  const main = page.getByRole('main')
  const compare = main.getByRole('link', { name: /Comparer/ })
  await expect(compare).toHaveAccessibleName(
    /Cet appareil Sans limite 3 favoris Hunter ID Ch\. 370 2 favoris/,
  )
  await compare.click()
  await expect(main.getByRole('row', { name: 'Cet appareil Sans limite 3' })).toBeVisible()
  await expect(main.getByRole('row', { name: 'Hunter ID Ch. 370 2' })).toBeVisible()
  await expect(
    main.getByRole('button', { name: 'Remplacer la sauvegarde' }),
  ).toHaveAccessibleDescription(
    'Ton compte passera de 2 à 3 favoris. La limite du chapitre 370 sera supprimée.',
  )
  await expect(main.getByRole('button', { name: 'Limiter au chapitre 370' })).toBeVisible()
  await page.setViewportSize({ width: 1440, height: 900 })
  const nav = main.getByRole('navigation', { name: 'Hunter ID' })
  await expect(nav.getByRole('link', { name: 'Gérer mon compte' })).toBeVisible()
  await main.locator('.content').getByRole('link', { name: 'Vue d’ensemble' }).click()
  await expect(nav.getByRole('link', { name: 'Vue d’ensemble' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(compare).toBeVisible()
})
