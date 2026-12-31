import { expect, test } from 'playwright/test'

const register = '/fr/war/kakin-princes'

test('the council keeps the reader’s place while following the royal family and its ties', async ({
  page,
}) => {
  await page.goto(register + '?chapter=383&group=succession')
  const cards = page.locator('.portrait-link')
  await expect(cards).toHaveCount(14)
  await expect(cards.first()).toHaveAttribute('href', '/fr/characters/prince-benjamin?chapter=383')
  const search = page.locator('.search-field input')
  await search.fill('sale sale')
  await expect(cards).toHaveCount(1)
  await expect(cards.first()).toContainText('Salé-salé')
  await search.fill('10')
  await expect(cards).toHaveCount(1)
  await cards.first().click()
  const profile = page.locator('.ledger')
  const name = profile.locator('h2')
  await expect(name).toContainText('Kacho')
  await expect(profile).toContainText('Décès confirmé')
  await profile.locator('.siblings button').filter({ hasText: 'Fugetsu' }).click()
  await expect(name).toContainText('Fugetsu')
  await profile.locator('.family-links button').filter({ hasText: 'Seiko' }).click()
  await expect(name).toContainText('Seiko')
  await expect(profile.locator('.family-links button')).toHaveCount(2)
  await profile.locator('.profile-bar button').first().click()
  await expect(name).toContainText('Fugetsu')
  await page.keyboard.press('Escape')
  await expect(name).toHaveText('Fugetsu')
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
  await page.getByRole('link', { name: 'Registre', exact: true }).click()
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

test('royal council links apartments, households and chapter-specific political ties', async ({
  page,
}) => {
  await page.goto(register + '?chapter=383')
  await expect(page.locator('.royal-council[data-ready=true]')).toBeVisible()
  const cabins = page.locator('.rooms .cabin')
  const ledger = page.locator('.ledger')
  const lit = page.locator('.cabin:not(.down)')
  await expect(cabins).toHaveCount(14)
  await expect(ledger.locator('h2')).toHaveText('Benjamin')
  await expect(ledger.locator('.number')).toHaveAttribute(
    'href',
    /\/fr\/ship\?tier=tier-1&location=tier-1-royal-residential-sector-room-1001&eventId=ch-383-/,
  )
  await page.locator('.family').last().click()
  await expect(page.locator('.routes.horizontal path.conflict')).toHaveCount(1)
  await expect(lit).toHaveCount(2)
  await page.locator('.family').last().click()
  const search = page.locator('.search-field input')
  await search.fill('duazul')
  await expect(lit).toHaveCount(4)
  await search.fill('1002')
  await expect(lit).toHaveCount(1)
  await search.press('Enter')
  await expect(ledger.locator('h2')).toHaveText('Camilla')
  await page.locator('.family').first().click()
  await expect(page.locator('.routes.horizontal path')).toHaveCount(3)
  await expect(lit).toHaveCount(4)
  await ledger.locator('.queen-line').click()
  await expect(ledger.locator('h2')).toHaveText('Duazul')
  await ledger.locator('.back').click()
  await expect(ledger.locator('h2')).toHaveText('Camilla')
  await search.fill('abcd')
  await expect(page.locator('.map-note')).toContainText('Aucun résultat')
  await search.press('Escape')
  await expect(search).toHaveValue('')
  await page.locator('.chapter-picker select').selectOption('362')
  await expect(page.locator('.portrait-link')).toHaveCount(14)
  await expect(cabins).toHaveCount(0)
  await expect(page.locator('a[href*="room-1001"]')).toHaveCount(0)
})

test('royal council keeps the two columns and opens a compact profile on small screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(register + '?chapter=383')
  await expect(page.locator('.royal-council[data-ready=true]')).toBeVisible()
  const rooms = page.locator('.cabin')
  const sheet = page.locator('.ledger')
  const left = await rooms.nth(0).boundingBox()
  const right = await rooms.nth(1).boundingBox()
  expect(left!.y).toBe(right!.y)
  expect(left!.x).toBeLessThan(right!.x)
  async function lastCabinVisible() {
    // WebKit can round the intersection to a fraction of a CSS pixel.
    const cabin = (await rooms.last().boundingBox())!
    expect(cabin.y + cabin.height).toBeLessThanOrEqual(page.viewportSize()!.height + 0.5)
    await expect(rooms.last()).toBeInViewport({ ratio: 0.998 })
  }
  await lastCabinVisible()
  await rooms.nth(9).click()
  await expect(sheet.locator('h2')).toHaveText('Kacho')
  await expect(sheet.locator('.record').first()).not.toBeVisible()
  await sheet.locator('.expand').click()
  await expect(sheet.locator('.political-detail')).toContainText('Alliance protectrice')
  await sheet.locator('.siblings button').click()
  await expect(sheet.locator('h2')).toHaveText('Fugetsu')
  await page.keyboard.press('Escape')
  await expect(sheet.locator('.expand')).toHaveAttribute('aria-expanded', 'false')
  await expect(rooms.nth(10)).toHaveAttribute('aria-pressed', 'true')
  await page.setViewportSize({ width: 375, height: 667 })
  const note = await page.locator('.map-note').boundingBox()
  expect(note!.y + note!.height).toBeLessThanOrEqual((await sheet.boundingBox())!.y)
  await lastCabinVisible()
  await page.setViewportSize({ width: 320, height: 740 })
  await page.locator('.family').last().click()
  await expect(page.locator('.routes.vertical')).toBeVisible()
  await expect(page.locator('.cabin:not(.down)')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(
    'royal council preserves Camilla and her household through the register at ' +
      viewport.width +
      'px',
    async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto(register + '?chapter=383')
      await expect(page.locator('.royal-council[data-ready=true]')).toBeVisible()
      const camilla = page.getByRole('button', { name: 'Camilla, appartement 1002' })
      await camilla.click()
      await page.getByRole('button', { name: 'Maison', exact: true }).click()
      await expect(page.locator('.map-note')).toContainText('Maison de Duazul')
      const heading = page.locator('.ledger h2')
      await page.getByRole('link', { name: 'Registre', exact: true }).click()
      await expect(page.locator('.sections [aria-current]')).toHaveText('Par reine')
      await expect(page.locator('.house-list .current .queen')).toHaveText('Duazul')
      await expect(page.locator('.branches [aria-current]')).toHaveText('Camilla')
      await expect(heading).toHaveText('Camilla')
      await page.getByRole('link', { name: 'Plan', exact: true }).click()
      await expect(camilla).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.cabin:not(.down)')).toHaveCount(4)
      await expect(page.locator('.routes:visible path')).toHaveCount(3)
      await expect(heading).toHaveText('Camilla')
      await page.locator('.view-switch').click()
      await page.locator('.house-list li').filter({ hasText: 'Seiko' }).locator('.jump').click()
      await expect(page.locator('.map-note')).toContainText('Maison de Seiko')
      await expect(page.locator('.cabin:not(.down)')).toHaveCount(2)
      await expect(heading).toHaveText('Kacho')
    },
  )
}

test('royal council opens evidence for an institution without drawing a false alliance', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(register + '?chapter=383&group=ties')
  await expect(page.locator('.royal-council[data-ready=true]')).toBeVisible()
  await page
    .locator('.politics li')
    .filter({ hasText: 'Bureau de la justice' })
    .locator('.jump')
    .click()
  await expect(page.locator('.ledger h2')).toHaveText('Fugetsu')
  await expect(page.locator('.ledger .expand')).toHaveAttribute('aria-expanded', 'true')
  await expect(
    page.locator('.political-detail').filter({ hasText: 'Bureau de la justice' }),
  ).toBeVisible()
  await expect(page.locator('.routes')).toHaveCount(0)
})
