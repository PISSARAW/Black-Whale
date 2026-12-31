import { expect, test } from 'playwright/test'

test.skip(!process.env.BLACK_WHALE_PRODUCTION_URL, 'Requires an explicit live production URL')

test('Arena solo • menu, first exchange, verdict and rematch', async ({ page }, info) => {
  test.setTimeout(240_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  const response = await page.goto('/arena', { waitUntil: 'domcontentloaded', timeout: 90_000 })
  expect(response?.ok()).toBe(true)
  const start = page.getByRole('link', { name: 'Start duel' })
  const free = page.getByRole('button', { name: 'Free combat', exact: true })
  await expect(async () => {
    if (!(await start.isVisible())) await free.click({ timeout: 5000 })
    await expect(start).toBeVisible({ timeout: 2000 })
  }).toPass({ timeout: 60_000 })
  const before = Date.now()
  await start.click()
  const enter = page.getByRole('button', { name: 'Enter the arena' })
  await expect(enter).toBeVisible()
  const briefingMs = Date.now() - before
  await enter.click()
  await expect(page.locator('canvas[aria-label][tabindex="0"]')).toBeVisible()
  const score = page.locator('[data-arena-distance]')
  const distance = async () => Number(await score.getAttribute('data-arena-distance'))
  const opening = await distance()
  expect(opening).toBeGreaterThan(0)
  await page.keyboard.press('KeyF')
  await page.keyboard.press('KeyJ')
  await expect.poll(distance).toBeLessThan(opening)
  const verdict = page.locator('.verdict')
  await expect(verdict).toBeVisible({ timeout: 100_000 })
  const layout = await verdict.evaluate((panel) => {
    const title = panel.querySelector('h2')!
    return {
      viewport: [innerWidth, innerHeight],
      titleOffset: title.getBoundingClientRect().top - panel.getBoundingClientRect().top,
      scrollTop: panel.scrollTop,
      score: panel.querySelector('strong')?.textContent,
    }
  })
  await info.attach('arena-audit.json', {
    body: JSON.stringify({ briefingMs, opening, layout, errors }),
    contentType: 'application/json',
  })
  info.annotations.push({ type: 'verdict', description: JSON.stringify(layout) })
  await verdict.getByRole('button', { name: 'Fight again' }).click()
  await expect(verdict).toHaveCount(0)
  await expect(score).toContainText('0 — 0')
  await expect.poll(distance).toBeCloseTo(opening, 1)
  await page.keyboard.press('KeyF')
  await expect.poll(distance).toBeLessThan(opening)
  expect(errors).toEqual([])
})
