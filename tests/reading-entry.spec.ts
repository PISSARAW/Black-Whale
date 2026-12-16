import { expect, test } from 'playwright/test'

for (const prefix of ['', '/fr']) {
  for (const width of [320, 390, 1440]) {
    test(`reading entry ${prefix || 'en'} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 850 })
      await page.goto(`${prefix}/recap?chapter=400`)
      await expect(page.locator('#reading-chapter')).toHaveValue('400')
      await expect(page.locator('#changes')).toBeVisible()
      await expect(page.locator('.story-links')).not.toContainText('Morena')
      const target = page.locator('.story-links a').first()
      expect(await target.evaluate((a) => a.clientHeight)).toBeGreaterThanOrEqual(44)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.locator('.story-links a[href*="mafia-war"]').click()
      await expect(page.locator('#reading-chapter')).toHaveValue('400')
      await expect(page.locator('.story-links [aria-current]')).toHaveAttribute('href', /mafia-war/)
    })
  }
}

test('saved chapter limits the response even with an explicit future story', async ({ request }) => {
  const response = await request.get('/recap?story=morena-borksen&chapter=420', {
    headers: { cookie: 'userSpoilerLimit=367' },
  })
  expect(response.ok()).toBe(true)
  expect(response.headers()['cache-control']).toContain('no-store')
  expect(await response.text()).not.toContain('Morena’s negotiation')
})
