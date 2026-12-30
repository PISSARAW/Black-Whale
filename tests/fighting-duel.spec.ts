import { expect, test } from 'playwright/test'

test('both sides stay on screen on a phone and a move can be demonstrated', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/fighting', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Versus local', exact: true }).click()
  const pairing = page.locator('.character-slots button')
  await expect(pairing.first()).toBeInViewport({ ratio: 0.8 })
  await expect(pairing.last()).toBeInViewport({ ratio: 0.8 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.getByRole('button', { name: 'Techniques', exact: true }).click()
  await page.getByRole('button', { name: 'Démonstration', exact: true }).click()
  await expect(page.locator('.fight-arena')).toBeVisible()
})

test('the quick match uses the stage displayed and keeps local control preferences', async ({
  page,
}) => {
  await page.goto('/fr/fighting', { waitUntil: 'networkidle' })
  const options = page.getByRole('button', { name: 'Réglages', exact: true })
  const left = page.getByLabel('Boutons d’attaque à gauche')
  await options.click()
  await left.check()
  await page.getByRole('button', { name: 'Fermer', exact: true }).click()
  await page.reload({ waitUntil: 'networkidle' })
  await options.click()
  await expect(left).toBeChecked()
  await page.keyboard.press('Escape')
  const venue = page.locator('.venue a')
  const before = await venue.innerText()
  await page.getByRole('button', { name: 'Terrain suivant' }).click()
  await expect(venue).not.toHaveText(before)
  const selected = await venue.innerText()
  await page.getByRole('button', { name: 'Combat rapide', exact: true }).click()
  await expect(page.locator('.battle-identity')).toContainText(selected)
  await expect(page.locator('.fight-arena')).toBeVisible()
})
