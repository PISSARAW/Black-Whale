import { test, expect } from 'playwright/test'
test('My Maps edits, saves, copies and gates a multi-deck plan', async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(150000)
  await page.setViewportSize({ width: 1320, height: 840 })
  await page.goto('/fr/my-maps?tier=tier-3')
  const main = page.locator('.my-maps')
  const button = (name: string) => main.getByRole('button', { name, exact: true })
  await expect(button('3A')).toHaveAttribute('aria-pressed', 'true', { timeout: 60000 })
  await main.getByLabel('Nom de la carte').fill('Patrouille')
  await button('Placer un repère').click({ position: { x: 240, y: 168 } })
  await main.getByPlaceholder('Nom du repère').fill('Départ')
  await main.getByLabel('Notes').fill('Rencontre 鯨')
  await button('Placer un repère').click({ position: { x: 430, y: 196 } })
  await expect(main.locator('line[stroke-dasharray="9 6"]')).toHaveCount(1)
  await button('Monter').click()
  await button('Déplacer').click()
  await button('2').first().click()
  await button('Placer un repère').click({ position: { x: 320, y: 202 } })
  await expect(main.locator('li')).toHaveCount(2)
  await button('Enregistrer').click()
  await page.reload()
  await button('Mes cartes').click({ timeout: 30000 })
  await button('Patrouille').click({ timeout: 30000 })
  await expect(button('2').first()).toHaveAttribute('aria-pressed', 'true')
  await button('Partager').click()
  await page.screenshot({ path: '/tmp/mt-desktop.png' })
  const url = await main.getByLabel('URL').inputValue()
  expect(url).toContain('/fr/my-maps#map2=')
  await page.setViewportSize({ width: 375, height: 820 })
  await page.goto(url)
  await expect(main.getByText(/Copie partagée/)).toBeVisible()
  await main.locator('li button').last().click()
  await expect(main.locator('.info p')).toHaveText('Rencontre 鯨')
  await expect(main.getByLabel('Notes')).toHaveCount(0)
  await expect(button('Placer un repère')).toHaveCount(0)
  await page.screenshot({ path: '/tmp/mt-mobile.png' })
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(375)
  await button('Créer ma copie').click()
  await expect(main.getByLabel('Nom de la carte')).toHaveValue('Patrouille')
  await button('Mes cartes').click()
  await expect(button('Patrouille')).toHaveCount(2)
  await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  await page.goto(url)
  await page.reload()
  await expect(main.getByText(/Carte masquée/)).toBeVisible()
  await expect(main).not.toContainText('Départ')
  await expect(main).not.toContainText('Patrouille')
})

test('search adds rooms, history restores a crossing and a link can omit notes', async ({
  page,
  hasTouch,
}) => {
  test.setTimeout(120000)
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  const button = (name: string) => main.getByRole('button', { name, exact: true })
  const search = main.getByRole('combobox', { name: /Rechercher/ })
  await search.fill('ministere justice')
  await main.getByRole('option', { name: /Ministère de la Justice/ }).click()
  await expect(button('2')).toHaveAttribute('aria-pressed', 'true')
  await expect(main.getByPlaceholder('Nom du repère')).toHaveValue('Ministère de la Justice')
  await main.getByLabel('Notes').fill('Ne pas publier')
  await button('Déplacer').click()
  await button('3A').click()
  const surface = button('Placer un repère')
  if (hasTouch) await surface.tap()
  else await surface.click()
  await expect(button('Annuler le déplacement')).toHaveCount(0)
  await expect(main.locator('.stops li')).toHaveCount(1)
  await button('Annuler').click()
  await expect(button('2')).toHaveAttribute('aria-pressed', 'true')
  await expect(main.locator('.pin')).toHaveCount(1)
  await button('Rétablir').click()
  await expect(button('3A')).toHaveAttribute('aria-pressed', 'true')
  await button('Partager').click()
  const url = main.getByLabel('URL')
  const original = await url.inputValue()
  await main.getByRole('checkbox', { name: 'Inclure les notes des repères' }).uncheck()
  const redacted = await url.inputValue()
  expect(redacted).not.toBe(original)
  const data = JSON.parse(Buffer.from(redacted.split('#map2=')[1], 'base64url').toString('utf8'))
  expect(data.layers[0].pins[0]).toMatchObject({
    label: 'Ministère de la Justice',
    deck: 'tier-3',
    note: '',
  })
  await page.keyboard.press('Escape')
  await expect(main.locator('dialog')).toHaveCount(0)
  await expect(main.getByLabel('Notes', { exact: true })).toHaveValue('Ne pas publier')
})

test('dragging a pin edits it once and dragging the chart never drops a pin', async ({ page }) => {
  test.setTimeout(120000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1366, height: 840 })
  await page.goto('/fr/my-maps?tier=tier-2')
  const main = page.locator('.map-studio')
  const chart = main.locator('.surface')
  await chart.click({ position: { x: 300, y: 210 } })
  const pin = main.locator('.pin')
  const before = await pin.boundingBox()
  const drag = async (x: number, y: number) => {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 90, y + 32, { steps: 10 })
    await page.mouse.up()
  }
  await drag(before!.x + 20, before!.y + 20)
  await expect(pin).toHaveCount(1)
  await expect.poll(async () => (await pin.boundingBox())!.x - before!.x).toBeCloseTo(90, 0)
  await main.getByRole('button', { name: 'Annuler', exact: true }).click()
  await expect.poll(async () => (await pin.boundingBox())!.x).toBeCloseTo(before!.x, 0)
  await main.getByRole('button', { name: 'Zoom +', exact: true }).click()
  const view = await main.locator('.viewport').boundingBox()
  const start = (await chart.boundingBox())!.x
  await drag(view!.x + view!.width / 2, view!.y + view!.height / 2)
  await expect(pin).toHaveCount(1)
  await expect.poll(async () => (await chart.boundingBox())!.x).toBeGreaterThan(start + 60)
  await main.getByRole('button', { name: 'Recentrer le pont' }).click()
  await expect(main.locator('.percentage')).toHaveText('100%')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(main.locator('.landmark').first()).toBeVisible()
  await page.setViewportSize({ width: 1366, height: 840 })
  // WebKit's boundingBox() can return the SVG origin for text. Measure both visible labels together.
  const labelGap = () =>
    main.locator('#tier-2-zones text:visible').evaluateAll((texts) => {
      const [hall, gate] = ['Couloir arrière', 'Route C'].map((name) => {
        const matches = texts.filter((text) => text.textContent === name)
        return matches.length === 1 ? matches[0].getBoundingClientRect() : undefined
      })
      return hall && gate ? gate.left - hall.right : -1
    })
  await expect.poll(labelGap).toBeGreaterThan(0)
})

test('small screens keep deck selection, search and the editor usable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  await expect(main.locator('.landmark').first()).toBeVisible({ timeout: 40000 })
  const search = main.getByRole('combobox', { name: /Rechercher/ })
  await search.fill('hopital')
  await search.press('Enter')
  await expect(main.getByPlaceholder('Nom du repère')).toHaveValue('Hôpital central')
  await expect(main.getByRole('button', { name: '3A', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(main.locator('.pin')).toBeInViewport()
  await expect(main.getByLabel('Notes')).toBeInViewport()
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(360)
})

test('Ship routing, independent layers, drawing history and autosave', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 840 })
  await page.goto('/fr/my-maps?tier=tier-2')
  const main = page.locator('.map-studio')
  const btn = (name: string) => main.getByRole('button', { name, exact: true })
  await main.getByLabel('Nom de la carte').fill('Patrouille du pont 2')
  await btn('Itinéraire Ship').click()
  const search = main.getByRole('combobox', { name: /Rechercher/ })
  for (const name of ['projection', 'ministère de la justice']) {
    await search.fill(name)
    await search.press('Enter')
  }
  await btn('Terminé').click()
  await expect(main.locator('.measure')).toContainText('129 m')
  await expect(main.locator('.measure')).toContainText('Couloir principal')
  await expect(main.locator('.passage')).toHaveCount(2)
  await btn('Ajouter un calque').click()
  await main.getByLabel('Nom du calque').fill('Risques')
  await btn('Danger').click()
  await btn('Couleur 3').click()
  await btn('Terminé').click()
  await btn('Zone').click()
  const surface = main.locator('.surface')
  for (const [x, y] of [
    [250, 200],
    [360, 200],
    [360, 265],
  ])
    await surface.click({ position: { x, y } })
  await btn('Terminer').click()
  await main.getByLabel('Nom du dessin').fill('Secteur interdit')
  const vertex = btn('Sommet 1')
  const start = (await vertex.boundingBox())!
  const shape = main.locator('.connections polygon')
  const path = await shape.getAttribute('points')
  await page.mouse.move(start.x + 13, start.y + 13)
  await page.mouse.down()
  await page.mouse.move(start.x + 42, start.y + 13, { steps: 5 })
  await page.mouse.up()
  await expect(shape).not.toHaveAttribute('points', path!)
  await btn('Annuler').click()
  await expect(shape).toHaveAttribute('points', path!)
  await btn('Terminé').click()
  const zones = main.locator('.connections polygon')
  await expect(zones).toHaveCount(1)
  await btn('Masquer Risques').click()
  await expect(zones).toHaveCount(0)
  await expect(main.locator('.passage')).toHaveCount(2)
  await btn('Annuler').click()
  await expect(zones).toHaveCount(1)
  await expect(main.getByText('Enregistrée', { exact: true })).toBeVisible()
  await page.reload()
  await btn('Mes cartes').click()
  await main.getByLabel('Rechercher une carte').fill('patrouille')
  await btn('Patrouille du pont 2').click()
  await expect(main.locator('.passage')).toHaveCount(2)
  await expect(zones).toHaveCount(1)
  await btn('Panneau de la carte').click()
  await expect(main.locator('.itinerary')).toBeHidden()
})

test('JSON import previews a legacy map and export includes layered data', async ({ page }) => {
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  const btn = (name: string) => main.getByRole('button', { name, exact: true })
  await btn('Mes cartes').click()
  const file = main.locator('input[type=file]')
  const upload = (value: unknown) =>
    file.setInputFiles({
      name: 'plan.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(value)),
    })
  await upload({ name: 'Cassée', layers: [] })
  await expect(main.getByRole('alert')).toContainText('Fichier invalide')
  await upload({ name: 'Ancienne carte', chapter: 359, pins: [], route: true })
  await expect(main.getByText('Copie partagée')).toBeVisible()
  await btn('Créer ma copie').click()
  await main.locator('.map-actions summary').click()
  const downloading = page.waitForEvent('download')
  await btn('Exporter en JSON').click()
  const download = await downloading
  const stream = await download.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(chunk)
  expect(JSON.parse(Buffer.concat(chunks).toString())).toMatchObject({
    name: 'Ancienne carte',
    layers: [{ mode: 'direct' }],
  })
})

test('mobile drawer resizes without horizontal overflow or placing pins', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.goto('/fr/my-maps?tier=tier-2')
  const main = page.locator('.map-studio')
  const grip = main.getByRole('button', { name: 'Redimensionner le panneau' })
  await expect(grip).toBeVisible({ timeout: 40000 })
  const workspace = main.locator('.workspace')
  const box = (await grip.boundingBox())!
  await page.mouse.move(160, box.y + 10)
  await page.mouse.down()
  await page.mouse.move(160, box.y + 100, { steps: 5 })
  await page.mouse.up()
  await expect(workspace).toHaveAttribute('data-sheet', 'small')
  await grip.click()
  await expect(workspace).toHaveAttribute('data-sheet', 'medium')
  await grip.click()
  await expect(workspace).toHaveAttribute('data-sheet', 'large')
  await expect(main.locator('.pin')).toHaveCount(0)
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(320)
})

test('view mode is transient, and capped readers do not receive the Ship graph', async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  const btn = (name: string) => main.getByRole('button', { name, exact: true })
  const search = main.getByRole('combobox', { name: /Rechercher/ })
  await search.fill('projection')
  await search.press('Enter')
  await btn('Étoile').click()
  await btn('Terminé').click()
  await main.locator('.map-actions summary').click()
  await btn('Consulter').click()
  await expect(main.locator('.pin .waypoint svg')).toHaveCount(1)
  await btn('Masquer Calque 1').click()
  await expect(main.locator('.pin')).toHaveCount(0)
  await btn('Modifier').click()
  await expect(main.locator('.pin')).toHaveCount(1)
  await btn('Enregistrer').click()
  await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  const response = await page.reload()
  expect(await response!.text()).not.toContain('tier-2-screening-room')
  await expect(btn('Itinéraire Ship')).toBeDisabled()
  await btn('Mes cartes').click()
  await expect(main.locator('.entry')).toHaveCount(0)
})

test('narrative cards, filters, table and selective sharing protect the hidden layer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 840 })
  await page.goto('/fr/my-maps?tier=tier-2')
  const main = page.locator('.map-studio')
  const btn = (name: string) => main.getByRole('button', { name, exact: true })
  await main.getByLabel('Nom de la carte').fill('Enquête')
  await btn('Placer un repère').click({ position: { x: 350, y: 230 } })
  await main.locator('.edit-pin summary').click()
  const story = main.locator('.edit-pin details')
  await story.getByLabel('Personnage').selectOption('kurapika')
  await story.getByLabel('Faction').selectOption('prince-woble')
  await story.getByLabel('Statut').selectOption('theory')
  await story.getByLabel('Source').fill('Tome 35')
  await expect(story.locator('.identity a')).toHaveText('Kurapika')
  await btn('Terminé').click()
  await btn('Tableau').click()
  await main.getByRole('dialog').getByLabel('Notes 1').fill('Relire le chapitre')
  await btn('Fermer').click()
  await main.locator('.tools-row summary').click()
  await main.getByLabel('Filtrer par statut').selectOption('confirmed')
  await expect(main.locator('.pin')).toHaveCount(0)
  await btn('Réinitialiser les filtres').click()
  await expect(main.locator('.pin')).toHaveCount(1)
  await btn('Ajouter un calque').click()
  await main.getByLabel('Nom du calque').fill('Privé')
  await btn('Terminé').click()
  await btn('Placer un repère').click({ position: { x: 495, y: 270 } })
  await main.getByPlaceholder('Nom du repère').fill('Information cachée')
  await btn('Terminé').click()
  await btn('Masquer Privé').click()
  await btn('Partager').click()
  const url = await main.getByLabel('URL').inputValue()
  const raw = Buffer.from(url.split('#map2=')[1], 'base64url').toString('utf8')
  expect(raw).not.toContain('Privé')
  expect(raw).not.toContain('Information cachée')
  expect(JSON.parse(raw).layers[0].pins[0]).toMatchObject({
    character: 'kurapika',
    faction: 'prince-woble',
    status: 'theory',
    source: 'Tome 35',
    note: 'Relire le chapitre',
  })
  await main.getByLabel('Privé (masqué)').check()
  expect(await main.getByLabel('URL').inputValue()).not.toBe(url)
})
test('dragging between layers, context menu and multiple selection', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 840 })
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  const btn = (name: string) => main.getByRole('button', { name, exact: true })
  await btn('Ajouter un calque').click()
  await main.getByLabel('Nom du calque').fill('Archives')
  await btn('Terminé').click()
  await btn('Placer un repère').click({ position: { x: 300, y: 260 } })
  await main.getByPlaceholder('Nom du repère').fill('Rencontre')
  await btn('Terminé').click()
  await main.locator('.stops button').first().dragTo(main.locator('.choose').first())
  await expect(main.locator('.layer.current')).toContainText('Calque 1')
  await main.locator('.pin').click({ button: 'right' })
  await btn('Dupliquer la sélection').click()
  await expect(main.locator('.pin')).toHaveCount(2)
  await btn('Terminé').click()
  await btn('Sélection').click()
  await main.locator('.stops button').first().click()
  await main.locator('.stops button').last().click()
  await btn('2 · Actions').click()
  await btn('Archives').click()
  await expect(main.locator('.layer.current')).toContainText('Archives')
  await expect(main.locator('.stops li')).toHaveCount(2)
  await btn('Terminé').click()
  await main.locator('.choose').last().dragTo(main.locator('.choose').first())
  await expect(main.locator('.choose').first()).toContainText('Archives')
})
test('local history, resume, favourites, presentation and downloads', async ({ page }) => {
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  const btn = (name: string) => main.getByRole('button', { name, exact: true })
  const title = main.getByLabel('Nom de la carte', { exact: true })
  await title.fill('Initiale')
  await btn('Enregistrer').click()
  await title.fill('Corrigée')
  await btn('Enregistrer').click()
  await page.reload()
  await expect(title).toHaveValue('Corrigée')
  await btn('Mes cartes').click()
  await btn('Favori · Corrigée').click()
  await expect(btn('Favori · Corrigée')).toHaveAttribute('aria-pressed', 'true')
  await btn('Historique · Corrigée').click()
  page.once('dialog', (d) => d.accept())
  await main.locator('.history-list button').filter({ hasText: 'Initiale' }).first().click()
  await expect(title).toHaveValue('Initiale')
  await main.locator('.map-actions summary').click()
  await btn('Présenter en plein écran').click()
  await expect(main.locator('.itinerary')).toBeHidden()
  await btn('Quitter').click()
  await expect(main.locator('.itinerary')).toBeVisible()
  await main.locator('.surface').click()
  await btn('Terminé').click()
  for (const ext of ['PNG', 'PDF', 'CSV']) {
    await main.locator('.map-actions summary').click()
    const downloaded = page.waitForEvent('download')
    await btn('Exporter en ' + ext).click()
    const file = await downloaded
    expect(file.suggestedFilename()).toMatch(new RegExp(ext + '$', 'i'))
    const stream = await file.createReadStream()
    const chunks: Buffer[] = []
    for await (const chunk of stream) chunks.push(chunk)
    const data = Buffer.concat(chunks)
    if (ext === 'PNG') {
      // The centre marker must remain in the middle of the exported deck,
      // not offset by the editor's viewport or logical CSS insets.
      const gold = await page.evaluate(async (encoded) => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + encoded
        await image.decode()
        const ctx = document.createElement('canvas').getContext('2d')!
        ctx.drawImage(image, 1010, 700, 60, 60, 0, 0, 60, 60)
        const pixels = ctx.getImageData(0, 0, 60, 60).data
        let count = 0
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i] > 230 && pixels[i + 1] > 180 && pixels[i + 2] < 130) count++
        }
        return count
      }, data.toString('base64'))
      expect(gold).toBeGreaterThan(300)
    }
    if (ext === 'CSV') expect(data.toString()).toContain('deck,x,y')
    else {
      expect(data.length).toBeGreaterThan(10000)
      expect(data.subarray(0, 5).toString('ascii')).toContain(ext === 'PDF' ? '%PDF' : 'PNG')
    }
  }
})

test('CSV import and chapter-limited copies preserve the complete local original', async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  const btn = (name: string) => main.getByRole('button', { name, exact: true })
  await btn('Mes cartes').click()
  await main.locator('input[type=file]').setInputFiles({
    name: 'Passages.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'deck;x;y;label;chapter;mapChapter\n2;300;300;Entrée;359;359\n2;700;300;Secret;410;359',
    ),
  })
  await expect(main.locator('.pin')).toHaveCount(2)
  await btn('Créer ma copie').click()
  await btn('Enregistrer').click()
  await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  await page.reload()
  await expect(main.locator('.pin')).toHaveCount(1)
  await expect(main).not.toContainText('Secret')
  await btn('Mes cartes').click()
  await expect(btn('Historique · Passages')).toBeDisabled()
  await btn('Fermer').click()
  await btn('Partager').click()
  const url = await main.getByLabel('URL').inputValue()
  expect(Buffer.from(url.split('#map2=')[1], 'base64url').toString('utf8')).not.toContain('Secret')
  await btn('Fermer').click()
  await btn('Créer ma copie').click()
  await context.addCookies([{ name: 'userSpoilerLimit', value: '420', url: baseURL! }])
  await page.reload()
  await btn('Mes cartes').click()
  await expect(btn('Passages')).toHaveCount(2)
  await btn('Passages').last().click()
  await expect(main.locator('.pin')).toHaveCount(2)
})

test('touch release after a long press leaves the pin actions open', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Touch input via Chrome DevTools Protocol')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  await main.locator('.surface').click()
  await main.getByRole('button', { name: 'Terminé', exact: true }).click()
  const touch = await page.context().newCDPSession(page)
  await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true })
  const pin = main.locator('.pin')
  await pin.hover({ trial: true })
  const box = (await pin.boundingBox())!
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
  })
  const duplicate = main.getByRole('button', { name: 'Dupliquer la sélection' })
  await expect(duplicate).toBeVisible()
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await duplicate.click()
  await expect(pin).toHaveCount(2)
})
