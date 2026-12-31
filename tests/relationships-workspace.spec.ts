import { test, expect, type Page } from 'playwright/test'
import { readFile } from 'node:fs/promises'
import { searchArchive } from './helpers/relationships'

async function open(page: Page, view: string) {
  await page.goto('/fr/relationships?' + view)
}
async function writeNote(page: Page, text: string) {
  await page.locator('.palette [aria-label="Note"]').click()
  await page.locator('.studio-pop textarea').fill(text)
  await page.locator('.studio-pop[open] .primary').click()
}
async function sketch(page: Page, tool: string, column: number) {
  await page.locator('.palette').getByRole('button', { name: tool, exact: true }).click()
  const b = (await page.locator('.drawing').boundingBox())!
  const width = b.width / 3
  const x = b.x + column * width
  await page.mouse.move(x + width * 0.2, b.y + b.height * 0.2)
  await page.mouse.down()
  await page.mouse.move(x + width * 0.8, b.y + b.height * 0.35, { steps: 10 })
  await page.mouse.up()
}
test('compare two organisations, fold the chain of command and find a direct report', async ({
  page,
}) => {
  await open(page, 'view=org&faction=mafia-char')
  await expect(page.locator('.board')).toHaveAttribute('aria-busy', 'false')
  await page.locator('.org').filter({ hasText: 'Tajao' }).click()
  await expect(page.locator('.chain-info')).toContainText('Équipe directe')
  if (await page.locator('.veil.lower').isVisible()) {
    await page.locator('.inspector .dismiss').click()
    await expect(page.locator('.inspector')).toBeHidden()
  }
  await page.locator('.fold').first().click()
  await expect(page.locator('.org')).toHaveCount(1)
  await page.locator('.unfold').click()
  await expect(page.locator('.org')).toHaveCount(7)
  await page.locator('.compare select').selectOption('mafia-xiyu')
  await expect(page.locator('.duo h3')).toHaveText(['Famille Cha-R', 'Famille Xi-Yu'])
  await expect(page.locator('.joint')).toContainText('Brigade fantôme')
  await page.reload()
  await expect(page.locator('.duo h3')).toHaveCount(2)
})
test('follow a question through the evidence graph and turn the path into a board', async ({
  page,
}) => {
  await open(page, 'view=atlas')
  await searchArchive(page, 'Que sait Borksen ?')
  await expect(page.locator('.subject h2')).toContainText('Borksen')
  await expect(page.locator('.tabs [aria-pressed=true]')).toContainText('Savoirs')
  await expect(page.locator('.evidence a').first()).toHaveAttribute(
    'href',
    /chapters|events|timeline/,
  )
  await searchArchive(page, 'Quel lien entre Kurapika et Morena ?')
  await expect(page.locator('.path-summary')).toContainText('Morena Prudo')
  await page.locator('.path-summary input').check()
  await expect(page.locator('.chain article').last()).toContainText('Morena Prudo')
  await page.locator('.investigation .add').click()
  await expect(page.locator('.drawing')).toContainText('Kurapika')
  await expect(page.locator('.drawing')).toContainText('Morena')
  await page.reload()
  await expect(page.locator('.drawing')).toContainText('Kurapika')
})
test('edit and export the whole board, persist the drawing, and bound it to a chapter', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await open(page, 'view=studio')
  await writeNote(page, 'Comparer les témoignages')
  await sketch(page, 'Rectangle', 0)
  await sketch(page, 'Crayon', 1)
  await sketch(page, 'Flèche', 2)
  const items = page.locator('.drawing [data-object]')
  await expect(items).toHaveCount(4)
  await page.keyboard.press('Control+z')
  await expect(items).toHaveCount(3)
  await page.keyboard.press('Control+Shift+z')
  await expect(items).toHaveCount(4)
  await page.keyboard.press('Control+a')
  await page.locator('.selection [aria-label="Grouper"]').click()
  await expect(page.locator('.selection [aria-label="Dissocier"]')).toBeVisible()
  await page
    .locator('.studio input[type=file]')
    .setInputFiles({ name: 'Note.txt', mimeType: 'text/plain', buffer: Buffer.from('Témoin') })
  await expect(items).toHaveCount(5)
  for (const format of ['PNG', 'PDF']) {
    await page.locator('.studio-actions [aria-label="Exporter"]').click()
    const pending = page.waitForEvent('download')
    await page.getByText('Exporter en ' + format, { exact: true }).click()
    const bytes = await readFile(await (await pending).path())
    expect(bytes.length).toBeGreaterThan(1000)
    expect(bytes.subarray(0, 4).toString('hex')).toBe(format === 'PNG' ? '89504e47' : '25504446')
  }
  await page.reload()
  await expect(items).toHaveCount(5)
  await page.locator('.date select').selectOption('399')
  await expect(page.locator('.starter')).toBeVisible()
  await expect(items).toHaveCount(0)
})
test('synchronise a board with a second session and revoke its editing link', async ({
  page,
  browser,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await open(page, 'view=studio')
  await writeNote(page, 'Première hypothèse')
  await page.locator('.collab').click()
  const modal = page.locator('.studio-pop[open]')
  await modal.locator('.primary').click()
  const url = await modal.getByLabel('Modification').inputValue()
  const viewURL = await modal.getByLabel('Lecture seule').inputValue()
  const peer = await browser.newPage({ viewport: { width: 390, height: 844 } })
  try {
    await peer.goto(url)
    await expect(peer.locator('.drawing')).toContainText('Première')
    await expect(peer.locator('.participants')).toContainText('2 en ligne', { timeout: 20000 })
    await writeNote(peer, 'Autre piste')
    await page.bringToFront()
    await expect(page.locator('.drawing')).toContainText('Autre piste')
    await expect(page.locator('.participants')).toContainText('2 en ligne')
    await expect(page.locator('.drawing rect[stroke-dasharray][data-handle]')).toHaveCount(1, {
      timeout: 20000,
    })
    await expect(peer.locator('.participants')).toBeVisible()
    expect(await peer.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    await peer.goto(viewURL)
    await expect(peer.locator('.sync')).toHaveText('Lecture seule')
    await expect(peer.locator('.drawing')).toContainText('Autre piste')
    await expect(peer.locator('.palette')).toHaveCount(0)
    await peer.close()
    await page.bringToFront()
    // A disconnected stream can be detected on the next 12-second heartbeat.
    await expect(page.locator('.participants')).toHaveCount(0, { timeout: 20000 })
  } finally {
    if (!peer.isClosed()) await peer.close()
    await modal.locator('.danger').click()
    await modal.locator('.danger').click()
    await expect(modal.locator('.primary')).toBeVisible()
  }
  await page.goto(url)
  await page.reload()
  await expect(page.locator('.studio-wait')).toContainText('révoqué')
})
