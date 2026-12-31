import { expect, test, type Page } from 'playwright/test'

const path = '/fr/tour/modes'

async function open(page: Page, href = path) {
  const ready = page.waitForResponse((response) => response.url().endsWith('/hunter/session'))
  await page.goto(href)
  await ready
  await expect(page.locator('.hub-menu')).toBeVisible()
}

test('discovery, favorites and game history work together across locales', async ({ page }) => {
  await open(page)
  const hub = page.locator('.games-hub')
  const games = hub.getByRole('complementary', { name: 'Catalogue de jeux' }).getByRole('listitem')
  const panel = hub.locator('#game-panel')
  await expect(games).toHaveCount(11)
  await expect(panel.getByRole('heading', { name: 'Visite libre' })).toBeVisible()
  await expect(panel.getByRole('link', { name: 'Salle des fêtes' })).toHaveAttribute(
    'href',
    '/fr/tour?world=free&space=tier-1-banquet-hall',
  )
  await hub.getByRole('button', { name: 'Greed Island', exact: true }).click()
  await expect(panel.getByRole('link', { name: 'Jouer' })).toHaveAttribute(
    'href',
    '/fr/greed-island',
  )
  await hub.getByRole('combobox', { name: 'Genre de jeu' }).selectOption('fight')
  await expect(games).toHaveCount(2)
  await hub.getByRole('searchbox').fill('arene')
  await expect(games).toHaveCount(1)
  await expect(panel.getByRole('heading', { name: 'Arène' })).toBeVisible()
  await expect(panel.getByRole('link', { name: 'Duel privé' })).toHaveAttribute(
    'href',
    '/fr/arena/pvp',
  )
  await panel.getByRole('button', { name: 'Ajouter aux favoris · Arène' }).click()
  await hub.getByRole('searchbox').fill('inexistant')
  await hub.getByRole('button', { name: 'Réinitialiser les filtres' }).click()
  await expect(games).toHaveCount(11)
  await hub.getByRole('link', { name: 'Jouer · Greed Island' }).click()
  await expect(page).toHaveURL(/\/fr\/greed-island$/)
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem('black-whale:games:v1') ?? '{}').recent?.[0],
      ),
    )
    .toBe('island')
  await open(page, '/tour/modes?view=library')
  await expect(hub.getByRole('link', { name: 'Play · Arena' })).toBeVisible()
  const recent = hub.getByRole('region', { name: 'Recently opened' })
  await expect(recent.getByRole('link', { name: 'Play · Greed Island' })).toBeVisible()
  await recent.getByRole('button', { name: 'Clear history' }).click()
  await expect(recent.getByRole('link')).toHaveCount(0)
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('black-whale:games:v1') ?? '{}').recent,
    ),
  ).toEqual([])
  await hub.getByRole('button', { name: 'Remove from favorites · Arena' }).click()
  await expect(hub.getByRole('link', { name: 'Browse games' })).toBeVisible()
})

test('illustrated covers keep the selected game across row and grid layouts', async ({ page }) => {
  await open(page)
  const shelf = page.getByRole('complementary', { name: 'Catalogue de jeux' })
  const covers = shelf.locator('li img')
  await expect(covers).toHaveCount(11)
  await expect
    .poll(() =>
      covers.evaluateAll((images) =>
        images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
      ),
    )
    .toBe(true)
  await shelf.getByRole('button', { name: 'Visite libre', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  const arena = shelf.getByRole('button', { name: 'Arène', exact: true })
  await expect(arena).toBeFocused()
  await expect(arena).toHaveAttribute('aria-pressed', 'true')
  await shelf.getByRole('button', { name: 'Afficher en grille' }).click()
  await expect(shelf.getByRole('list')).toHaveCSS('display', 'grid')
  const meteor = shelf.getByRole('button', { name: 'Meteor City', exact: true })
  await meteor.click()
  await expect(page.getByRole('heading', { name: 'Meteor City', exact: true })).toBeInViewport()
  await shelf.getByRole('button', { name: 'Afficher en rangée' }).click()
  await expect(shelf.getByRole('list')).toHaveCSS('display', 'flex')
  await expect(meteor).toHaveAttribute('aria-pressed', 'true')
  await expect(meteor).toBeInViewport({ ratio: 0.95 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('previews respect reduced motion, keyboard navigation and the chapter limit', async ({
  page,
  context,
  baseURL,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  await open(page)
  const hub = page.locator('.games-hub')
  const panel = hub.locator('#game-panel')
  const meteor = hub.getByRole('button', { name: 'Meteor City', exact: true })
  await expect(panel.getByRole('button', { name: 'Lire l’aperçu' })).toBeVisible()
  await expect(panel.locator('.picture video')).toHaveJSProperty('paused', true)
  await expect(hub.getByRole('button', { name: 'Morena' })).toHaveCount(0)
  await expect(meteor).toHaveCount(0)
  await expect(hub.locator('a[href*="/tour/meteor-city"]')).toHaveCount(0)
  await expect(panel.getByRole('link', { name: 'Casino' })).toHaveCount(0)
  await hub.getByRole('button', { name: 'Visite libre', exact: true }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(hub.getByRole('button', { name: 'Arène', exact: true })).toBeFocused()
  await expect(panel.getByRole('heading', { name: 'Arène' })).toBeVisible()
  await expect(meteor).toHaveCount(0)
  await context.addCookies([{ name: 'userSpoilerLimit', value: '397', url: baseURL! }])
  await open(page)
  await expect(hub.getByRole('button', { name: 'Morena' })).toHaveCount(0)
  await meteor.click()
  await expect(panel.getByRole('heading', { name: 'Meteor City', exact: true })).toBeVisible()
  await expect(panel.getByRole('link', { name: 'Forêt' })).toHaveAttribute(
    'href',
    '/fr/tour/meteor-city?lieu=foret',
  )
  await expect
    .poll(() =>
      panel.locator('.picture img').evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0)
})

test('library and achievements keep local saves behind the chapter limit', async ({
  page,
  context,
  baseURL,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'black-whale:games:v1',
      JSON.stringify({ recent: ['morena'], favorites: ['morena'] }),
    )
    localStorage.setItem(
      'black-whale:investigation:portfolio',
      JSON.stringify({ version: 2, cases: { 'eleven-seconds': { status: 'in-progress' } } }),
    )
    localStorage.setItem(
      'black-whale:greed-island',
      JSON.stringify({ version: 16, stage: 'town', rewards: { april: true } }),
    )
  })
  await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  await open(page, path + '?view=library')
  const hub = page.locator('.games-hub')
  await expect(hub.getByRole('link', { name: 'Reprendre · Greed Island' })).toBeVisible()
  await expect(hub.locator('a[href*="morena"],a[href*="eleven-seconds"]')).toHaveCount(0)
  await hub.getByRole('link', { name: 'Succès' }).click()
  await expect(hub.getByRole('progressbar')).toHaveAttribute('value', '1')
  await expect(hub.getByText('Résoudre une affaire')).toHaveCount(0)
  await hub.getByRole('button', { name: /^Débloqués/ }).click()
  await expect(hub.locator('.goals a')).toHaveCount(1)
  await expect(hub.getByRole('link', { name: /Gagner un concours/ })).toHaveAttribute(
    'href',
    '/fr/greed-island',
  )
  await hub.getByRole('button', { name: /^À débloquer/ }).click()
  await expect(hub.getByText('Gagner un concours')).toHaveCount(0)
  await expect(hub.getByText('Réunir 3 sorts différents')).toBeVisible()
  await context.addCookies([{ name: 'userSpoilerLimit', value: '410', url: baseURL! }])
  await open(page, path + '?view=library')
  await expect(hub.locator('a[href$="/tour/morena"]')).toHaveCount(2)
  await expect(hub.locator('a[href$="/investigation/eleven-seconds"]')).toBeVisible()
})

test('guest players can build a collection and explore the weekly Club selection', async ({
  page,
}) => {
  await open(page, path + '?view=library')
  const hub = page.locator('.games-hub')
  await expect(hub.getByRole('heading', { name: 'Ajouter à mes favoris' })).toBeVisible()
  await hub.getByRole('button', { name: 'Ajouter aux favoris · Arène', exact: true }).click()
  await expect(hub.getByRole('heading', { name: /Mes favoris/ })).toBeVisible()
  await expect(hub.getByRole('button', { name: 'Retirer des favoris · Arène' })).toBeVisible()
  await hub.getByRole('button', { name: 'Modifier', exact: true }).click()
  await hub.getByRole('button', { name: 'Ajouter aux favoris · Greed Island' }).click()
  await hub.getByRole('button', { name: 'Terminé', exact: true }).click()
  await expect(hub.getByRole('heading', { name: /Mes favoris 2/ })).toBeVisible()
  await hub.getByRole('link', { name: 'Club', exact: true }).click()
  await expect(hub.locator('.challenge a')).toHaveCount(3)
  await expect(hub.getByRole('link', { name: 'Se connecter avec Hunter ID' })).toHaveAttribute(
    'href',
    '/fr/hunter',
  )
  await hub.getByRole('button', { name: 'Classements', exact: true }).click()
  await expect(hub.getByRole('button', { name: 'Général' })).toBeVisible()
  await hub.getByRole('button', { name: 'Amis', exact: true }).click()
  await expect(hub.getByRole('heading', { name: 'Retrouve tes amis' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('online play uses season data and accepts a local Arena invite', async ({ page, baseURL }) => {
  const season = page.waitForResponse((r) => r.url().endsWith('/fighting/profile/api'))
  await open(page, path + '?view=online')
  const hub = page.locator('.games-hub')
  const board = await (await season).json()
  await expect(hub.locator('.board')).toContainText(board.season)
  await expect(hub.getByRole('link', { name: 'Jouer en ligne' })).toHaveAttribute(
    'href',
    '/fr/fighting/pvp/online',
  )
  await hub.getByRole('textbox').fill('https://example.org/arena/pvp/invalid')
  await hub.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(hub.getByRole('alert')).toBeVisible()
  const response = await page.request.post('/arena/pvp/api/matches')
  expect(response.status()).toBe(201)
  const { inviteHref } = await response.json()
  await hub.getByRole('textbox').fill(new URL(inviteHref, baseURL).href)
  await hub.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(page).toHaveURL(new URL('/fr' + inviteHref, baseURL).href)
  await expect(page.getByRole('heading', { name: 'Invitation reçue' })).toBeVisible()
  const joined = page.waitForResponse(
    (response) => response.url().endsWith('/join') && response.request().method() === 'POST',
  )
  await page.getByRole('button', { name: 'Rejoindre le duel' }).click()
  expect((await joined).status()).toBe(201)
  await expect(page.getByRole('heading', { name: 'Invitation reçue' })).toHaveCount(0)
})
