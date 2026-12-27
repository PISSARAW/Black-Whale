import { expect, test } from 'playwright/test'

test('Les raccourcis mobiles ouvrent les récits, les plans et la recherche', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/earth')
  const earth = page.locator('.earth')
  await expect(earth.locator('canvas.ready')).toBeVisible()
  await expect(earth.getByRole('button', { name: /Explorer York Shin/ })).toBeVisible()
  await earth.getByRole('button', { name: 'Suivre un personnage' }).click()
  const panel = earth.locator('.panel:visible')
  await panel.getByRole('combobox', { name: 'Personnage' }).selectOption({ label: 'Kirua' })
  await panel.getByRole('button', { name: /Suivant/ }).click()
  await expect(panel.getByRole('heading', { level: 2 })).toContainText('Marais de Numelle')
  await earth.getByRole('button', { name: 'Plans', exact: true }).click()
  await panel.getByLabel('Région', { exact: true }).selectOption({ label: 'York Shin' })
  await panel.locator('summary').click()
  await expect(panel.locator('details')).toContainText(/Ch(?:ap)?\. 85/)
  await expect(panel.locator('details')).toContainText(/Ch(?:ap)?\. 71/)
  await earth.getByRole('button', { name: 'Recherche', exact: true }).click()
  await expect(earth.getByRole('searchbox')).toBeFocused()
  await earth.getByRole('searchbox').fill('York')
  await earth
    .locator('.list')
    .getByRole('button', { name: /York Shin/ })
    .click()
  await earth.locator('.card summary').click()
  await expect(earth.locator('.card details')).toContainText('Aucune page contrôlée')
})

test('Les raccourcis respectent le chapitre choisi', async ({ page }) => {
  await page.goto('/fr/earth?chapter=39')
  const earth = page.locator('.earth')
  await expect(earth.locator('canvas.ready')).toBeVisible()
  await expect(earth.getByRole('button', { name: /Explorer York Shin/ })).toHaveCount(0)
  await earth.getByRole('button', { name: 'Suivre un personnage' }).click()
  await expect(earth.getByRole('combobox', { name: 'Personnage' })).toBeVisible()
  await expect(earth.locator('.panel:visible option').filter({ hasText: 'York Shin' })).toHaveCount(
    0,
  )
})
