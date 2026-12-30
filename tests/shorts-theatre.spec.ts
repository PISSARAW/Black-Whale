import { expect, test, type Page } from 'playwright/test'

async function open(page: Page, url = '/fr/shorts') {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  const canvas = page.locator('.premiere canvas')
  await expect(canvas).toHaveAttribute('data-camera', /.+/, { timeout: 45000 })
  return canvas
}
async function standIn(page: Page) {
  const sources: string[] = []
  await page.route('https://www.youtube-nocookie.com/**', async (route) => {
    sources.push(route.request().url())
    await route.fulfill({
      contentType: 'text/html',
      body: `<button onclick="parent.postMessage(JSON.stringify({event:'onStateChange',info:0}),'*')">End</button>`,
    })
  })
  return sources
}

test('walks with a following camera, recentres and selects a real screen', async ({ page }) => {
  const sources = await standIn(page)
  const canvas = await open(page)
  const start = await canvas.getAttribute('data-camera')
  await page.locator('.explore').click()
  await expect(page.locator('.premiere')).toHaveAttribute('data-roaming', 'true')
  await page.keyboard.down('d')
  try {
    await expect(canvas).toHaveAttribute('data-walking', 'true')
    await expect(canvas).not.toHaveAttribute('data-camera', start!)
  } finally {
    await page.keyboard.up('d')
  }
  await page.locator('.reset-view').click()
  await expect(page.locator('.premiere')).toHaveAttribute('data-roaming', 'false')
  await page.getByRole('button', { name: 'Écran suivant' }).click()
  await expect(page.locator('.bill h2')).toContainText('Avant la Brigade')
  await expect(canvas).toHaveAttribute('data-screen', '2')
  await expect(canvas).toHaveAttribute('data-walking', 'false')
  await expect(page.locator('iframe')).toHaveCount(0)
  expect(sources).toHaveLength(0)
  const bounds = await canvas.boundingBox()
  await canvas.click({ position: { x: bounds!.width * 0.5, y: bounds!.height * 0.41 } })
  await expect(page.locator('.screening iframe')).toHaveAttribute(
    'src',
    /youtube-nocookie.com\/embed\/DZXB2rSB4_Y/,
  )
  await page.getByRole('button', { name: 'Retour à la salle' }).click()
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.getByRole('button', { name: 'Plein écran' }).click()
  await expect(page.locator('.premiere')).toHaveClass(/expanded/)
  await page.getByRole('button', { name: 'Réduire' }).click()
  await expect(page.locator('.premiere')).not.toHaveClass(/expanded/)
})

test('filters a collection, advances on end and keeps bookmarks across visits', async ({
  page,
}) => {
  await standIn(page)
  await open(page)
  await page.getByRole('button', { name: 'Programme', exact: true }).click()
  const panel = page.locator('.list-panel')
  await panel.getByRole('button', { name: 'Tour céleste' }).click()
  await expect(panel.locator('.ticket')).toHaveCount(3)
  await panel.locator('.ticket .title').first().click()
  const player = page.locator('.screening')
  const frame = player.locator('iframe')
  await expect(frame).toHaveAttribute('src', /x__jjaJnpuI/)
  await player.getByRole('button', { name: 'Ma liste' }).click()
  await page.frameLocator('.screening iframe').getByText('End').click()
  await expect(frame).toHaveAttribute('src', /P_GSI-AO1vk/)
  await player.getByRole('button', { name: 'Short suivant' }).click()
  await expect(frame).toHaveAttribute('src', /SPaczyNDEqs/)
  await player.getByRole('button', { name: 'Lecture continue' }).click()
  await expect(player.locator('.auto')).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('Escape')
  await expect(frame).toHaveCount(0)
  await open(page)
  await page.getByRole('button', { name: 'Ma liste', exact: true }).click()
  await expect(panel.locator('.ticket')).toHaveCount(1)
  await expect(panel.locator('.ticket')).toContainText('Le grand duel')
  await panel.getByRole('button', { name: 'Tous', exact: true }).click()
  await panel.getByRole('searchbox').fill('Borksen')
  await expect(panel.locator('.ticket')).toHaveCount(1)
  await expect(panel.locator('.ticket')).toContainText('Morena')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1)
})

test('respects chapter limits in the 2D fallback, including shared links', async ({
  context,
  page,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '350', url: baseURL! }])
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await standIn(page)
  await page.goto('/shorts?short=morenas-game', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.premiere')).toHaveAttribute('data-mode', 'fallback', {
    timeout: 45000,
  })
  await expect(page.locator('.bill h2')).toHaveText('Greed Island')
  await page.getByRole('button', { name: 'Browse', exact: true }).click()
  await expect(page.locator('.ticket')).toHaveCount(1)
  await expect(page.locator('.list-panel')).not.toContainText('Morena')
  await page.locator('.ticket .title').click()
  await expect(page.locator('.screening iframe')).toHaveAttribute('src', /khOpK6429B0/)
  await expect(page.getByRole('button', { name: 'Next Short' })).toHaveCount(0)
})
