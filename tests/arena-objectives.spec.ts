import { openArenaMode } from './helpers/arena-menu'
import { expect, test } from 'playwright/test'

test('alternative objectives guide an escape across the casino doors', async ({
  page,
  isMobile,
}) => {
  test.slow()
  await page.goto('/fr/arena', { waitUntil: 'networkidle' })
  await openArenaMode(page, 'Objectifs alternatifs')
  await expect(page.locator('a[href*="objective="]')).toHaveCount(4)
  await page.getByRole('link', { name: /Fuite/ }).click()
  await expect(page.locator('.briefing-goal')).toContainText('traverse arrière', { timeout: 60000 })
  await page.getByRole('button', { name: 'Entrer dans l’arène' }).click()
  const hud = page.locator('[data-objective="escape"]')
  await expect(hud).toContainText('Fuite')
  await expect(page.locator('.match-rule')).not.toContainText('Premier à trois')
  const exit = page.locator('button.recommended')
  await expect(exit).toContainText('Coursive bâbord', { timeout: 60000 })
  if (isMobile) await exit.tap()
  else await exit.click()
  await expect(page.locator('[data-room]')).toHaveAttribute('data-room', 'tier-1-c-port-corridor', {
    timeout: 45000,
  })
  await expect(exit).toContainText('Traverse arrière', { timeout: 30000 })
})
test('alternative objectives expose the capture timer in English', async ({ page }) => {
  test.slow()
  await page.goto('/arena?objective=capture')
  await expect(page.locator('.briefing-goal')).toContainText('Keep the target alive', {
    timeout: 60000,
  })
  await page.getByRole('button', { name: 'Enter the arena' }).click()
  await expect(page.locator('[data-objective="capture"]')).toContainText('0.0/2 s')
  await expect(page.locator('.arena-lesson')).toHaveCount(0)
})
