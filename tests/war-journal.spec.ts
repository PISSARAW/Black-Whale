import { expect, test } from 'playwright/test'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('keeps the journal, article sources and references in one workspace', async ({ page }) => {
  await page.goto('/fr/war?since=405&chapter=412')
  const journal = page.locator('.journal[data-ready=true]')
  await expect(journal.getByRole('heading', { name: 'Journal de bord' })).toBeVisible()
  await expect(page.locator('.war-desk, .lanes, main + footer')).toHaveCount(0)
  await expect(journal.locator('.story')).toHaveCount(3)
  await expect(journal.locator('.lead')).toContainText('Chapitres 411 et 412')
  await expect(journal.locator('.brief')).toContainText('trois soldats')
  const references = journal.getByRole('complementary')
  await expect(references).toContainText('Cours de Nen')
  await journal.locator('.lead h2 a').click()
  await expect(journal.locator('.detail p')).toHaveCount(2)
  await expect(journal.locator('.detail')).toContainText('Woble')
  await journal.getByRole('link', { name: 'Journal de bord' }).click()
  await journal.getByRole('link', { name: 'Borksen rejoint les Heil-Ly' }).click()
  await expect(references).toContainText('La négociation de Morena')
  await expect(references).toContainText(/Ch(?:ap)?\. 410/)
  await expect(journal.locator('.detail')).toContainText('niveau zéro')
  await expect(journal.getByRole('link', { name: /Événement source/ })).toHaveAttribute(
    'href',
    /\/fr\/events\/ch-410-borksen/,
  )
  await expect(journal.locator('.sources a').last()).toHaveAttribute(
    'href',
    '/fr/recap?chapter=412',
  )
  await references.getByRole('link', { name: /Ch(?:ap)?\. 409/ }).click()
  await expect(journal.locator('.detail h1')).toContainText('Une carte')
  await journal.getByRole('button', { name: 'Masquer les repères' }).click()
  await expect(references).toHaveCount(0)
  await journal.getByRole('button', { name: 'Afficher les repères' }).click()
  await journal.getByRole('button', { name: 'Autres repères' }).click()
  const menu = journal.locator('.guides')
  await expect(menu.getByRole('link')).toHaveCount(8)
  await expect(menu.getByRole('link', { name: 'Conseil royal' })).toHaveAttribute(
    'href',
    /\/fr\/war\/kakin-princes\?chapter=412&since=405/,
  )
  await menu.getByRole('link', { name: 'Croisements' }).click()
  await expect(journal.locator('.crossing a')).toHaveCount(4)
  await expect(journal.getByRole('link', { name: /chronologie parallèle/ })).toHaveAttribute(
    'href',
    '/fr/timeline/parallel?chapter=412',
  )
})

test('filters the timeline, respects spoilers and only shows saved entries in range', async ({
  page,
  context,
}) => {
  await page.goto('/fr/war?since=405&chapter=412')
  const journal = page.locator('.journal[data-ready=true]')
  await journal.locator('.lead .pin').click()
  await page.reload()
  await journal.getByRole('link', { name: 'Favoris' }).click()
  await expect(journal.locator('.story')).toHaveCount(1)
  await expect(journal.locator('.story')).toContainText('Kurapika')
  await journal.getByRole('button', { name: /Chapitres à afficher/ }).click()
  await journal.getByLabel('Au chapitre').fill('409')
  await journal.getByRole('button', { name: 'Afficher', exact: true }).click()
  await expect(journal).toContainText('Aucun favori')
  await journal.getByRole('link', { name: 'Chronologie', exact: true }).click()
  await expect(journal.locator('.moment')).toHaveCount(5)
  await expect(journal).not.toContainText(/Ch(?:ap)?\. 410/)
  await context.addCookies([{ name: 'userSpoilerLimit', value: '409', url: page.url() }])
  await page.goto('/fr/war?since=405&chapter=420&entry=ch-410-borksen-accepts-morena-s-offer')
  await expect(journal.locator('.period')).toContainText('409')
  await expect(journal).not.toContainText('Borksen rejoint les Heil-Ly')
  await expect(journal.locator('.detail')).toHaveCount(0)
})

test('searches on mobile and can reveal the ship without a second interface', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/war?since=405&chapter=412')
  const journal = page.locator('.journal[data-ready=true]')
  await journal.getByRole('button', { name: 'Rechercher dans le journal' }).click()
  await journal.getByRole('searchbox').fill('dechets')
  await journal.locator('.bw-suggestions a').first().click()
  await expect(journal.locator('.detail h1')).toContainText('déchets')
  await journal.getByRole('button', { name: 'Hunter Earth' }).click()
  await journal.getByRole('button', { name: 'Mode nuit' }).click()
  await expect(journal).toHaveClass(/night/)
  await expect(journal.locator('.bw-landscape img')).toHaveAttribute('src', /globe-preview/)
  await journal.getByRole('button', { name: 'Masquer les panneaux' }).click()
  await expect(journal.locator('.paper')).toBeHidden()
  await journal.getByRole('button', { name: 'Afficher les panneaux' }).click()
  await expect(journal.locator('.detail')).toBeVisible()
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390)
})

test('keeps the compact journal controls visible on short screens and mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 727 })
  await page.goto('/fr/war?since=405&chapter=412')
  const journal = page.locator('.journal[data-ready=true]')
  const eye = journal.getByRole('button', { name: 'Masquer les panneaux' })
  await expect(journal.locator('.lead p')).toHaveCSS('font-size', '16px')
  await expect(journal.locator('.story:not(.lead) p')).toHaveCSS('font-size', '14.5px')
  await expect(journal.locator('.kicker strong').first()).toHaveCSS('color', 'rgb(33, 87, 131)')
  await expect(journal.locator('.panehead .thread')).toHaveText('Cours de Nen')
  expect((await journal.locator('.references').boundingBox())!.height).toBeLessThan(185)
  for (const [width, height] of [
    [1280, 727],
    [1024, 480],
    [390, 844],
    [320, 740],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(eye).toBeInViewport({ ratio: 1 })
    const tabs = (await journal.locator('.bw-tabs').boundingBox())!
    expect(Math.abs(tabs.x + tabs.width / 2 - width / 2)).toBeLessThan(1)
    await expect(journal.getByRole('button', { name: 'Hunter Earth' })).toBeInViewport()
    await expect(journal.getByRole('button', { name: 'Mode nuit' })).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await journal.getByRole('link', { name: 'Chronologie', exact: true }).click()
  await journal.locator('.moment').last().scrollIntoViewIfNeeded()
  await expect(eye).toBeInViewport({ ratio: 1 })
  await eye.click()
  const show = journal.getByRole('button', { name: 'Afficher les panneaux' })
  await expect(show).toBeInViewport({ ratio: 1 })
  await show.click()
  await expect(journal.locator('.paper')).toBeVisible()
})

test('loads the Council from the journal, directly and through its legacy URL', async ({
  page,
  request,
}) => {
  for (const path of [
    '/fr/war/kakin-princes?chapter=412',
    '/fr/war?view=council&chapter=412',
    '/war/kakin-princes?chapter=412',
  ]) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    expect(await response.text()).toContain('class="royal-council')
  }
  const response = await page.goto('/fr/war?since=405&chapter=412')
  expect(response?.status()).toBe(200)
  const journal = page.locator('.journal[data-ready=true]')
  await journal.getByRole('button', { name: 'Autres repères' }).click()
  await journal.getByRole('link', { name: 'Conseil royal' }).click()
  const council = page.locator('.royal-council[data-ready=true]')
  await expect(council).toBeVisible()
  await expect(council.locator('.chapter-picker select')).toHaveValue('412')
  await page.goBack()
  await expect(journal.locator('.lead')).toContainText('Kurapika')
})

test('uses the current issue and opens its archive without exposing later revelations', async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto('/fr/war?chapter=420')
  const journal = page.locator('.journal[data-ready=true]')
  await expect(journal.locator('.lead h2')).toContainText('Hisoka')
  await journal.getByRole('link', { name: 'Édition précédente' }).click()
  await expect(journal.locator('.period')).toContainText('419')
  await journal.getByRole('link', { name: 'Archives', exact: true }).click()
  await expect(journal.locator('.archives a')).toHaveCount(80)
  await journal.locator('.archives a').filter({ hasText: '393' }).first().click()
  await expect(journal.locator('.lead')).toContainText('Luini')
  await context.addCookies([{ name: 'userSpoilerLimit', value: '404', url: baseURL! }])
  await page.goto('/fr/war?chapter=420&section=archive')
  await expect(journal.locator('.period')).toContainText('404')
  await expect(journal.locator('.archives a')).toHaveCount(65)
  expect(await page.content()).not.toMatch(
    /lynch-exposes-the-false-hisoka|bonolenov-kills-lynch|tserriednich-encounters-hisoka/,
  )
})

test('persists follows, reading progress and bookmark folders within the active chapter cap', async ({
  page,
}) => {
  await page.goto('/fr/war?chapter=420')
  const journal = page.locator('.journal[data-ready=true]')
  await journal.locator('.lead h2 a').click()
  await journal.locator('.detail .pin').click()
  await journal.getByRole('button', { name: 'Lecture immersive' }).click()
  await expect(journal.locator('.side')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await journal.getByRole('button', { name: 'Suivre Hisoka', exact: true }).click()
  await journal.getByRole('link', { name: 'Mon journal' }).click()
  await expect(journal).toContainText('Reprendre ma lecture')
  await expect(journal.locator('.topics button')).toContainText('Hisoka')
  await journal.getByRole('link', { name: 'Favoris', exact: true }).click()
  await journal.getByLabel('Nom du dossier').fill('Lecture')
  await journal.getByRole('button', { name: 'Classer', exact: true }).click()
  await page.reload()
  await expect(journal.getByLabel('Nom du dossier')).toHaveValue('Lecture')
  await page.goto('/fr/war?chapter=380&section=mine')
  await expect(journal).not.toContainText('Reprendre ma lecture')
  await expect(journal).not.toContainText('le quatrième prince tombe sur Hisoka')
})

test('shows an interactive reconstruction and a chapter-aware Hunter Earth route on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/fr/war?chapter=420')
  const journal = page.locator('.journal[data-ready=true]')
  if (await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) {
    await journal.getByRole('button', { name: 'Explorer en 3D' }).click()
    await journal.getByRole('button', { name: 'Tourner', exact: true }).click()
    await journal.getByRole('button', { name: 'Recentrer', exact: true }).click()
    await expect(journal.locator('.press-image')).toHaveClass(/orbit/)
  }
  await journal.getByRole('link', { name: 'À bord', exact: true }).click()
  const route = journal.locator('.chart polyline')
  const before = await route.getAttribute('points')
  await journal.getByRole('button', { name: 'Trajet court' }).click()
  await expect(route).not.toHaveAttribute('points', before!)
  await journal.getByRole('button', { name: 'Pont 1', exact: true }).click()
  await journal.getByLabel('Lieu', { exact: true }).selectOption('tier-1-vip-casino')
  await expect(journal.locator('.board-row').first().locator('a').last()).toHaveAttribute(
    'href',
    /\/ship\?eventId=ch-420-/,
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('works without WebGL and links the three accounts for the room 1014 disclosure', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string, options: unknown) {
        if (type.startsWith('webgl')) return null
        return Reflect.apply(get, this, [type, options])
      },
    })
  })
  await page.goto('/fr/war?chapter=412&entry=ch-412-oito-reveals-that-the-baby-is-not-woble')
  const journal = page.locator('.journal[data-ready=true]')
  await expect(journal.locator('.account')).toHaveCount(3)
  await expect(journal.locator('.plate img')).toBeVisible()
  await journal.locator('.account a').filter({ hasText: 'Bill' }).click()
  await expect(page.locator('.kw-feature h1')).toHaveText('Bill')
  await expect(page.locator('.kw-item')).toHaveAttribute('data-entry', /^ch-412-/)
})
