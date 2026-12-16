import { expect, test } from 'playwright/test'

test('warehouse scenery works across the corridor on mouse and touch', async ({
  page,
  isMobile,
}) => {
  test.slow()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/fr/arena?play=1&terrain=tier-5-warehouse')
  await page.locator('.combat-briefing button').last().click()
  const panel = page.getByRole('complementary', { name: 'Décor interactif' })
  const use = async (name: RegExp) => {
    const button = panel.getByRole('button', { name })
    await expect(button).toBeEnabled({ timeout: 30000 })
    if (isMobile) await button.tap({ timeout: 20000 })
    else await button.click({ timeout: 20000 })
  }
  await expect(page.getByRole('button', { name: 'Recentrer la caméra' })).toBeVisible({
    timeout: 60000,
  })
  await use(/Décor/)
  await use(/Fermer la porte/)
  await expect(panel).toContainText('Ouvrir la porte')
  await use(/Éteindre/)
  await expect(panel).toContainText('Vue à 4 m')
  await use(/^Shu$/)
  await expect(panel).toContainText('Shu ×2')
  await expect(panel.getByRole('button', { name: /Briser/ })).toBeDisabled()
  await use(/^Shu$/)
  await use(/Briser/)
  await expect(panel).toContainText('Débris')
  await expect(panel).toContainText('Approche une caisse')
  await use(/Rallumer/)
  await use(/Ouvrir la porte/)
  await expect(panel).toContainText('Fermer la porte')
  expect(errors).toEqual([])
})
