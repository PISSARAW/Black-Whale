import { expect, test } from 'playwright/test'

test('quick play opens a beginner duel in the current locale', async ({ page, isMobile }) => {
  test.slow()
  await page.goto('/fr/arena')
  const launch = page.getByRole('link', { name: 'Jouer immédiatement' })
  await expect(launch).toBeInViewport()
  await expect(launch).toHaveAttribute('href', '/fr/arena?play=1&difficulty=initiate')
  await launch.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Le premier à 3 points gagne')
  await expect(dialog.locator('kbd').first()).toHaveText(isMobile ? 'Ruée' : /ZQSD/)
  await expect(dialog.locator('.trial')).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Entrer dans l’arène' }).click()
  await expect(page.locator('.match-rule strong')).toHaveText('0 — 0')
})

test('Foundations explains Ryu and accepts a zone selection', async ({ page, isMobile }) => {
  test.slow()
  await page.goto('/fr/arena?challenge=ryu')
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('.trial')).toContainText('RYU × 3')
  await expect(dialog.locator('.trial')).toContainText(isMobile ? 'Touche Ryu' : 'Maintiens')
  await dialog.getByRole('button').click()
  if (isMobile) {
    await page.locator('.arena-action-dock button[aria-expanded]').tap()
    await page.locator('.ryu-card .zones button').first().tap()
    await expect(page.locator('.ryu-card')).toHaveCount(0)
  } else {
    await page.keyboard.down('v')
    await page.keyboard.press('u')
    await page.keyboard.up('v')
  }
  await expect(page.locator('.arena-lesson small')).toContainText('2/6')
})
