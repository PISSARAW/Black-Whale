import { expect, test, type Page } from 'playwright/test'

async function open(page: Page, path = '/fr/relationships') {
  await page.goto(path)
  await expect(page.locator('.board')).toHaveAttribute('aria-busy', 'false')
}

test('explore a link, its history, a member, and restore the selection', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 840 })
  await open(page)
  const panel = page.locator('.inspector')
  await expect(panel.locator('h2')).toHaveText('Brigade fantôme')
  await page
    .locator('.label')
    .filter({ hasText: /coopération/i })
    .first()
    .click()
  await expect(panel.locator('.history article').first()).toContainText('Tajao')
  await expect(panel.locator('.history a').first()).toHaveAttribute('href', '/fr/chapters/406')
  await panel.locator('.switch button').last().click()
  await panel.getByRole('button', { name: /Feitan Portor/ }).click()
  await expect(panel.locator('.open-profile')).toHaveAttribute(
    'href',
    '/fr/characters/feitan-portor',
  )
  await page.goBack()
  await expect(panel.locator('h2')).toHaveText('Brigade fantôme')
  await page.locator('.directory input').fill('Kurapika')
  await page.locator('.directory button.entry').filter({ hasText: 'Kurapika' }).first().click()
  await expect(panel.locator('h2')).toHaveText('Kurapika')
  await expect(page.locator('.node.active')).toHaveText('Woble')
  await page.locator('.views button').last().click()
  await expect(page.locator('.org.primary')).toContainText('Woble')
  await page.locator('.org').filter({ hasText: 'Kurapika' }).click()
  await page.reload()
  await expect(panel.locator('h2')).toHaveText('Kurapika')
  await expect(page.locator('.org.chosen')).toContainText('Kurapika')
})

test('drag, zoom and save a private note, then rewind the network', async ({ page }) => {
  await page.setViewportSize({ width: 1350, height: 840 })
  await open(page)
  const center = page.locator('.node.active')
  const box = (await center.boundingBox())!
  await page.mouse.move(box.x + 22, box.y + 22)
  await page.mouse.down()
  await page.mouse.move(box.x + 70, box.y - 12, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByRole('button', { name: 'Rétablir la disposition' })).toBeVisible()
  expect((await center.boundingBox())!.x).toBeGreaterThan(box.x + 30)
  const value = page.locator('.zoom .value')
  const before = await value.textContent()
  await page.locator('.zoom [aria-label="Agrandir"]').click()
  await expect(value).not.toHaveText(before!)
  await page.getByRole('button', { name: 'Ajouter une note' }).click()
  await page.getByRole('textbox', { name: 'Note personnelle' }).fill('Vérifier le témoignage')
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click()
  await page.reload()
  await expect(page.locator('.world .note')).toHaveText('Vérifier le témoignage')
  await expect(page.getByRole('button', { name: 'Rétablir la disposition' })).toBeVisible()
  await page.locator('.date select').selectOption('380')
  await expect(page.locator('.world .note')).toHaveCount(0)
  await expect(page.locator('.inspector .tie')).toHaveCount(1)
  await page.locator('.board select').selectOption('conflict')
  await expect(page.locator('.inspector .tie')).toHaveCount(0)
  await page.locator('.unlinked button').click()
  await expect(page.locator('.inspector .tie')).toHaveCount(1)
})

test('phone drawer, character selection, chapter ceiling and English labels', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '399', url: baseURL! }])
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, '/relationships?chapter=420')
  await expect(page.locator('.date select')).toHaveValue('399')
  await expect(page.locator('.date option[value="400"]')).toHaveCount(0)
  await page.locator('.start button').click()
  await page.locator('.directory input').fill('Morena')
  await page.locator('.directory .entry').filter({ hasText: 'Morena Prudo' }).click()
  await expect(page.locator('.inspector h2')).toHaveText('Morena Prudo')
  await expect(page.locator('.open-profile')).toHaveAttribute(
    'href',
    '/characters/morena-prudo?chapter=399',
  )
  await page.locator('.inspector .dismiss').click()
  await expect(page.locator('.preview-faction')).toContainText('Heil-Ly Family')
  await page.locator('.views button').last().click()
  await expect(page.locator('.org.primary')).toContainText('Morena Prudo')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('a connection opens from its line and restores its history after reload', async ({ page }) => {
  await page.setViewportSize({ width: 1340, height: 850 })
  await open(page)
  const edge = page.locator('[data-connection="mafia-char:phantom-troupe"]')
  const point = await edge.evaluate((element: SVGPathElement) => {
    const at = element
      .getPointAtLength(element.getTotalLength() * 0.25)
      .matrixTransform(element.getScreenCTM()!)
    return { x: at.x, y: at.y }
  })
  await page.mouse.click(point.x, point.y)
  await expect(page.locator('.history')).toContainText('Tajao')
  const selected = new URL(page.url())
  expect(selected.searchParams.get('tie')).toBe('mafia-char:phantom-troupe')
  await page.reload()
  await expect(page.locator('.history')).toContainText('Images de surveillance')
})
