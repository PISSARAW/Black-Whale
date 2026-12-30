import { expect, test } from 'playwright/test'

for (const width of [390, 1280]) {
  test(
    'TikTok keeps the gallery local and opens a single player at ' + width + 'px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 860 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const contacted: string[] = []
      await page.route(/https:\/\/[^/]*tiktok[^/]*\//, async (route) => {
        contacted.push(route.request().url())
        await route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><title>TikTok</title>',
        })
      })
      await page.goto('/fr/tiktok')
      const gallery = page.locator('.tik-page .shelf')
      const cards = gallery.getByRole('link')
      await expect(cards).toHaveCount(11)
      const first = cards.first()
      const firstUrl = await first.getAttribute('href')
      const lastUrl = await cards.last().getAttribute('href')
      expect(firstUrl).toMatch(/^https:\/\/www\.tiktok\.com\/@aetelion\/video\/\d+$/)
      await expect(page.locator('.tik-page iframe')).toHaveCount(0)
      await expect(page.getByRole('link', { name: 'Suivre sur TikTok' })).toHaveAttribute(
        'href',
        'https://www.tiktok.com/@aetelion',
      )
      await page.getByRole('button', { name: 'Vidéos suivantes' }).click()
      await expect.poll(() => gallery.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
      await page.getByRole('button', { name: 'Vidéos précédentes' }).click()
      await expect.poll(() => gallery.evaluate((el) => el.scrollLeft)).toBeLessThan(2)
      expect(contacted).toEqual([])
      await first.click()
      const player = page.locator('.tik-page iframe')
      await expect(player).toHaveCount(1)
      await expect(player).toHaveAttribute(
        'src',
        'https://www.tiktok.com/player/v1/' + firstUrl?.split('/').pop() + '?autoplay=1&rel=0',
      )
      await expect(
        page.getByRole('button', { name: 'Vidéo précédente', exact: true }),
      ).toBeDisabled()
      await page.getByRole('button', { name: 'Vidéo suivante', exact: true }).click()
      await expect(page.locator('.tik-page .track').nth(1)).toHaveAttribute('aria-pressed', 'true')
      await page.locator('.tik-page .track').last().click()
      await expect(player).toHaveCount(1)
      await expect(
        page.getByRole('link', { name: 'Voir sur TikTok', exact: true }),
      ).toHaveAttribute('href', lastUrl!)
      await expect(page.getByRole('button', { name: 'Vidéo suivante', exact: true })).toBeDisabled()
      await page.getByRole('button', { name: 'Fermer le flux' }).click()
      await expect(player).toHaveCount(0)
      await expect(cards.last()).toBeFocused()
      await expect(cards.last()).toBeInViewport({ ratio: 0.9 })
      await page.getByRole('button', { name: 'Afficher les vidéos TikTok' }).click()
      await expect(player).toHaveAttribute('src', '/tiktok/profile')
      await page.keyboard.press('Escape')
      await expect(player).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    },
  )
}

test('A reading limit removes TikTok posts and still offers the shared spoiler control', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '394', url: baseURL! }])
  await page.goto('/tiktok')
  await expect(page.locator('.tik-page .guard')).toContainText('394')
  await expect(
    page.locator('.tik-page img, .tik-page iframe, .tik-page a[href*="/video/"]'),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Change reading limit' }).click()
  await expect(page.locator('.app-header .spoiler-filter')).toHaveAttribute('open', '')
  await expect(page.getByRole('link', { name: 'Follow on TikTok' })).toBeVisible()
})
