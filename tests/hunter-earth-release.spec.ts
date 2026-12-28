import { expect, test, type Page } from 'playwright/test'
async function openAtlas(page: Page, path: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path)
  const earth = page.locator('.earth')
  await expect(earth.locator('canvas.ready')).toBeVisible()
  return earth
}
test('Hunter Earth · keyboard search keeps the shared edition', async ({ page }) => {
  const earth = await openAtlas(page, '/fr/earth?chapter=190')
  const search = earth.locator('.finder input')
  await search.fill('Yorknew City')
  await search.press('ArrowDown')
  const first = earth.locator('#earth-results button').first()
  await expect(first).toBeFocused()
  await first.press('Enter')
  await expect(earth.locator('.card')).toBeVisible()
  await expect(earth.locator('.card a[href*="place=he-047"]')).toHaveAttribute(
    'href',
    '?place=he-047&chapter=190',
  )
  await search.fill('Black Whale')
  await expect(earth.locator('#earth-results button')).toHaveCount(0)
})
