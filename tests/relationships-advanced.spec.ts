import { test, expect, type Page } from 'playwright/test'
import { searchArchive } from './helpers/relationships'

async function note(page: Page, text: string) {
  await page.locator('.palette [aria-label="Note"]').click()
  await page.locator('.studio-pop[open] textarea').fill(text)
  await page.locator('.studio-pop[open] .primary').click()
}
async function capture(page: Page, title: string) {
  await page.locator('.scenes-toggle').click()
  await page.locator('.scene-list input').fill(title)
  await page.locator('.scene-list form button').click()
  await expect(page.locator('.scene-list .jump').last()).toContainText(title)
  await page.locator('.scenes-toggle').press('Enter')
  await expect(page.locator('.scenes-toggle')).toHaveAttribute('aria-expanded', 'false')
}
test('only explicit ignorance is returned and common scenes honor chapter boundaries', async ({
  page,
}) => {
  await page.goto('/fr/relationships?view=atlas')
  await searchArchive(page, 'Que ne sait pas Borksen ?')
  await expect(page.locator('.connections article')).toHaveCount(1)
  await expect(page.locator('.connections')).toContainText('baiser')
  await expect(page.locator('.connections')).toContainText('409')
  await searchArchive(page, 'Qui a trahi Morena ?')
  await expect(page.locator('.connections .zero')).toBeVisible()
  await searchArchive(
    page,
    'Quelles scènes réunissent Kurapika et Bill entre les chapitres 380 et 401 ?',
  )
  await expect(page.locator('.date select')).toHaveValue('401')
  await expect(page.locator('.scope-note')).toContainText('380')
  await expect(page.locator('.path-summary')).toContainText('Bill')
  await expect(page.locator('.connections article').first()).toContainText('401')
  await page.reload()
  await expect(page.locator('.connections article').first()).toContainText('401')
})
test('follow concurrent posts and compare the earlier organisation', async ({ page }) => {
  await page.goto('/fr/relationships?view=org&faction=prince-woble&person=kurapika')
  await expect(page.locator('.board')).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('.chain-info')).toContainText('Zodiaques')
  await page.locator('.chain-info .report').filter({ hasText: 'Zodiaques' }).click()
  await expect(page).toHaveURL(/faction=zodiacs/)
  await expect(page.locator('.org.chosen')).toContainText('Kurapika')
  await page.locator('.picker.tree select').selectOption('history')
  await expect(page.locator('.org-register')).toContainText('Zodiaques')
  await page.locator('.dates select').selectOption('380')
  await expect(page).toHaveURL(/baseline=380/)
  await page.reload()
  await expect(page.locator('.dates select')).toHaveValue('380')
  await expect(page.locator('.org-register h3').first()).toContainText('membres')
  await page.locator('.picker.tree select').selectOption('influence')
  await expect(page.locator('.org-register')).toContainText('Saiyu')
  await page.locator('.picker.tree select').selectOption('')
  await expect(page.locator('.org.primary')).toContainText('Cheadle')
})
test('connect, move and present selections in saved scenes', async ({ page }) => {
  await page.goto('/fr/relationships?view=studio')
  await note(page, 'Plan du navire')
  await capture(page, 'Ensemble')
  await note(page, 'Pont supérieur')
  await capture(page, 'Détail')
  await page.keyboard.press('Control+a')
  await page.getByRole('button', { name: 'Relier', exact: true }).click()
  const arrow = page.locator('.drawing line[stroke-width="2.8"]')
  await expect(arrow).toHaveCount(1)
  const before = await arrow.getAttribute('y2')
  const first = page.locator('.drawing [data-object]').first()
  const box = (await first.boundingBox())!
  await page.mouse.move(box.x + 22, box.y + 22)
  await page.mouse.down()
  await page.mouse.move(box.x + 26, box.y + 122, { steps: 10 })
  await page.mouse.up()
  await expect(arrow).not.toHaveAttribute('y2', before!)
  await page.reload()
  await page.locator('.scenes-toggle').click()
  await page.getByRole('button', { name: 'Présenter', exact: true }).click()
  await expect(page.locator('.scene-strip')).toContainText('Ensemble')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.scene-strip')).toContainText('Détail')
  await page.keyboard.press('Escape')
  await expect(page.locator('.palette')).toBeVisible()
})
test('stream cursors and preserve both versions of a simultaneous rewrite', async ({
  page,
  browser,
}) => {
  await page.goto('/fr/relationships?view=studio')
  await note(page, 'Observation initiale')
  await page.locator('.collab').click()
  const modal = page.locator('.studio-pop[open]')
  await modal.locator('.primary').click()
  const url = await modal.getByLabel('Modification').inputValue()
  await page.keyboard.press('Escape')
  const peer = await browser.newPage()
  try {
    await peer.goto(url)
    await expect(peer.locator('.drawing')).toContainText(/Observation\s*initiale/)
    // Wait for both sessions to join before the first pointer packet. The live
    // stream sends a heartbeat every 12 seconds, including on background tabs.
    await expect(peer.locator('.participants')).toContainText('2 en ligne', { timeout: 20000 })
    await peer.locator('.drawing').hover({ position: { x: 130, y: 230 } })
    await page.bringToFront()
    await expect(page.locator('.peer')).toHaveCount(1, { timeout: 20000 })
    await expect(page.locator('.participants select')).toBeVisible()
    await page.locator('.selection .edit-word').click()
    await peer.locator('.drawing [data-object]').first().click()
    await peer.locator('.selection .edit-word').click()
    await page.locator('.studio-pop[open] textarea').fill('Lecture A')
    await peer.locator('.studio-pop[open] textarea').fill('Lecture B')
    await Promise.all([
      page.locator('.studio-pop[open] .primary').click(),
      peer.locator('.studio-pop[open] .primary').click(),
    ])
    for (const p of [page, peer]) {
      await expect(p.locator('.drawing')).toContainText('Lecture A')
      await expect(p.locator('.drawing')).toContainText('Lecture B')
      await expect(p.locator('.versions')).toBeVisible()
    }
  } finally {
    await peer.close()
    await page.keyboard.press('Escape')
    await page.locator('.collab').click()
    await modal.locator('.danger').click()
    await modal.locator('.danger').click()
    await expect(modal.locator('.primary')).toBeVisible()
  }
})
