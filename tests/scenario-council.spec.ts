import { test, expect, type Page } from 'playwright/test'

async function openTable(page: Page) {
  await page.goto('/fr/scenarios', { waitUntil: 'domcontentloaded' })
  const canvas = page.locator('.cb-salon canvas')
  await expect(canvas).toHaveAttribute('data-rendered', 'true', { timeout: 60000 })
  return canvas
}

test('orbits the table and switches between the two decisions at the same step', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Shader Error')) errors.push(message.text())
  })
  const canvas = await openTable(page)
  const camera = await canvas.getAttribute('data-camera')
  await page.locator('.cb-lens button').nth(2).click()
  await expect(canvas).not.toHaveAttribute('data-camera', camera!)
  await page.locator('.cb-lens button').nth(1).click()
  await expect(canvas).toHaveAttribute('data-camera', camera!)
  const pins = page.locator('.cb-tag[data-camp="mafia-heilly"]')
  await expect(pins).toContainText('−25')
  await page.locator('.cb-knot').click()
  await expect(pins).toContainText('−47')
  await page.locator('.cb-divider').click()
  await expect(pins).toHaveCount(2)
  await expect(pins.first()).toContainText('−47')
  await expect(pins.last()).toContainText('−25')
  await page.getByRole('slider').fill('0')
  await expect(pins.first()).toContainText(' 0')
  await expect(pins.last()).toContainText(' 0')
  await page.locator('.cb-split button').last().click()
  await expect(pins).toHaveCount(1)
  await page.locator('.cb-play').click()
  await expect(page.getByRole('slider')).toHaveValue('1', { timeout: 10000 })
  await expect(canvas).not.toHaveAttribute('data-camera', camera!)
  await page.locator('.cb-play').click()
  await expect(page.locator('.cb-play')).toHaveAttribute('aria-label', 'Lire les étapes')
  expect(errors).toEqual([])
})

test('keeps saved choices after reload and restores the original question', async ({ page }) => {
  await openTable(page)
  const saves = page.getByRole('button', { name: 'Mes scénarios' })
  await saves.click()
  await page.locator('dialog[open] .apply').click()
  await expect(page.locator('dialog[open] .fact')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await page.locator('.cb-title').click()
  await page.locator('dialog[open] .option').filter({ hasText: 'Benjamin' }).first().click()
  await expect(page.locator('.cb-question h1')).toContainText('Benjamin')
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.locator('.cb-salon canvas')).toHaveAttribute('data-rendered', 'true', {
    timeout: 45000,
  })
  await saves.click()
  await page.locator('dialog[open] .fact').click()
  await expect(page.locator('.cb-question h1')).toContainText('Brigade')
  await expect(page.locator('.cb-tag')).toHaveCount(4)
  await expect(page).toHaveURL(/omit=spiders-heilly-war/)
  await saves.click()
  await page.getByRole('button', { name: 'Supprimer 1' }).click()
  await expect(page.locator('dialog[open] .fact')).toHaveCount(0)
})

test('goes from a modelled outcome to the recorded ship location and back', async ({ page }) => {
  await openTable(page)
  await page.locator('.cb-tag[data-camp="mafia-heilly"]').click()
  await expect(page.locator('.cb-salon .drawer')).toContainText('Morena Prudo')
  await page.locator('.cb-aboard').click()
  const modal = page.locator('dialog[open]')
  await expect(modal.locator('canvas')).toHaveAttribute('data-camera', 'stop', { timeout: 45000 })
  await expect(modal.locator('.cb-stop')).toContainText('407')
  await modal.getByRole('button', { name: 'Lieu précédent' }).click()
  await expect(modal.locator('.cb-stop')).toContainText('358')
  await modal.getByRole('button', { name: 'Table 3D' }).click()
  await expect(modal).toHaveCount(0)
  await expect(page.locator('.cb-salon .drawer')).toContainText('Morena Prudo')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Carte 2D' }).click()
  await expect(page.locator('.field')).toBeVisible()
  await page.locator('.cb-return').click()
  await expect(page.locator('.cb-tag')).toHaveCount(4)
})

test('retains the relationship map without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/scenarios', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.field')).toBeVisible({ timeout: 45000 })
  await expect(page.locator('.cb-return')).toContainText('Retry 3D')
  await page.locator('.decision button').first().click()
  await expect(page.locator('.decision button').first()).toHaveAttribute('aria-pressed', 'true')
})

test('caps the ship data at both the shared chapter and the reader ceiling', async ({
  request,
}) => {
  const url = '/fr/scenarios/aboard?chapter=420&id=morena-prudo&id=prince-benjamin'
  const response = await request.get(url, { headers: { cookie: 'userSpoilerLimit=370' } })
  expect(response.ok()).toBe(true)
  const { hits } = await response.json()
  expect(hits.length).toBeGreaterThan(0)
  expect(hits.every((s: { chapter: number }) => s.chapter <= 370)).toBe(true)
  const early = await request.get('/scenarios/aboard?chapter=350&id=chrollo-lucilfer')
  expect((await early.json()).hits).toEqual([])
})
