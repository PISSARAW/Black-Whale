import { test, expect } from 'playwright/test'
import { readFile } from 'node:fs/promises'

const profile = '/fr/theories/creators/meryey-ae406ddcebd5'
const directory = '/fr/theories/community'

test('enters the gallery from the creators lounge with the selected chapter', async ({ page }) => {
  await page.goto('/fr/community?salon=creators&chapter=409', { waitUntil: 'domcontentloaded' })
  const entry = page.locator('.pane').getByRole('link', { name: 'Visiter la galerie 3D' })
  await expect(entry).toHaveAttribute('href', directory + '?chapter=409')
  await entry.click()
  await expect(page.locator('.exhibition')).toHaveAttribute('data-state', 'ready', {
    timeout: 35000,
  })
  await expect(page.locator('.ledger .trail')).toContainText('409')
  await expect(page.locator('.creator-hall')).toHaveCount(1)
})

test('keeps the WebGL gallery alive while walking between real creator profiles', async ({
  page,
}) => {
  await page.goto(profile, { waitUntil: 'domcontentloaded' })
  const hall = page.locator('.exhibition')
  await expect(hall).toHaveAttribute('data-state', 'ready', { timeout: 35000 })
  const canvas = hall.locator('canvas')
  await expect(canvas).toHaveAttribute('data-camera', /.+/)
  await canvas.evaluate((el) => el.setAttribute('data-session', 'same'))
  const initial = await canvas.getAttribute('data-camera')
  const frame = (await canvas.boundingBox())!
  await canvas.click({ position: { x: frame.width * 0.5, y: frame.height * 0.38 } })
  await expect.poll(async () => Number(await canvas.getAttribute('data-z'))).toBeLessThan(-5)
  await expect(canvas).not.toHaveAttribute('data-camera', initial!)
  const closeUp = await canvas.getAttribute('data-camera')
  const next = await hall.locator('nav button').nth(1).getAttribute('aria-label')
  await hall.getByRole('button', { name: 'Créateur suivant' }).click()
  await expect(page.locator('.ledger h1')).toHaveText(next!)
  await expect(canvas).toHaveAttribute('data-session', 'same')
  await expect(canvas).not.toHaveAttribute('data-camera', closeUp!)
  await expect.poll(async () => Number(await canvas.getAttribute('data-x'))).toBeLessThan(-2)
  await hall.getByRole('button', { name: 'Plan de la galerie' }).click()
  await expect(hall.locator('.marker')).toHaveCount(9)
  await hall.locator('.marker').first().click()
  await expect(page.locator('.ledger h1')).toHaveText('Meryey')
  await expect(page).toHaveURL(new RegExp(profile + '$'))
  await hall.getByRole('button', { name: 'Plein écran' }).click()
  await expect(hall).toHaveClass(/expanded/)
  await hall.getByRole('button', { name: 'Réduire', exact: true }).click()
  await expect(hall).not.toHaveClass(/expanded/)
  await canvas.focus()
  await page.keyboard.down('ArrowDown')
  try {
    const z = await canvas.getAttribute('data-z')
    await expect(canvas).not.toHaveAttribute('data-z', z!)
  } finally {
    await page.keyboard.up('ArrowDown')
  }
  await hall.getByLabel('Choisir une salle').selectOption({ index: 1 })
  await expect(hall.getByLabel('Choisir une salle')).toHaveValue('1')
  await expect(canvas).toHaveAttribute('data-session', 'same')
})

test('filters the directory, opens real sources, activity, comparisons and saved works', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(directory, { waitUntil: 'domcontentloaded' })
  const ledger = page.locator('.ledger')
  await expect(page.locator('.exhibition')).toHaveAttribute('data-state', 'ready', {
    timeout: 35000,
  })
  await ledger.getByLabel('Plateforme', { exact: true }).selectOption({ label: 'Reddit' })
  await ledger.getByRole('searchbox').fill('meryey')
  await expect(ledger.locator('.collection')).toHaveCount(1)
  await ledger.getByText('Ouvrir le profil', { exact: true }).click()
  await expect(page).toHaveURL(new RegExp(profile + '$'))
  await expect(ledger.locator('article')).toHaveCount(1)
  await ledger.getByRole('button', { name: /Projeter dans la galerie/ }).click()
  const canvas = page.locator('.exhibition canvas')
  await expect(canvas).toHaveAttribute('data-edition', /^bw-149\//)
  await expect(page.locator('.exhibition .reading')).toHaveText(
    await ledger.locator('article h2 a').innerText(),
  )
  await page.locator('.exhibition .current').click()
  await expect(canvas).toHaveAttribute('data-edition', '')
  await ledger.getByRole('button', { name: /Favori ·/ }).click()
  await ledger.getByText('Sources et arguments', { exact: true }).click()
  await expect(ledger.locator('.evidence a[href^="https://www.reddit.com/"]')).toBeVisible()
  await ledger.locator('.tabs').getByText('Activité').click()
  await expect(ledger.locator('#activity .months button')).toHaveCount(12)
  await ledger.locator('.months button:enabled').first().click()
  await expect(ledger.locator('#activity .collection')).toHaveCount(1)
  await ledger.locator('.tabs').getByText('Comparer').click()
  await expect(ledger.locator('.duo .person')).toHaveCount(2)
  const other = ledger.locator('.duo .person').last().locator('a')
  const name = await other.innerText()
  await ledger.locator('#compare select').first().selectOption({ index: 1 })
  await expect(other).not.toHaveText(name)
  await ledger.locator('.tabs').getByText('Profil et partage').click()
  await expect(ledger.locator('#share .share')).toHaveAttribute('open', '')
  await expect
    .poll(() => ledger.locator('#share img.card').evaluate((n: HTMLImageElement) => n.naturalWidth))
    .toBeGreaterThan(0)
  const downloading = page.waitForEvent('download')
  await ledger.getByText('Télécharger la carte', { exact: false }).click()
  const image = await readFile(await (await downloading).path())
  expect(image.subarray(1, 4).toString()).toBe('PNG')
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630])
  await page.goto(directory + '#favorites', { waitUntil: 'domcontentloaded' })
  await expect(ledger.locator('#favorites article')).toHaveCount(1)
  await ledger.locator('.tabs').getByText('Palmarès').click()
  await expect(ledger.locator('#ranking .podium a')).toHaveCount(3)
  await ledger.locator('.tabs').getByText('Vidéos').click()
  await expect(ledger.locator('#international article').first()).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1)
})

test('honours the reading limit and keeps profile navigation accessible without WebGL', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '409', url: baseURL! }])
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        if (type.startsWith('webgl')) return null
        return Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/theories/community?chapter=420', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.exhibition')).toHaveAttribute('data-state', 'fallback', {
    timeout: 30000,
  })
  await expect(page.locator('.ledger')).not.toContainText('RVANIME')
  await expect(page.locator('.spotlight a.primary')).toHaveAttribute('href', /chapter=409/)
  await page.locator('.spotlight a.primary').click()
  await expect(page.locator('.ledger article h2 a').first()).toHaveAttribute('href', /chapter=409/)
  await expect(page.locator('.ledger .trail')).toContainText('409')
  await expect(page.locator('.exhibition')).toHaveAttribute('data-state', 'fallback', {
    timeout: 25000,
  })
  const name = await page.locator('.ledger h1').innerText()
  await page.locator('.exhibition').getByRole('button', { name: 'Next creator' }).click()
  await expect(page.locator('.ledger h1')).not.toHaveText(name)
  await expect(page).toHaveURL(/chapter=409/)
})
