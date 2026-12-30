import { test, expect } from 'playwright/test'

test('talks to the host, follows up, projects a deck and reopens a favourite', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/results', { waitUntil: 'domcontentloaded' })
  const lounge = page.locator('.lounge')
  await expect(lounge).toHaveAttribute('data-state', 'ready', { timeout: 45000 })
  const canvas = lounge.locator('canvas')
  await expect(canvas).toHaveAttribute('data-camera', /.+/)
  await expect(canvas).toHaveAttribute('data-gesture', 'rest')
  await expect(page.getByRole('log')).toContainText('Bienvenue à bord')
  const input = page.getByRole('textbox', { name: 'Parler à Élias' })
  await input.fill('Où était Kurapika au chapitre 360 ?')
  await input.press('Enter')
  await expect(page.locator('.citation').first()).toContainText('Chambre 1014')
  await page.getByRole('button', { name: 'Voir sur la table 3D' }).click()
  await expect(lounge).toHaveAttribute('data-view', 'table')
  await expect(lounge.getByRole('button', { name: 'Pont 1' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await lounge.getByRole('button', { name: 'Pont 2' }).click()
  await expect(lounge.getByRole('button', { name: 'Pont 2' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await lounge.getByText('Comptoir', { exact: true }).click()
  await page.getByRole('button', { name: 'Et ses pouvoirs ?' }).click()
  await expect(page.locator('.citation').last()).toContainText('Emperor Time')
  await expect(lounge).toHaveAttribute('data-view', 'bar')
  await page.getByRole('button', { name: 'Conversation favorite' }).click()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(lounge).toHaveAttribute('data-state', 'ready', { timeout: 45000 })
  await page.getByRole('button', { name: 'Journal' }).click()
  await page.getByRole('button', { name: 'Favoris', exact: true }).click()
  await page.locator('.entry button').first().click()
  await expect(page.getByRole('log')).toContainText('Emperor Time')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1)
})
test('serves a drink, moves a visitor and returns to the bar', async ({ page }) => {
  await page.goto('/fr/results', { waitUntil: 'domcontentloaded' })
  const lounge = page.locator('.lounge')
  const canvas = lounge.locator('canvas')
  await expect(lounge).toHaveAttribute('data-state', 'ready', { timeout: 45000 })
  const field = page.getByRole('textbox', { name: 'Parler à Élias' })
  await field.focus()
  await expect(canvas).toHaveAttribute('data-gesture', 'listen')
  await field.fill('Bonjour')
  await field.press('Enter')
  await expect(page.getByRole('log')).toContainText('service vient de commencer')
  await page.getByRole('button', { name: 'Je prendrais bien un verre.' }).click()
  await page.getByRole('button', { name: 'Lagon à la menthe' }).click()
  await expect(lounge).toHaveAttribute('data-drink', 'mint')
  await expect(canvas).toHaveAttribute('data-gesture', 'serve')
  await expect(canvas).toHaveAttribute('data-glass', '0.725', { timeout: 18000 })
  await lounge.getByRole('button', { name: 'Visite libre' }).click()
  await expect(lounge).toHaveAttribute('data-view', 'walk')
  await canvas.focus()
  await page.keyboard.down('ArrowLeft')
  try {
    await expect(canvas).toHaveAttribute('data-walking', 'true')
  } finally {
    await page.keyboard.up('ArrowLeft')
  }
  await lounge.getByText('Comptoir', { exact: true }).click()
  await expect(lounge).toHaveAttribute('data-view', 'bar')
  await lounge.getByRole('button', { name: 'Plein écran' }).click()
  await expect(page.locator('.sillage')).toHaveClass(/expanded/)
  await lounge.getByRole('button', { name: 'Réduire' }).click()
  await expect(page.locator('.sillage')).not.toHaveClass(/expanded/)
})
test('preserves search links, reading limits and chat without WebGL', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '360', url: baseURL! }])
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        if (type.startsWith('webgl')) return null
        return Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/results?q=Where+was+Kurapika+in+chapter+360', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.lounge')).toHaveAttribute('data-state', 'fallback', {
    timeout: 35000,
  })
  await expect(page.locator('.finder')).toContainText('Room 1014')
  await page.getByRole('button', { name: 'Ask Elias' }).click()
  await expect(page.getByRole('log')).toContainText('Room 1014')
  const field = page.getByRole('textbox', { name: 'Talk to Elias' })
  await field.fill('What happened in chapter 409?')
  await field.press('Enter')
  await expect(page.getByRole('log')).toContainText('beyond your reading limit')
  await expect(page.locator('.answer').last().locator('.citation')).toHaveCount(0)
})
