import { test, expect } from 'playwright/test'
test('Hunter News stays private until enabled and offers opt-in browser alerts', async ({
  page,
}) => {
  test.setTimeout(150000)
  await page.setViewportSize({ width: 390, height: 844 })
  const external: string[] = []
  page.on('request', (req) => {
    if (new URL(req.url()).hostname.endsWith('x.com')) external.push(req.url())
  })
  const res = await page.goto('/fr/news')
  expect(res?.headers()['cache-control']).toContain('no-store')
  const main = page.locator('main.news')
  await expect(main.getByText('Veille inactive ou indisponible')).toBeVisible()
  await expect(main.locator('article a')).toHaveCount(0)
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390)
  await main.getByRole('link', { name: 'Créer une alerte' }).click()
  const alerts = page.locator('main.hunter-alerts')
  await expect(alerts.locator('select')).toHaveValue('news', { timeout: 60000 })
  await alerts.getByRole('button', { name: 'Créer une alerte' }).click()
  await expect(alerts.locator('strong').filter({ hasText: 'Hunter News' })).toBeVisible()
  await page.goto('/news')
  await expect(main.getByText('Monitoring inactive or unavailable')).toBeVisible()
  expect(external).toEqual([])
})
