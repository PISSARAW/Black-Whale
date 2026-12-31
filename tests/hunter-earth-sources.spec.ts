import { expect, test } from 'playwright/test'

test('Les raccourcis mobiles ouvrent les récits, les plans et la recherche', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/earth')
  const earth = page.locator('.earth')
  await expect(earth.locator('canvas.ready')).toBeVisible()
  await expect(earth.getByRole('button', { name: /Explorer York Shin/ })).toBeVisible()
  await earth
    .getByRole('button', { name: /^(Récits|Parcours et arcs)$/ })
    .first()
    .click()
  const panel = earth.locator('.panel:visible')
  await panel
    .getByRole('combobox', { name: 'Choisir un parcours' })
    .selectOption({ label: 'Kirua' })
  await panel.getByRole('button', { name: /Suivant/ }).click()
  await expect(panel.getByRole('heading', { level: 2 })).toContainText('2 / 60 · Tunnel')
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
  const evidence = earth
    .locator('.card details')
    .filter({ has: page.locator('summary', { hasText: '· Sources' }) })
  await evidence.locator('summary').click()
  await expect(evidence).toContainText('Aucune page contrôlée')
})

test('Les raccourcis respectent le chapitre choisi', async ({ page }) => {
  await page.goto('/fr/earth?chapter=39')
  const earth = page.locator('.earth')
  await expect(earth.locator('canvas.ready')).toBeVisible()
  await expect(earth.getByRole('button', { name: /Explorer York Shin/ })).toHaveCount(0)
  await earth
    .getByRole('button', { name: /^(Récits|Parcours et arcs)$/ })
    .first()
    .click()
  await expect(earth.getByRole('combobox', { name: 'Choisir un parcours' })).toBeVisible()
  await expect(earth.locator('.panel:visible option').filter({ hasText: 'York Shin' })).toHaveCount(
    0,
  )
})
