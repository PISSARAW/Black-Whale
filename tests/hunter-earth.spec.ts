import { expect, test } from 'playwright/test'
for (const width of [390, 768, 1280]) {
  test('Hunter Earth navigation at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/earth')
    const panel = page.locator('.earth')
    await expect(panel.locator('canvas.ready')).toBeVisible()
    await panel.getByRole('searchbox').fill('Greed')
    await panel.getByRole('button', { name: /Greed Island/ }).click()
    await expect(panel.getByRole('heading', { name: 'Greed Island' })).toBeVisible()
    await panel.getByRole('button', { name: 'Flat map' }).click()
    await expect(panel.locator('.meter')).toContainText('Map')
    await panel.locator('canvas').press('Home')
    await expect(panel.locator('.meter')).toContainText('6.3')
    expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  })
}
test('Hunter Earth static fallback', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null })
  })
  await page.goto('/earth')
  await expect(page.locator('.earth svg')).toBeVisible()
  await expect(page.locator('.earth .meter')).toContainText('Static map')
})
