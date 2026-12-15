import { test, expect } from 'playwright/test'
test('Hunter News is a bilingual preview without subscriptions or calls to X', async ({ page }) => {
  test.setTimeout(150000)
  const external: string[] = []
  page.on('request', (req) => {
    if (/(^|\.)x\.com$/.test(new URL(req.url()).hostname)) external.push(req.url())
  })
  for (const [prefix, status] of [
    ['/fr', 'Bientôt disponible'],
    ['', 'Coming soon'],
  ]) {
    await page.setViewportSize({ width: prefix ? 390 : 1280, height: 844 })
    await page.goto(prefix + '/news')
    const main = page.locator('main.news')
    await expect(main.getByText(status, { exact: true })).toBeVisible()
    await expect(main.locator('a')).toHaveCount(1)
    await expect(main.locator('a')).toHaveAttribute('href', prefix + '/discover/feed')
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(prefix ? 390 : 1280)
    const menu = page.locator('button.menu-toggle')
    await expect(async () => {
      if ((await menu.getAttribute('aria-expanded')) !== 'true') await menu.click()
      await expect(page.locator('#site-navigation-dialog')).toBeVisible({ timeout: 1000 })
    }).toPass({ timeout: 60000 })
    const link = page.locator('dialog nav[aria-label="Applications"] a[href="' + prefix + '/news"]')
    await expect(link).toContainText(status)
    await expect(link).toContainText('Hunter News')
  }
  await page.goto('/alerts?scope=news')
  await expect(page.locator('main.hunter-alerts select')).toBeVisible()
  await expect(page.locator('main.hunter-alerts option[value="news"]')).toHaveCount(0)
  expect(external).toEqual([])
})
