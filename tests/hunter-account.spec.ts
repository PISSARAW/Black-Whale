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
  const error = 'Clé incorrecte. Vérifie que tu l’as copiée en entier.'
  await expect(key).toHaveAttribute('aria-invalid', 'true')
  await expect(key).toHaveAccessibleDescription(error)
  await expect(page.getByRole('alert').filter({ hasText: error })).toBeInViewport()
  await key.fill('another-key')
  await expect(key).not.toHaveAttribute('aria-invalid')
  await expect(page.getByText(error)).toHaveCount(0)
  await submit.click()
  await expect(key).toHaveAttribute('aria-invalid', 'true')
  await page.getByRole('button', { name: 'Créer un compte', exact: true }).click()
  await expect(key).toHaveCount(0)
  await expect(page.getByText(error)).toHaveCount(0)
  await page.getByLabel('Pseudo privé').fill('Hunter')
  await page.getByRole('button', { name: 'Créer mon Hunter ID' }).click()
  await expect(page.getByText(secret)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Retourner la licence' })).toHaveCount(0)
  await page.getByRole('button', { name: 'J’ai sauvegardé ma clé' }).click()
  await expect(page.getByText(secret)).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Ma licence/ })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Théories favorites Explorer/ })).toHaveAttribute(
    'href',
    '/fr/theories',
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
  await expect(page.getByText('Théorie masquée ou indisponible', { exact: true })).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Remplacer la sauvegarde' })).toBeHidden()
  await page.getByRole('button', { name: 'Ajouter le favori du compte' }).click()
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
    await expect(
      main.getByRole('button', { name: width > 900 ? /Voir ma licence/ : /Ma licence/ }),
    ).toBeInViewport({ ratio: 1 })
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
  await expect(page.getByRole('heading', { name: 'Compare favorites' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Limit to chapter 370' })).toHaveCount(0)
  await expect(page.getByText('0 favorites on this device, 1 on Hunter ID.')).toBeVisible()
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

test('An empty profile offers discovery and keeps its backup compact', async ({ page }) => {
  const fresh = { ...profile, chapter: null, favorites: [], diploma: false }
  await page.route('**/hunter/session', (route) => route.fulfill({ json: { profile: fresh } }))
  await page.goto('/fr/hunter')
  const main = page.getByRole('main')
  await expect(main.getByRole('link', { name: 'Théories favorites Explorer' })).toHaveAttribute(
    'href',
    '/fr/theories',
  )
  await expect(main.getByRole('link', { name: 'Nen Academy Découvrir' })).toHaveAttribute(
    'href',
    '/fr/nen-academy',
  )
  await page.setViewportSize({ width: 1440, height: 900 })
  const backup = main.locator('a[href="#sync"]')
  await expect(backup).toHaveAccessibleName('Favoris et limite de lecture à jour Détails')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(backup).toHaveAccessibleName('Sauvegarde manuelle À jour')
  expect((await backup.boundingBox())!.height).toBeLessThan(65)
})

test('Equal counts reveal the real titles and require an explicit choice before replacement', async ({
  page,
}) => {
  const saved = { ...profile, favorites: ['bw-006', 'bw-138'], chapter: null }
  const local = ['bw-006', 'bw-044']
  await page.addInitScript(
    (ids) => localStorage.setItem('black-whale.theories.favorites.v1', JSON.stringify(ids)),
    local,
  )
  const writes: string[][] = []
  await page.route('**/hunter/session', (route) => {
    const req = route.request()
    if (req.method() === 'GET') return route.fulfill({ json: { profile: saved } })
    const body = req.postDataJSON()
    writes.push(body.favorites)
    return route.fulfill({
      json: { profile: { ...saved, revision: 2, favorites: body.favorites } },
    })
  })
  await page.goto('/fr/hunter')
  const main = page.getByRole('main')
  await expect(main.getByRole('link', { name: 'Théories favorites 2' })).toHaveAttribute(
    'href',
    '/fr/theories/community#favorites',
  )
  await main.getByRole('link', { name: /Comparer/ }).click()
  await expect(main.getByText('Deux favoris par liste, dont un en commun.')).toBeVisible()
  await expect(main.locator('dl dt')).toHaveText([
    'En commun',
    'Sur cet appareil seulement',
    'Sur Hunter ID seulement',
  ])
  await expect(main.locator('dl dd')).toHaveText([
    'La piste de la reine Seiko',
    'Seul le premier étage sombrerait',
    'Trois princes pour un seul roi ?',
  ])
  await expect(main.getByRole('heading', { name: 'Garder les 3 favoris' })).toBeVisible()
  await expect(
    main.getByText('« Trois princes pour un seul roi ? » sera retiré de ta sauvegarde.'),
  ).toBeVisible()
  const replace = main.getByRole('button', { name: 'Remplacer la sauvegarde' })
  await expect(replace).toBeHidden()
  await main.getByText('Remplacer sans fusionner').click()
  await expect(replace).toBeVisible()
  await expect(replace).toHaveAccessibleDescription(/Trois princes pour un seul roi/)
  expect(writes).toEqual([])
  await replace.click()
  await expect(main.getByText('Sauvegarde effectuée.')).toBeVisible()
  expect(writes).toEqual([local])
})

test('Hidden favorites are preserved when merging under the more restrictive limit', async ({
  page,
}) => {
  const saved = { ...profile, favorites: ['bw-006', 'silent-majority-kurapika'] }
  await page.setViewportSize({ width: 320, height: 640 })
  await page.addInitScript(() =>
    localStorage.setItem('black-whale.theories.favorites.v1', '["local"]'),
  )
  await page.route('**/hunter/session', (route) => {
    expect(route.request().method()).toBe('GET')
    return route.fulfill({ json: { profile: saved } })
  })
  await page.goto('/fr/hunter#sync')
  const main = page.getByRole('main')
  await expect(main.getByText('Et si Kurapika contrôlait Silent Majority ?')).toBeVisible()
  await expect(main.getByText('Théorie masquée ou indisponible', { exact: true })).toHaveCount(2)
  await expect(main).not.toContainText('La piste de la reine Seiko')
  await expect(main).not.toContainText('bw-006')
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(320)
  await main.getByRole('button', { name: 'Ajouter les 2 favoris du compte' }).click()
  await expect(main.getByText('Favoris fusionnés.')).toBeVisible()
  expect(
    await page.evaluate(() => localStorage.getItem('black-whale.theories.favorites.v1')),
  ).toEqual(JSON.stringify(['local', ...saved.favorites]))
})

test('Unavailable titles are grouped and never prevent a manual merge', async ({ page }) => {
  const saved = { ...profile, chapter: null, favorites: ['one', 'two', 'three'] }
  await page.route('**/hunter/titles*', (route) => route.abort())
  await page.route('**/hunter/session', (route) => {
    expect(route.request().method()).toBe('GET')
    return route.fulfill({ json: { profile: saved } })
  })
  await page.goto('/hunter#sync')
  const main = page.getByRole('main')
  await expect(main.locator('dl dd')).toHaveText('3 hidden or unavailable theories')
  await main.getByRole('button', { name: 'Add 3 favorites from your account' }).click()
  await expect(main.getByText('Favorites merged.')).toBeVisible()
  await expect(main.getByText('Backup up to date')).toBeVisible()
})

test('Hunter titles respect the device cookie even if the request asks for a later chapter', async ({
  request,
}) => {
  const response = await request.get('/fr/hunter/titles?chapter=410', {
    headers: { cookie: 'userSpoilerLimit=370' },
  })
  expect(response.ok()).toBe(true)
  expect(response.headers()['cache-control']).toContain('no-store')
  const titles = new Map<string, string>(await response.json())
  expect(titles.get('silent-majority-kurapika')).toBe('Et si Kurapika contrôlait Silent Majority ?')
  expect(titles.has('beyond-no-royal-child')).toBe(false)
})
