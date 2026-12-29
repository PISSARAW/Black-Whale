import { expect, test } from 'playwright/test'

const register = '/fr/war/kakin-princes'

test('the council keeps the reader’s place while following the royal family and its ties', async ({
  page,
}) => {
  await page.goto(register + '?chapter=383')
  const cards = page.locator('.portrait-link')
  await expect(cards).toHaveCount(14)
  await expect(cards.first()).toHaveAttribute('href', '/fr/characters/prince-benjamin?chapter=383')
  const search = page.locator('.search-field input')
  if (!(await search.isVisible())) await page.locator('.toggle-search').click()
  await search.fill('sale sale')
  await expect(cards).toHaveCount(1)
  await expect(cards.first()).toContainText('Salé-salé')
  await search.fill('10')
  await expect(cards).toHaveCount(1)
  await cards.first().click()
  const profile = page.locator('.royal-profile')
  const name = profile.locator('h2')
  await expect(name).toContainText('Kacho')
  await expect(profile).toContainText('Décès confirmé')
  await profile.locator('.political-detail button').filter({ hasText: 'Fugetsu' }).click()
  await expect(name).toContainText('Fugetsu')
  await profile.locator('.family-links button').filter({ hasText: 'Seiko' }).click()
  await expect(name).toContainText('Seiko')
  await expect(profile.locator('.family-links button')).toHaveCount(2)
  await profile.locator('.profile-bar button').first().click()
  await expect(name).toContainText('Fugetsu')
  await page.keyboard.press('Escape')
  await expect(profile).not.toBeVisible()
  await expect(search).toHaveValue('10')
})

test('the mobile register keeps the selected view and spoiler cap across chapter changes', async ({
  page,
  context,
  baseURL,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await context.addCookies([{ name: 'userSpoilerLimit', value: '383', url: baseURL! }])
  await page.goto(register + '?chapter=420')
  const ready = page.locator('.royal-council[data-ready=true]')
  await expect(ready).toBeVisible()
  const chapter = page.locator('.chapter-picker select')
  await expect(chapter).toHaveValue('383')
  await expect(chapter.locator('option').first()).toHaveText('383')
  await page.getByRole('link', { name: 'Par reine', exact: true }).click()
  await expect(page.locator('.house-list > li')).toHaveCount(8)
  await expect(page.locator('.branches .person-link')).toHaveCount(14)
  await page.getByRole('link', { name: 'Liens politiques', exact: true }).click()
  await expect(page.locator('.politics > li')).toHaveCount(3)
  await expect(ready).toBeVisible()
  await chapter.selectOption('348')
  await expect(page).toHaveURL(/chapter=348/)
  await expect(page.locator('.politics > li')).toHaveCount(1)
  await expect(page.locator('.politics')).not.toContainText('Fugetsu')
  await expect(page).toHaveURL(/group=ties/)
  await page.getByRole('link', { name: 'Succession', exact: true }).click()
  await expect(page.locator('.portrait-link')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})
