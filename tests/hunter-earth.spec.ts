import { expect, test, type Locator, type Page } from 'playwright/test'

// Mobile WebKit has no mouse wheel. Exercise the globe's keyboard controls
// there, keeping native wheel input on desktop and the same final zoom.
async function zoomGlobe(
  page: Page,
  globe: Locator,
  { mobile, delta }: { mobile: boolean; delta: number },
) {
  if (mobile) {
    for (let i = 0; i < 5; i++) await globe.press(delta < 0 ? '+' : '-')
    return
  }
  const box = await globe.boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  for (let i = 0; i < (delta < 0 ? 5 : 4); i++) await page.mouse.wheel(0, delta)
}

for (const width of [390, 768, 1280]) {
  test('Hunter Earth navigation at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/earth')
    const panel = page.locator('.earth')
    await expect(panel.locator('canvas.ready')).toBeVisible()
    await panel.getByRole('searchbox').fill('Greed')
    await panel.getByRole('button', { name: /Greed Island/ }).click()
    await expect(panel.getByRole('heading', { name: 'Greed Island' })).toBeVisible()
    await panel.getByRole('button', { name: 'Flat map' }).click()
    await expect(panel.locator('.meter')).toContainText('Map')
    await panel.locator('canvas').press('Home')
    await expect(panel.locator('.meter')).toContainText('6.3')
    expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  })
}
test('Hunter Earth static fallback', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null })
  })
  await page.goto('/earth')
  await expect(page.locator('.earth svg')).toBeVisible()
  await expect(page.locator('.earth .meter')).toContainText('Static map')
})
test('Hunter Earth reaches York Shin in French and returns from the street', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/earth')
  const earth = page.locator('.earth')
  await expect(earth.locator('canvas.ready')).toBeVisible()
  await earth.getByRole('searchbox').fill('Yorknew')
  await earth.getByRole('button', { name: /York Shin/ }).click()
  const globe = earth.locator('.stage > canvas')
  await globe.press('+')
  await globe.press('+')
  await globe.press('+')
  await globe.press('+')
  await globe.press('+')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(earth.getByText(/York Shin · Rue · 0 m/)).toBeVisible()
  await earth.getByRole('button', { name: 'Survol 3D' }).click()
  await expect(earth.getByText(/York Shin · Survol/)).toBeVisible()
  await earth.getByRole('button', { name: 'Globe', exact: true }).click()
  await expect(earth.locator('.meter')).toContainText('22.0')
})
test('historical edition scopes the atlas and can be reset', async ({ page }) => {
  await page.goto('/fr/earth?chapter=39')
  const earth = page.locator('.earth')
  await expect(earth.locator('canvas.ready')).toBeVisible()
  await earth.getByRole('searchbox').fill('Yorknew')
  await expect(earth.getByText(/Aucun résultat/)).toBeVisible()
  await earth.getByRole('searchbox').press('Escape')
  await earth.getByRole('link', { name: /Restaurer/ }).click()
  await expect(page).toHaveURL(/\/fr\/earth$/)
  await earth.getByRole('searchbox').fill('Yorknew')
  await expect(earth.getByRole('button', { name: /York Shin/ })).toBeVisible()
})

test('continuous zoom reaches the street and reverses without a dialog', async ({
  page,
  isMobile,
}) => {
  // Includes both animated transitions on a software renderer.
  test.setTimeout(120_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (message) => {
    if (/shader error|VALIDATE_STATUS|WebGL: INVALID/i.test(message.text()))
      errors.push(message.text())
  })
  await page.goto('/earth?place=he-047')
  const panel = page.locator('.earth')
  const meter = panel.locator('.meter')
  await expect(meter).toHaveText(/31.3/)
  const globe = panel.locator('.stage > canvas')
  const before = await panel.locator('.descent canvas').elementHandle()
  await zoomGlobe(page, globe, { mobile: isMobile, delta: -220 })
  await expect(meter).toHaveText(/100.0/, { timeout: 20000 })
  await expect(panel.getByText(/Street · 0 m/)).toBeVisible()
  expect(errors).toEqual([])
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await before!.evaluate((el) => el.isConnected)).toBe(true)
  await zoomGlobe(page, globe, { mobile: isMobile, delta: 200 })
  await expect(meter).toHaveText(/Globe ×23.7/, { timeout: 20000 })
  expect(await before!.evaluate((el) => el.isConnected)).toBe(true)
})

test('the mobile descent also works without WebGL', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string, options?: unknown) {
        return type === 'webgl2' ? null : Reflect.apply(get, this, [type, options])
      },
    })
  })
  await page.goto('/earth?place=he-047')
  const panel = page.locator('.earth')
  await panel.getByRole('button', { name: /Explore simulated city/ }).click()
  await expect(panel.getByText(/Street · 0 m/)).toBeVisible()
  await expect(panel.getByText('Rendering unavailable')).toHaveCount(0)
  await panel.getByRole('button', { name: 'Globe', exact: true }).click()
  await expect(panel.locator('.meter')).toHaveText(/Globe ×22.0/)
})

test('free zoom reaches open water and returns without a dialog', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // The walker and globe are imported independently on mount.
  await page.goto('/earth', { waitUntil: 'networkidle' })
  const panel = page.locator('.earth'),
    globe = panel.locator('.stage > canvas')
  await expect(globe).toHaveClass(/ready/)
  for (let i = 0; i < 17; i++) await globe.press('+')
  await expect(panel.locator('.street small')).toHaveText(/Simulation · (Deck|Ground) · 0 m/)
  await panel.getByRole('button', { name: 'Globe', exact: true }).click()
  await expect(panel.locator('.meter')).toHaveText(/Globe ×22.0/)
})
// The island shore and Lukso forest have their own models, distinct from
// the town and village that used to stand in for the entire region.
for (const [place, zoom, street, source] of [
  ['Greed Island', '31.3', 'Greed Island · Rue', 'greed-island/shore'],
  [
    'Masadora',
    '35.0',
    'Greed Island · Masadora · Position hypothétique · Rue',
    'greed-island/masadora',
  ],
  [
    'Lukso',
    '28.0',
    'Lukso · Forêt · Position inconnue · Repère de simulation · Au sol',
    'tome-0/lukso',
  ],
  [
    'Village des Kurta',
    '27.0',
    'Village des Kurta · Position hypothétique · Au sol',
    'tome-0/village',
  ],
  [
    'Meteor City',
    '28.0',
    'Meteor City · Position inconnue · Repère de simulation · Rue',
    'meteor-city/quartier',
  ],
  [
    'Soufrabi',
    '35.0',
    'Greed Island · Soufrabi · Position hypothétique · Rue',
    'greed-island/soufrabi',
  ],
  [
    'Zaban',
    '27.0',
    'Zaban · Position inconnue · Repère de simulation · Au sol',
    'hunter-exam/zaban',
  ],
] as const) {
  test('descente depuis le globe · ' + place, async ({ page, isMobile }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/fr/earth')
    const panel = page.locator('.earth'),
      globe = panel.locator('.stage > canvas')
    await expect(globe).toHaveClass(/ready/)
    await panel.getByRole('searchbox').fill(place)
    await panel.getByRole('button', { name: place + ' ↗', exact: true }).click()
    const meter = panel.locator('.meter')
    await expect(meter).toHaveText('Globe ×' + zoom)
    await zoomGlobe(page, globe, { mobile: isMobile, delta: -230 })
    await expect(panel.locator('.street small')).toHaveText(street + ' · 0 m', { timeout: 20000 })
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(panel.locator('.street canvas')).toHaveAttribute('data-source', source)
    await expect(panel.getByText(/Rendu indisponible/)).toHaveCount(0)
    await zoomGlobe(page, globe, { mobile: isMobile, delta: 200 })
    await expect(meter).toHaveText(/Globe ×23.7/)
    expect(errors).toEqual([])
  })
}

for (const [id, title, level] of [
  ['he-014', 'Île de la Baleine', 'Au sol'],
  ['he-084', 'NGL', 'Au sol'],
  ['he-108', 'Arbre-Monde', 'Au sol'],
  ['he-115', 'Black Whale 1', 'Pont'],
  ['sector-hellbell', 'Hellbell', 'Au sol'],
] as const) {
  test('accès direct au sol · ' + id, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/fr/earth?place=' + id)
    const panel = page.locator('.earth')
    await expect(panel.locator('.card h2')).toContainText(title)
    await panel.getByRole('button', { name: /Descendre au sol/ }).click()
    await expect(panel.locator('.street small')).toContainText(level + ' · 0 m')
    await expect(panel.locator('.street small')).toContainText(title)
    await expect(panel.getByText('Rendu indisponible')).toHaveCount(0)
    await panel.getByRole('button', { name: 'Globe', exact: true }).click()
    await expect(panel.locator('.meter')).toHaveText(/Globe ×22.0/)
  })
}

for (const [id, room, source] of [
  ['115', '', 'voyage/black-whale'],
  ['114', '', 'tour/kakin-departure-festival'],
  ['116', '', 'tour/tier-1-princes-front-corridor-starboard'],
  ['117', '', 'tour/tier-2-screening-room'],
  ['045', '', 'hisoka-chrollo-master/arena'],
  ['131', '', 'tome-0/study'],
  ['060', 'auditorium', 'meteor-city/auditorium'],
] as const) {
  test('décor partagé et retour au globe · ' + source, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (/shader error|VALIDATE_STATUS|WebGL: INVALID/i.test(m.text())) errors.push(m.text())
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const path = '/fr/earth?place=he-' + id
    await page.goto(path)
    const panel = page.locator('.earth')
    await expect(panel.locator('.card h2')).toBeVisible()
    if (room)
      await panel
        .locator('.card')
        .getByRole('combobox', { name: 'Lieu d’arrivée' })
        .selectOption(room)
    const canvas = panel.locator('.street canvas.painted')
    await expect(canvas).toHaveAttribute('data-source', source, { timeout: 30000 })
    const element = await canvas.elementHandle()
    const globe = panel.locator('.stage > canvas')
    for (let i = 0; i < 6; i++) await globe.press('+')
    await expect(panel.locator('.street small')).toContainText('0 m')
    await expect(page).toHaveURL(new RegExp('place=he-' + id + '$'))
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await panel.getByRole('button', { name: 'Globe', exact: true }).click()
    await expect(panel.locator('.meter')).toHaveText(/Globe ×22.0/)
    expect(await element!.evaluate((el) => el.isConnected)).toBe(true)
    expect(errors).toEqual([])
  })
}

test('Black Whale · de la coque à la chambre 1001 et au pont inférieur', async ({ page }) => {
  // Two deck crossings plus the first render of the hull and the suite.
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 1060, height: 690 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/earth?place=he-115')
  const panel = page.locator('.earth')
  const canvas = panel.locator('.street canvas.painted')
  await expect(canvas).toHaveAttribute('data-source', 'voyage/black-whale', { timeout: 30000 })
  const ref = await canvas.elementHandle()
  await expect(
    panel.locator('.card').getByRole('combobox', { name: 'Lieu d’arrivée' }),
  ).toHaveCount(0)
  const globe = panel.locator('.stage > canvas')
  const meter = panel.locator('.meter')
  await expect(meter).toHaveText('Globe ×27.0')
  await globe.press('+')
  await expect(meter).toHaveText('Globe ×36.0')
  await globe.press('+')
  await expect(meter).toHaveText(/×48\.0/)
  await expect(panel.locator('.street small')).toContainText('Survol · 260 m')
  await page.mouse.click(540, 370)
  await expect(panel.locator('.meter')).toHaveText(/×54.0/)
  await expect
    .poll(
      async () => {
        await page.mouse.move(690, 210)
        await page.mouse.move(695, 210)
        return (await panel.locator('.hover').allTextContents()).join('')
      },
      { timeout: 25000 },
    )
    .toContain('1001')
  await page.mouse.click(695, 210)
  const suite = 'tour/tier-1-royal-residential-sector-room-1001'
  await expect(canvas).toHaveAttribute('data-source', suite + '-entrance')
  await page.keyboard.press('e')
  await expect(canvas).toHaveAttribute('data-source', suite)
  await page.keyboard.press('PageDown')
  await expect(canvas).toHaveAttribute('data-source', 'stairs/tier-1/tier-2')
  await page.keyboard.press('e')
  await expect(panel.locator('footer')).toContainText('Marche automatique')
  await page.keyboard.press('e')
  await expect(panel.locator('footer')).toContainText('Pause')
  await expect(canvas).toHaveAttribute('data-source', /^tour\/tier-2-/, { timeout: 25000 })
  await page.keyboard.press('PageUp')
  await expect(canvas).toHaveAttribute('data-source', 'stairs/tier-2/tier-1')
  await expect(canvas).toHaveAttribute('data-source', suite, { timeout: 25000 })
  expect(await ref!.evaluate((el) => el.isConnected)).toBe(true)
  await expect(page).toHaveURL(/place=he-115$/)
})

test('York Shin restores manual weather and interrupts the flyover at the globe', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/fr/earth?place=he-047')
  const panel = page.locator('.earth')
  await expect(panel.locator('.meter')).toHaveText(/31.3/)
  const globe = panel.locator('.stage > canvas')
  for (let i = 0; i < 5; i++) await globe.press('+')
  await expect(panel.getByText(/York Shin · Rue · 0 m/)).toBeVisible({ timeout: 20000 })
  const cycle = panel.getByRole('button', { name: 'Cycle météo' })
  await cycle.click()
  await expect(cycle).toHaveAttribute('aria-pressed', 'true')
  await panel.getByRole('button', { name: 'Nuit', exact: true }).click()
  await expect(cycle).toHaveAttribute('aria-pressed', 'false')
  await panel.getByRole('button', { name: 'Survol 3D' }).click()
  await expect(panel.getByText(/York Shin · Survol/)).toBeVisible()
  await panel.getByRole('button', { name: 'Globe', exact: true }).click()
  await expect(panel.locator('.meter')).toHaveText(/Globe ×22.0/)
})
