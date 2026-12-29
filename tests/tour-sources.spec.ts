import { expect, test, type Page } from 'playwright/test'

async function open(page: Page) {
  await page.goto('/fr/tour/sources', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#sources canvas[data-distance]')).toBeVisible({ timeout: 30000 })
}
async function library(page: Page) {
  const button = page.getByRole('button', { name: 'Bibliothèque', exact: true })
  if ((await button.isVisible()) && !(await page.locator('#sources .shelf').isVisible()))
    await button.click()
}
test('rotates a real model, zooms and follows a documented object through reload', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await open(page)
  const canvas = page.locator('#sources canvas')
  const bearing = await canvas.getAttribute('data-bearing')
  const box = (await canvas.boundingBox())!
  const x = box.x + box.width * 0.52,
    y = box.y + box.height * 0.48
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 80, y + 10, { steps: 6 })
  await page.mouse.up()
  await expect(canvas).not.toHaveAttribute('data-bearing', bearing!)
  const distance = await canvas.getAttribute('data-distance')
  await page.getByRole('button', { name: 'Zoom +', exact: true }).click()
  await expect(canvas).not.toHaveAttribute('data-distance', distance!)
  await page.getByRole('button', { name: 'Recentrer', exact: true }).click()
  await expect(canvas).toHaveAttribute('data-distance', distance!)
  const first = page.locator('#sources .marker').first()
  const name = await first.getAttribute('aria-label')
  await first.click()
  await expect(page.locator('#sources article h2')).toHaveText(name!)
  await expect(page).toHaveURL(/object=/)
  await expect
    .poll(async () => Number(await canvas.getAttribute('data-distance')))
    .toBeLessThan(Number(distance) * 0.9)
  await page.getByRole('button', { name: 'Signet', exact: true }).click()
  await page.getByRole('button', { name: 'Surligner la source' }).click()
  await page.getByRole('button', { name: 'Ma note' }).click()
  await page.locator('#sources textarea').fill('Revoir la planche')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.locator('#sources article h2')).toHaveText(name!)
  await expect(page.locator('#sources textarea')).toHaveValue('Revoir la planche')
  await expect(page.locator('#sources .highlight')).toBeVisible()
  await library(page)
  await page.getByRole('button', { name: 'Signets', exact: true }).click()
  await expect(page.locator('#sources .row')).toHaveCount(1)
  expect(errors).toEqual([])
})
test('links a question to room 1014, its deck, the graph and its chapters', async ({ page }) => {
  await open(page)
  await library(page)
  const search = page.locator('#sources input[type=search]')
  await search.fill('D’où vient la chambre 1014 ?')
  await expect(page.locator('#sources .extract')).toContainText('349')
  await search.press('Enter')
  await expect(page.locator('#sources article h2')).toContainText('1014')
  await expect(page.locator('#sources .viewport')).toHaveAttribute('data-state', 'ready', {
    timeout: 30000,
  })
  await page.locator('#sources').getByRole('button', { name: 'Pont', exact: true }).click()
  await expect(page.locator('#sources .deck-info select')).toBeVisible()
  await expect(page.locator('#sources .marker.selected')).toHaveAttribute('aria-label', /1014/)
  await page.getByRole('button', { name: 'Liens', exact: true }).click()
  await expect(page.locator('#sources .graph')).toContainText('Chapitre 363')
  await page.locator('#sources .graph').getByRole('button', { name: 'Chapitre 363' }).click()
  await expect(page.locator('#sources .shelf .chapter')).toContainText('363')
  await expect(page.locator('#sources .shelf .row').first()).toBeVisible()
  await page.locator('#sources .shelf .row').first().click()
  await expect(page.locator('#sources .caption a')).toHaveAttribute('href', /tour\?space=/)
  await expect(page.locator('#register')).toHaveCount(0)
})
test('only mounts the register on demand and keeps the selected view on close', async ({
  page,
}) => {
  await open(page)
  await expect(page.locator('#register')).toHaveCount(0)
  await page.locator('#sources .modes').getByRole('button', { name: 'Liens' }).click()
  await library(page)
  await page.getByRole('link', { name: 'Registre complet' }).click()
  const dialog = page.getByRole('dialog', { name: 'Registre complet' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('#rooms')).toBeAttached()
  await dialog.getByRole('button', { name: 'Fermer', exact: true }).click()
  await expect(page.locator('#register')).toHaveCount(0)
  await expect(page.locator('#sources .graph')).toBeVisible()
  await expect(page).toHaveURL(/view=graph#sources$/)
  await page.locator('#sources .method').click()
  await expect(dialog.locator('#method[open]')).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(page.locator('#register')).toHaveCount(0)
  await page.goto('/fr/tour/sources#rooms')
  await expect(dialog.locator('#rooms input[type=search]').first()).toBeInViewport()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(dialog.locator('#rooms input[type=search]').first()).toBeInViewport()
})
test('retains the plan and evidence when the browser has no WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        if (type.startsWith('webgl')) return null
        return Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/tour/sources', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('#sources .viewport')).toHaveAttribute('data-state', 'fallback', {
    timeout: 30000,
  })
  await expect(page.locator('#sources .viewport polygon').first()).toBeVisible()
  await expect(page.locator('#sources article .source')).toContainText('371')
})
