import { test, expect, type Locator, type Page } from 'playwright/test'
import { bridgeFraming } from '../apps/web/src/routes/alerts/bridge/framing'

async function pickDeckThree(canvas: Locator, touch: boolean) {
  const { width, height, camera } = await canvas.evaluate((surface) => ({
    width: surface.clientWidth,
    height: surface.clientHeight,
    camera: surface.getAttribute('data-camera')!.split(',').map(Number),
  }))
  const { pitch, fov } = bridgeFraming(width / height)
  // Aim inside deck 3's front face, clear of the seams throughout the hologram's bobbing.
  const deck = { y: 2.12, z: 1.05 }
  const elevation = Math.atan2(deck.y - camera[1], camera[2] - deck.z) - pitch
  const focalLength = height / (2 * Math.tan((fov * Math.PI) / 360))
  const position = { x: width / 2, y: height / 2 - focalLength * Math.tan(elevation) }
  if (touch) await canvas.tap({ position })
  else await canvas.click({ position })
}

async function bridge(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/alerts', { waitUntil: 'domcontentloaded' })
  const main = page.locator('.hunter-alerts')
  await expect(main.locator('canvas')).toHaveAttribute('data-view', '-1', { timeout: 45000 })
  await main.locator('.bridge-toggle').click()
  const canvas = main.locator('canvas')
  await expect(canvas).toHaveAttribute('data-deck-count', '5', { timeout: 45000 })
  return { main, canvas }
}
test('walks with a following camera and operates the bridge screens', async ({
  page,
  isMobile,
}) => {
  const { main, canvas } = await bridge(page)
  const camera = await canvas.getAttribute('data-camera')
  await main.locator('.explore').click()
  await expect(main).toHaveAttribute('data-walk', 'true')
  await page.keyboard.down('d')
  try {
    await expect(canvas).toHaveAttribute('data-walking', 'true')
    await expect(canvas).not.toHaveAttribute('data-camera', camera!)
  } finally {
    await page.keyboard.up('d')
  }
  await main.locator('.explore').click()
  await expect(main).toHaveAttribute('data-walk', 'false')
  await expect(canvas).toHaveAttribute('data-camera', camera!)
  if (!isMobile) {
    const b = await canvas.boundingBox()
    await canvas.click({ position: { x: b!.width * 0.17, y: b!.height * 0.4 } })
    await expect(main.locator('.ledger h2')).toHaveText('Journal')
    await page.keyboard.press('Escape')
    await canvas.click({ position: { x: b!.width * 0.83, y: b!.height * 0.4 } })
    await expect(main.locator('.ledger h2')).toHaveText('Mes alertes')
    await page.keyboard.press('Escape')
  }
  await main.getByRole('button', { name: 'Plein écran' }).click()
  await expect(main).toHaveClass(/expanded/)
  await main.getByRole('button', { name: 'Réduire' }).click()
  await expect(main).not.toHaveClass(/expanded/)
})
test('creates a deck watch from the 3D projection, edits it and keeps delivery settings', async ({
  page,
  isMobile,
}) => {
  const { main, canvas } = await bridge(page)
  await pickDeckThree(canvas, isMobile)
  const filters = main.locator('.options')
  await expect(filters).toBeVisible()
  await expect(filters.locator('.levels button[aria-pressed=true]')).toHaveText('3')
  await expect(filters.locator('a')).toHaveAttribute('href', '/fr/ship?tier=tier-3')
  await filters.getByRole('checkbox').check()
  await filters.locator('input[type=text]').fill('Duel, bande-annonce')
  await main.locator('.create').click()
  await expect(main.locator('.rule-title')).toContainText('Pont 3')
  await expect(main.locator('.rule .flag')).toHaveAttribute('aria-pressed', 'true')
  await main.getByRole('button', { name: 'Modifier' }).click()
  await filters.locator('input[type=text]').fill('Bateau')
  await main.locator('.create').click()
  await expect(main.locator('.rule')).toHaveCount(1)
  await expect(main.locator('.rule')).toContainText('Bateau')
  await page.keyboard.press('Escape')
  await main.getByRole('button', { name: 'Notifications' }).click()
  await main.getByRole('radio').last().check()
  await main.locator('.delivery input[type=checkbox]').check()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(main.locator('.rule')).toContainText('Pont 3')
  await page.keyboard.press('Escape')
  await main.getByRole('button', { name: 'Notifications' }).click()
  await expect(main.getByRole('radio').last()).toBeChecked()
  await expect(main.locator('.delivery input[type=checkbox]')).toBeChecked()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1)
})
test('keeps rule creation and history usable without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...rest: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(get, this, [type, ...rest])
      },
    })
  })
  await page.goto('/alerts', { waitUntil: 'domcontentloaded' })
  const main = page.locator('.hunter-alerts')
  await expect(main).toHaveAttribute('data-mode', 'fallback', { timeout: 45000 })
  await main.locator('select').selectOption('chapter')
  await main.locator('.create').click()
  await expect(main.locator('article').first()).toBeVisible()
  await main.getByRole('button', { name: 'Delete' }).click()
  await expect(main.locator('article')).toHaveCount(0)
})

test('opens only unread matches from a lit deck and clears its signal after reading', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'black-whale.alerts.v1',
      JSON.stringify({ rules: [{ scope: 'chapter', query: '', read: [], paused: false }] }),
    )
  })
  await page.route('**/alerts/items', async (route) => {
    const items = [3, 4].map((deck) => ({
      kind: 'chapter',
      chapter: 390 + deck,
      title: 'Passage sur le pont ' + deck,
      path: '/chapter/' + deck,
      text: 'Rapport',
      token: String(deck).repeat(24),
    }))
    await route.fulfill({ json: { chapter: 405, items, offline: false } })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/alerts', { waitUntil: 'domcontentloaded' })
  const main = page.locator('.hunter-alerts')
  await expect(main.locator('article')).toHaveCount(2)
  await page.keyboard.press('Escape')
  await main.locator('.bridge-toggle').click()
  const canvas = main.locator('canvas')
  await expect(canvas).toHaveAttribute('data-deck-count', '5', { timeout: 45000 })
  await pickDeckThree(canvas, isMobile)
  await expect(main.locator('article')).toHaveCount(1)
  await expect(main.locator('article')).toContainText('pont 3')
  await main.getByRole('button', { name: 'Tout marquer comme lu' }).click()
  await expect(main.locator('article')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(main.locator('.dock .hot')).toHaveText('01')
})

test('dives from open water into a deck, follows a recorded walk and watches its passenger', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/alerts', { waitUntil: 'domcontentloaded' })
  const main = page.locator('.hunter-alerts')
  const canvas = main.locator('canvas')
  await expect(canvas).toHaveAttribute('data-view', '-1', { timeout: 45000 })
  await main.locator('.locator').click()
  await expect(main.locator('.buoy')).toHaveCount(5)
  await main.locator('.buoy').first().click()
  await expect(canvas).toHaveAttribute('data-view', '1')
  await main.locator('.topic input').fill('Kurapika')
  await expect(main.locator('.passenger')).toContainText('Kurapika')
  await main.locator('.follow').click()
  await expect(canvas).toHaveAttribute('data-camera', 'stop')
  await expect(canvas).toHaveAttribute('data-playing', 'false')
  await main.locator('.play-leg').click()
  await expect(canvas).toHaveAttribute('data-playing', 'true')
  const z = await canvas.getAttribute('data-camera-z')
  await expect(canvas).not.toHaveAttribute('data-camera-z', z!)
  await main.locator('.subscribe').click()
  await expect(main.locator('select')).toHaveValue('movement')
  await main.locator('.create').click()
  await expect(main.locator('.rule-title')).toContainText('Kurapika · Déplacements')
  await expect(main.locator('article').first()).toContainText('Kurapika')
  await expect(main.locator('article a').first()).toHaveAttribute(
    'href',
    /war\/movements.*follow=kurapika/,
  )
  await main.locator('article .visit').first().click()
  await expect(main.locator('.ledger')).toHaveCount(0)
  await expect(main.locator('.passenger')).toContainText('1014')
  await expect(canvas).toHaveAttribute('data-camera', 'stop')
})
test('keeps projected passengers and movement alerts under the server reading limit', async ({
  request,
  baseURL,
}) => {
  const options = { headers: { Cookie: 'userSpoilerLimit=359' } }
  const atlas = await request.get(baseURL + '/fr/alerts/atlas?chapter=420', options)
  expect(atlas.headers()['cache-control']).toContain('no-store')
  const data = await atlas.json()
  expect(data.chapter).toBe(359)
  expect(data.atlas.hits.length).toBeGreaterThan(0)
  for (const hit of data.atlas.hits) expect(hit.chapter).toBeLessThanOrEqual(359)
  const feed = await (await request.get(baseURL + '/fr/alerts/items', options)).json()
  expect(feed.items.some((i: { kind: string }) => i.kind === 'movement')).toBe(true)
  for (const item of feed.items) expect(item.chapter ?? 0).toBeLessThanOrEqual(359)
})
