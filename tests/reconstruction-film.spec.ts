import { stat } from 'node:fs/promises'
import { expect, test, type Page } from 'playwright/test'

function button(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true })
}

async function readyScene(page: Page) {
  await expect(page).toHaveURL((url) => url.searchParams.has('event'))
  await expect(page.locator('.tour-stage canvas')).toBeVisible()
  await expect(page.locator('.tour-stage .loading')).toHaveCount(0)
}

const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const messages: string[] = []
  errors.set(page, messages)
  page.on('pageerror', (e) => messages.push(e.message))
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      /THREE.WebGLProgram|Shader Error|VALIDATE_STATUS/.test(message.text())
    )
      messages.push(message.text())
  })
  await page.goto('/fr/reconstruction')
  await readyScene(page)
})
test.afterEach(({ page }) => {
  expect(errors.get(page)).toEqual([])
})

test('pins the cast across events and compares a local move without altering the story', async ({
  page,
}) => {
  await button(page, 'Multivue').click()
  const feeds = page.locator('.views .feed')
  await expect(feeds).toHaveCount(4)
  await button(page, 'Caméras').click()
  await button(page, '2 vues').click()
  await expect(feeds).toHaveCount(2)
  await page.keyboard.press('Escape')
  const cast = new URL(page.url()).searchParams.get('cast')
  expect(cast?.split(',')).toHaveLength(2)
  await page.locator('.controls > button').nth(2).click()
  await expect(page.locator('.event-count')).toContainText('002')
  expect(new URL(page.url()).searchParams.get('cast')).toEqual(cast)
  await button(page, 'Et si…').click()
  const original = await page.getByRole('dialog').getByRole('combobox').first().inputValue()
  await button(page, 'Comparer les deux scènes').click()
  await expect(feeds.first()).toContainText('Récit original')
  await expect(feeds.last()).toContainText('Hypothèse locale')
  await button(page, 'Retour à la scène ×').click()
  await button(page, 'Et si…').click()
  await expect(page.getByRole('dialog').getByRole('combobox').first()).toHaveValue(original)
})

test('restores a shared cut, then keeps the viewer’s local changes on reload', async ({ page }) => {
  await button(page, 'Montage').click()
  await button(page, '+ Ajouter le plan').click()
  await page.keyboard.press('Escape')
  await button(page, 'Agrandir la carte').click()
  await button(page, 'Montage').click()
  await button(page, 'Angle de fin').click()
  await expect(button(page, 'Effacer le travelling')).toBeVisible()
  await button(page, 'Copier le lien').click()
  const url = await page.locator('input[readonly]').inputValue()
  expect(url).toContain('#cut=')
  await page.goto(url)
  await readyScene(page)
  await expect(page.locator('.controls .exit')).toContainText('1/1')
  await page.reload()
  await readyScene(page)
  await expect(page.locator('.controls .exit')).toContainText('1/1')
  await button(page, 'Montage').click()
  await button(page, 'Remplacer mon montage local').click()
  await expect(page).toHaveURL((url) => !url.hash)
  await button(page, '+ Ajouter le plan').click()
  await expect(page.locator('.shot')).toHaveCount(2)
  await page.reload()
  await readyScene(page)
  await button(page, 'Montage').click()
  await expect(page.locator('.shot')).toHaveCount(2)
  await button(page, 'Lire le montage').click()
  await expect(page.locator('.controls .exit')).toContainText('1/2')
  const cursor = page.getByRole('slider', { name: 'Position dans le montage' })
  await expect(cursor).toHaveAttribute('max', '8')
  await cursor.press('End')
  await expect(page.locator('.controls .exit')).toContainText('2/2')
  await button(page, 'Plan précédent').click()
  await expect(page.locator('.controls .exit')).toContainText('1/2')
})

test('plays a bounded loop in reverse and opens causal evidence', async ({ page }) => {
  await button(page, 'Origines et conséquences').click()
  await expect(page.getByRole('dialog')).toContainText('Conséquences')
  await page.keyboard.press('Escape')
  await button(page, 'Plage de lecture').click()
  const panel = page.getByRole('dialog')
  await panel.getByRole('combobox').last().selectOption({ index: 1 })
  await panel.getByRole('checkbox').check()
  await page.keyboard.press('Escape')
  await page.getByRole('combobox', { name: 'Vitesse de lecture' }).selectOption({ label: '4×' })
  await button(page, 'Lecture inversée').click()
  await expect(page.locator('.event-count')).toContainText('002')
  await page.locator('.controls .play').click()
  await expect(button(page, 'Lecture en boucle')).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL(
    (url) => url.searchParams.get('reverse') === '1' && url.searchParams.get('loop') === '1',
  )
})

test('restricts a mobile first-person replay to the observer and restores canon', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (let i = 0; i < 4; i++) await button(page, 'Événement suivant').click()
  await button(page, 'Caméras').click()
  const select = page.locator('.film-panel select').first()
  const label = (await select.locator('option').allTextContents()).find((s) => s.includes('Bill'))
  await select.selectOption({ label: label! })
  await button(page, 'Première personne').click()
  await expect(page).toHaveURL(
    (url) => url.searchParams.get('camera') === 'eyes' && !!url.searchParams.get('observer'),
  )
  await expect(page.locator('.legend')).toContainText('Bill')
  await expect(page.locator('.event-strip strong')).toHaveText('Bill')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.locator('.workspace-actions').getByRole('button', { name: 'Chronologie' }).click()
  await expect(page.getByRole('dialog')).toContainText('Séquence')
  await page.keyboard.press('Escape')
  await page.getByRole('combobox', { name: 'Point de vue' }).selectOption('canon')
  await expect(page).toHaveURL((url) => !url.searchParams.has('observer'))
})

test('replans a journey, keeps the original story and follows the escort on mobile', async ({
  page,
  isMobile,
}) => {
  // First check the full route strip, then follow the escort on a phone below.
  await page.setViewportSize({ width: 1024, height: 768 })
  const event = new URL(page.url()).searchParams.get('event')
  await button(page, 'Et si…').click()
  const panel = page.getByRole('dialog')
  const estimate = panel.locator('.summary')
  const normal = await estimate.innerText()
  await panel.getByRole('combobox', { name: 'Allure' }).selectOption('brisk')
  await expect(estimate).not.toHaveText(normal)
  const escort = panel.getByRole('combobox', { name: 'Accompagnement' })
  await escort.selectOption({ index: 1 })
  const name = await escort.locator('option:checked').innerText()
  const gate = panel.getByRole('combobox', { name: 'Passage fermé' })
  await gate.selectOption({ index: 1 })
  await expect(panel).toContainText('Aucun trajet continu')
  await expect(button(page, 'Comparer les deux scènes')).toHaveCount(0)
  await gate.selectOption({ index: 0 })
  await button(page, 'Comparer les deux scènes').click()
  const trip = page.getByRole('slider', { name: 'Position dans le trajet' })
  await expect(trip).toHaveValue('0')
  const next = button(page, 'Étape suivante')
  if (isMobile) await next.tap()
  else await next.click()
  await expect(trip).not.toHaveValue('0')
  const step = page.locator('.views .feed').last().locator('.legend small').first()
  await expect(step).toBeVisible()
  await expect(step).toHaveText(/^2\/\d+ · Arrivée dans /)
  await expect(page.locator('.views .feed').last()).toContainText(name)
  // The compact layout replaces individual route buttons with the journey slider.
  if (isMobile) await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('.route .here')).toHaveAccessibleName(/^Étape 2 ·/)
  const arrival = button(page, 'Arrivée')
  await expect(arrival).toBeInViewport({ ratio: 1 })
  if (isMobile) await arrival.tap()
  else await arrival.click()
  await expect(arrival).toBeDisabled()
  await expect(step).toHaveText(/^\d+\/\d+ · Arrivée$/)
  await expect(page.locator('.views .feed').last()).toContainText('Arrivée')
  await page.setViewportSize({ width: 390, height: 844 })
  await button(page, 'Départ').click()
  await expect(trip).toHaveValue('0')
  await page.locator('.controls .play').click()
  await expect(trip).not.toHaveValue('0')
  await page.locator('.controls .play').click()
  await trip.press('End')
  await expect(button(page, 'Arrivée')).toBeDisabled()
  await expect(page.locator('.views .feed').last()).toContainText(name)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await button(page, 'Retour à la scène ×').click()
  await expect(trip).toHaveCount(0)
  await expect(page).toHaveURL((url) => url.searchParams.get('event') === event)
})

test('opens the deck chart, descends into a cabin and restores the controls on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await button(page, 'Plans des ponts').click()
  const chart = page.getByRole('dialog', { name: 'Plans des ponts' })
  await expect(
    chart.getByRole('combobox', { name: 'Pont', exact: true }).locator('option'),
  ).toHaveCount(11)
  await chart.getByRole('searchbox').fill('1010')
  await chart.locator('.matches button').first().click()
  await button(page, 'Plan intérieur →').click()
  await expect(chart.locator('polygon').first()).toBeVisible()
  await chart.locator('polygon').first().press('Enter')
  await button(page, 'Entrer en 3D →').click()
  await expect(page).toHaveURL((url) => !!url.searchParams.get('room'))
  await expect(chart).toHaveCount(0)
  await button(page, 'Masquer les commandes').click()
  await expect(page.locator('.reconstruction-workspace')).toHaveClass(/quiet/)
  await button(page, 'Afficher les commandes').click()
  await expect(page.locator('.reconstruction-workspace')).not.toHaveClass(/quiet/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
test('compares later events independently of the timeline', async ({ page }) => {
  const event = new URL(page.url()).searchParams.get('event')
  await button(page, 'Et si…').click()
  await page.getByText('Simuler la suite', { exact: true }).click()
  await expect(page.locator('.effect')).toHaveCount(8)
  await button(page, 'Comparer la suite').click()
  await expect(page.locator('.event-strip small')).toContainText('+1 ·')
  await button(page, 'Étape suivante').click()
  await expect(page.locator('.event-strip small')).toContainText('+2 ·')
  await button(page, 'Retour à la scène ×').click()
  await expect(page).toHaveURL((url) => url.searchParams.get('event') === event)
})
test('exports a decodable HD movie and allows canceling another capture', async ({ page }) => {
  await button(page, 'Montage').click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Durée en secondes', { exact: true }).fill('1')
  await button(page, '+ Ajouter le plan').click()
  const canRecord = await page.evaluate(
    () =>
      typeof MediaRecorder !== 'undefined' &&
      typeof HTMLCanvasElement.prototype.captureStream === 'function' &&
      ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm', 'video/mp4'].some((mime) =>
        MediaRecorder.isTypeSupported(mime),
      ),
  )
  if (!canRecord) {
    await expect(dialog.getByText('Capture vidéo indisponible sur ce navigateur.')).toBeVisible()
    await expect(button(page, 'Exporter la vidéo')).toHaveCount(0)
    await expect(button(page, 'Lire le montage')).toBeEnabled()
    return
  }
  await button(page, 'Exporter la vidéo').click()
  const link = dialog.getByRole('link', { name: /Télécharger · (WEBM|MP4)/ })
  await expect(link).toBeVisible({ timeout: 40000 })
  await expect
    .poll(() => dialog.locator('video').evaluate((v) => (v as HTMLVideoElement).videoWidth))
    .toBe(1280)
  const download = page.waitForEvent('download')
  await link.click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^Black-Whale\.(webm|mp4)$/)
  expect((await stat(await file.path())).size).toBeGreaterThan(3000)
  // The download can be short. Leave enough time for a real user to cancel the second recording.
  const duration = dialog.getByLabel('Durée du plan', { exact: true })
  await duration.fill('30')
  await duration.blur()
  await expect(dialog.locator('.shot .meta')).toContainText('30 s')
  await button(page, 'Exporter la vidéo').click()
  await button(page, 'Annuler').click()
  await expect(button(page, 'Exporter la vidéo')).toBeEnabled()
  await expect(link).toHaveCount(0)
})
