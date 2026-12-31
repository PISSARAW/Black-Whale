import { expect, test } from 'playwright/test'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

test('aligns the three storylines and links both sides of their documented crossings', async ({
  page,
}) => {
  await page.goto('/fr/recap?story=mafia-war&chapter=410')
  await page.getByRole('link', { name: 'Intrigues parallèles', exact: true }).click()
  await expect(page).toHaveURL(/\/fr\/timeline\/parallel\?chapter=410$/)

  const chapter371 = page.locator('#parallel-chapter-371')
  await expect(chapter371.getByText('Événements révélés dans le même chapitre')).toBeVisible()
  await expect(chapter371.locator('[data-story="nen-classes"]')).toBeVisible()
  await expect(chapter371.locator('[data-story="mafia-war"]')).toBeVisible()

  const chapter407 = page.locator('#parallel-chapter-407')
  await expect(chapter407.getByText('Croisement documenté', { exact: true })).toHaveCount(1)
  await chapter407
    .getByRole('link', { name: 'Chapitre 405 · Dogman et Sodom préparent leur recherche' })
    .click()
  await expect(page).toHaveURL(/#parallel-event-ch-405-dogman-abducts-borksen$/)

  await page
    .getByRole('navigation', { name: 'Croisements' })
    .getByRole('link', { name: 'Chapitre 410' })
    .click()
  await expect(page).toHaveURL(/#parallel-chapter-410$/)
  const chapter410 = page.locator('#parallel-chapter-410')
  await expect(chapter410.getByText('Croisement documenté', { exact: true })).toHaveCount(1)
  await expect(chapter410.locator('[data-story="morena-borksen"]')).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Cours de Nen Lire le récapitulatif' }),
  ).toHaveAttribute('href', '/fr/recap?story=nen-classes&chapter=410')
})

test('applies the reading limit to both HTML and navigation data on direct links', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '406', url: baseURL! }])

  for (const path of ['/fr/timeline/parallel', '/fr/timeline/parallel/__data.json']) {
    const response = await page.request.get(`${path}?chapter=420`)
    expect(response.ok()).toBe(true)
    const body = await response.text()
    expect(body).toContain('ch-405-dogman-abducts-borksen')
    expect(body).not.toMatch(
      /ch-407-morena-begins|ch-410-borksen-accepts|Croisement documenté\s*<\//i,
    )
  }

  await page.goto('/fr/timeline/parallel?chapter=420', { waitUntil: 'networkidle' })
  await expect(page.getByRole('combobox', { name: 'Dernier chapitre lu' })).toHaveValue('406')
  await expect(page.locator('#parallel-chapter-407')).toHaveCount(0)

  await context.addCookies([{ name: 'userSpoilerLimit', value: '407', url: baseURL! }])
  await page.goto('/fr/timeline/parallel?chapter=420', { waitUntil: 'networkidle' })
  await expect(page.getByText('Croisement documenté', { exact: true })).toHaveCount(1)
  await expect(page.locator('#parallel-chapter-410')).toHaveCount(0)
})

test('can set a chapter directly from the English parallel view', async ({ page }) => {
  await page.goto('/timeline')
  await page.getByRole('link', { name: 'Parallel storylines', exact: true }).click()
  const chapter = page.getByRole('combobox', { name: 'Last chapter read' })
  await expect(chapter).toHaveValue('367')
  await chapter.selectOption('371')
  await page.getByRole('button', { name: 'Show timeline' }).click()
  await expect(page.locator('#parallel-chapter-371')).toBeVisible()
  await expect(page.locator('#parallel-chapter-375')).toHaveCount(0)
})

test('scrubs the parallel tracks, changes scales and follows a sourced crossing', async ({
  page,
}) => {
  await page.goto('/fr/timeline/parallel?chapter=420')
  const studio = page.locator('.sync-page[data-ready=true]')
  const scene = studio.locator('.screen h2')
  await expect(scene).toContainText('Borksen')
  await expect(studio.locator('.lines path')).toHaveCount(2)
  await studio.getByRole('button', { name: 'Zoomer', exact: true }).click()
  await expect(studio.locator('.zoom')).toContainText('120')
  await studio.getByRole('button', { name: 'Jours', exact: true }).click()
  await expect(studio.locator('.measure .at')).toContainText('Jour 12')
  await studio.getByRole('button', { name: 'Heures', exact: true }).click()
  await expect(studio.locator('.measure .at')).toContainText('heure inconnue')
  await studio.getByRole('button', { name: 'Croisements', exact: true }).click()
  await page.locator('dialog[open] .pair').first().click()
  await expect(scene).toContainText('Morena propose')
  await studio.getByRole('button', { name: 'Lien suivant' }).click()
  await expect(scene).toContainText('Borksen rejoint')
  await studio.getByRole('button', { name: 'Lire la scène' }).click()
  const drawer = page.locator('.drawer[open]')
  await expect(drawer).toContainText('chambre 3101')
  await drawer.getByRole('button', { name: /Croisement documenté/ }).click()
  await expect(scene).toContainText('3101')
  await page.keyboard.press('ArrowLeft')
  await expect(scene).toContainText('Borksen rejoint')
})

test('filters a custom set of tracks and plays the next scene without leaving the viewer', async ({
  page,
}) => {
  await page.goto('/fr/timeline/parallel?chapter=420')
  const viewer = page.locator('.sync-page[data-ready=true]')
  const drawer = page.locator('.drawer[open]')
  await viewer.locator('.track-options').click()
  await drawer.getByRole('button', { name: 'Personnages', exact: true }).click()
  await drawer.locator('input').fill('Hisoka')
  const choice = drawer.getByRole('button', { name: /Hisoka/ }).first()
  if ((await choice.getAttribute('aria-pressed')) !== 'true') await choice.click()
  await drawer.locator('.apply').click()
  await viewer.getByRole('button', { name: 'Isoler Hisoka', exact: true }).click()
  await expect(viewer.locator('.track-name')).toHaveCount(1)
  await viewer.getByRole('button', { name: 'Filtres', exact: true }).click()
  await drawer
    .getByRole('combobox', { name: 'Lieu', exact: true })
    .selectOption('room:tier-1-vip-casino')
  await drawer.locator('.apply').click()
  await expect(viewer.locator('.screen h2')).toContainText('Hisoka')
  await viewer.getByLabel('Vitesse de lecture').selectOption({ label: '3×' })
  const cut = viewer.locator('.cut.on').first()
  const initial = await cut.getAttribute('data-shot')
  await viewer.locator('.run').click()
  await expect(cut).not.toHaveAttribute('data-shot', initial!)
  await viewer.locator('.run').click()
  await expect(viewer.locator('.run')).toHaveAttribute('aria-pressed', 'false')
  await viewer.locator('.chosen').click()
  await drawer.getByRole('button', { name: 'Ponts', exact: true }).click()
  await expect(viewer.locator('.track-name')).toHaveCount(5)
})

test('finds a scene on a phone, handles the 3D camera and restores the normal view', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/timeline/parallel?chapter=420')
  const viewer = page.locator('.sync-page[data-ready=true]')
  const title = viewer.locator('.screen h2')
  await viewer.locator('.launch').click()
  await viewer.getByRole('searchbox').fill('420 casino Hisoka')
  await viewer.locator('.hits button').filter({ hasText: 'tombe sur Hisoka' }).click()
  await expect(title).toContainText('Hisoka')
  if (await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) {
    await viewer.getByRole('button', { name: 'Explorer en 3D' }).click()
    await viewer.getByRole('button', { name: 'Tourner', exact: true }).click()
    await expect(viewer.locator('.screen')).toHaveClass(/inspect/)
    await page.keyboard.press('Escape')
    await expect(title).toBeVisible()
  }
  await viewer.getByRole('button', { name: 'Plein écran' }).click()
  await expect(viewer).toHaveClass(/expanded/)
  await viewer.getByRole('button', { name: 'Quitter le plein écran' }).click()
  await expect(viewer).not.toHaveClass(/expanded/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('supports the departure view without WebGL and a cap before the archive', async ({
  page,
  context,
  baseURL,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string, options: unknown) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, options])
      },
    })
  })
  await page.goto('/fr/timeline/parallel')
  const viewer = page.locator('.sync-page[data-ready=true]')
  await expect(viewer.locator('.screen h2')).toContainText('Départ du navire')
  await page.keyboard.press('ArrowRight')
  await expect(viewer.locator('.screen h2')).toContainText('Woody')
  await expect(viewer.locator('.picture img')).toBeVisible()
  await expect(viewer.locator('.orbit')).toHaveCount(0)
  await context.addCookies([{ name: 'userSpoilerLimit', value: '0', url: baseURL! }])
  await page.goto('/fr/timeline/parallel?chapter=420')
  await expect(viewer.locator('.screen h2')).toContainText('Avant le départ')
  await expect(viewer.locator('.cut')).toHaveCount(0)
  await expect(viewer).not.toContainText('Morena')
})
