import { test, expect } from 'playwright/test'
test('Nen Academy course, affinity, Hatsu branches and chapter gate', async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/fr/nen-academy')
  const main = page.locator('main.academy')
  const button = (name: string) => main.getByRole('button', { name, exact: true })
  await expect(main).toHaveAttribute('data-ready', 'true', { timeout: 60000 })
  for (let i = 0; i < 10; i++) {
    await main
      .locator('.choice')
      .nth(i % 2 ? 0 : 1)
      .click()
    await main.getByRole('button', { name: /→$/ }).first().click()
  }
  for (let i = 0; i < 10; i++)
    await main
      .locator('.course section select')
      .nth(i)
      .selectOption({ index: i % 3 ? 2 : 1 })
  await button('Valider mon diplôme').click()
  await expect(main.getByText('Diplôme de Nen Academy')).toBeVisible()
  await page.reload()
  await expect(main.getByText('Diplôme de Nen Academy')).toBeVisible({ timeout: 20000 })
  await button('Affinités').click()
  await expect(main.getByText('Morena · 408')).toBeVisible()
  await button('Simuler Ren').click()
  await expect(main.getByText('Quelle catégorie ?')).toBeVisible()
  await button('Atelier Hatsu').click()
  await button('Kastro · Double').click()
  await expect(main.getByText('Capacité mixte', { exact: true })).toBeVisible()
  await button('Gon · Jajanken').click()
  await button('Variante 2').click()
  await expect(main.getByText('Feuille · Émission')).toBeVisible()
  await button('Variante 3').click()
  await expect(main.getByText('Ciseaux · Transformation')).toBeVisible()
  await button('Sauvegarder ici').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390)
  await context.addCookies([{ name: 'userSpoilerLimit', value: '407', url: baseURL! }])
  const response = await page.goto('/nen-academy')
  await expect(main).toHaveAttribute('data-ready', 'true', { timeout: 30000 })
  expect(await response!.text()).not.toContain('Morena × Borksen')
  await button('Case files').click()
  await expect(main.getByText('Parallel Future')).toBeVisible()
  expect(errors).toEqual([])
})
