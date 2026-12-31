import { test, expect } from 'playwright/test'
test('Discover respects interests, local favorites and spoiler limits', async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(150000)
  page.on('pageerror', (err) => console.error(err.message))
  await page.setViewportSize({ width: 375, height: 820 })
  await page.goto('/fr/discover/feed', { waitUntil: 'domcontentloaded' })
  const feed = page.locator('.bw-feed')
  const cards = feed.locator('article')
  await expect(cards).toHaveCount(12, { timeout: 60000 })
  await expect(feed.getByRole('button', { name: 'Pour toi' })).toBeEnabled({ timeout: 60000 })
  await feed.locator('summary').click()
  await feed.getByRole('button', { name: '+ Théories' }).click()
  await expect(cards.first()).toHaveClass('theory')
  await feed.locator('summary').click()
  await cards
    .first()
    .getByRole('button', { name: /Favori/ })
    .click()
  await feed.getByText('Abonnements et favoris', { exact: true }).click()
  await expect(cards).toHaveCount(1)
  await cards.first().getByText('Masquer').click()
  await expect(cards).toHaveCount(0)
  await feed.getByText('Réafficher les contenus masqués').click()
  await expect(cards).toHaveCount(1)
  await feed.getByText('Actualités', { exact: true }).click()
  await expect(cards).toHaveCount(12)
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(375)
  await page.screenshot({ path: '/tmp/discover-mobile.png' })
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.goto('/discover/feed', { waitUntil: 'networkidle' })
  await expect(cards.first()).toHaveClass('theory')
  await page.screenshot({ path: '/tmp/discover-desktop.png' })
  await context.addCookies([{ name: 'userSpoilerLimit', value: '0', url: baseURL! }])
  await page.goto('/discover/feed?chapter=420')
  await expect(feed.getByText(/No visible items/)).toBeVisible()
  await expect(cards).toHaveCount(0)
})

test('Discover searches, follows topics, saves chapters and restores hidden stories', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1440, height: 940 })
  await page.goto('/fr/discover/feed', { waitUntil: 'domcontentloaded' })
  const feed = page.locator('.bw-feed')
  const button = (name: string) => feed.getByRole('button', { name, exact: true })
  const lead = feed.locator('.df-lead h3 a')
  await expect(button('Sujet suivant')).toBeEnabled({ timeout: 60000 })
  const headline = await lead.innerText()
  await button('Sujet suivant').click()
  await expect(lead).not.toHaveText(headline)
  await button('Sujet précédent').click()
  await expect(lead).toHaveText(headline)
  await page.keyboard.press('/')
  const field = feed.getByRole('searchbox')
  await expect(field).toBeFocused()
  await field.fill('kurapika')
  await button('Suivre « kurapika »').click()
  await expect(button('Ne plus suivre « kurapika »')).toHaveAttribute('aria-pressed', 'true')
  await button('Abonnements et favoris').click()
  await expect(feed.locator('article').first()).toBeVisible()
  await button('Pour toi').click()
  await button('Chapitres').click()
  await field.fill('Chapitre 359')
  await expect(feed.locator('article')).toHaveCount(1)
  await expect(feed.locator('article h3 a')).toHaveAttribute('href', '/fr/chapters/359')
  await feed
    .locator('article')
    .getByRole('button', { name: /Favori/ })
    .click()
  await button('Favoris').click()
  await expect(feed.locator('article')).toHaveCount(1)
  await button('Liste').click()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(button('Liste')).toHaveAttribute('aria-pressed', 'true', { timeout: 60000 })
  await expect(button('Favoris')).toHaveAttribute('aria-pressed', 'true')
  await expect(feed.locator('article h3 a')).toHaveAttribute('href', '/fr/chapters/359')
  await feed
    .locator('article')
    .getByRole('button', { name: /Plus d’options/ })
    .click()
  await feed.getByRole('dialog').getByRole('button', { name: 'Masquer' }).click()
  await expect(feed.locator('article')).toHaveCount(0)
  await button('Annuler').click()
  await expect(feed.locator('article')).toHaveCount(1)
  await feed.locator('summary').click()
  await button('Ne plus suivre kurapika').click()
  await page.keyboard.press('Escape')
  await expect(feed.locator('details')).not.toHaveAttribute('open', '')
  expect(errors).toEqual([])
})

test('Discover keeps cards unique and the controls usable from phone to desktop', async ({
  page,
}) => {
  await page.goto('/discover/feed', { waitUntil: 'domcontentloaded' })
  const feed = page.locator('.bw-feed')
  await expect(feed.getByRole('button', { name: 'For you' })).toBeEnabled({ timeout: 60000 })
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 375, 430, 600, 601, 768, 820, 960, 1101, 1280, 1536]) {
    await page.setViewportSize({ width, height: 860 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    expect(
      await feed
        .locator('h1')
        .evaluate(
          (el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight),
        ),
    ).toBeLessThan(1.1)
  }
  await page.setViewportSize({ width: 375, height: 820 })
  await feed.getByRole('button', { name: 'Search Discover' }).click()
  await feed.getByRole('searchbox').fill('zzzz-unmatched')
  await expect(feed.getByText('No results in this selection')).toBeVisible()
  await feed.getByRole('button', { name: 'Clear search' }).click()
  await feed.getByRole('button', { name: 'Show more' }).click()
  const links = await feed
    .locator('article h3 a')
    .evaluateAll((nodes) => nodes.map((el) => el.getAttribute('href')))
  expect(new Set(links).size).toBe(24)
  await feed.getByRole('button', { name: 'Cinema', exact: true }).click()
  await expect(feed.locator('article:not(.film)')).toHaveCount(0)
  await feed
    .locator('article')
    .first()
    .getByRole('button', { name: /Favorite/ })
    .click()
  await feed.getByRole('button', { name: 'Favorites', exact: true }).click()
  await expect(feed.locator('article.film')).toHaveCount(1)
})
