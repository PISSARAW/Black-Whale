import { expect, test, type Page } from 'playwright/test'

test.use({ contextOptions: { reducedMotion: 'reduce' } })
test('opens evidence, explores indirect ties and filters the map', async ({ page }) => {
  await page.goto('/fr/war?view=network&chapter=420')
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  await expect(page.locator('.net-node.main')).toHaveText('Kurapika')
  await expect(page.locator('.net-ledger')).toHaveCount(0)
  await page.locator('.net-index-open').click()
  const rows = page.locator('.net-row')
  await rows.filter({ hasText: 'Oito' }).click()
  const proof = page.locator('.net-proof').first()
  await expect(proof).toContainText('continent')
  await expect(proof.locator('a').first()).toHaveAttribute('href', /\/fr\/events\/ch-415-/)
  await expect(proof.locator('a').last()).toHaveAttribute('href', /\/fr\/ship\?eventId=ch-415-/)
  await page.locator('.net-return').click()
  await page.locator('.net-index-open').click()
  await page.locator('.net-depth button').last().click()
  await expect(page.locator('[data-node="prince-benjamin"]')).toBeVisible()
  await toggleRelation(page, 'Alliance')
  await expect(page.locator('[data-node="prince-tubeppa"]')).toHaveCount(0)
  await page.locator('.net-full').click()
  await expect(page.locator('.network-page')).toHaveClass(/full/)
  await page.keyboard.press('Escape')
  await expect(page.locator('.network-page')).not.toHaveClass(/full/)
})

test('restores a saved route and its filters from a shareable URL', async ({ page }) => {
  await page.goto('/fr/war/alliances?chapter=420')
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  await page.locator('.net-tabs > button').nth(1).click()
  const dest = page.locator('.net-intro input')
  await dest.fill('Borksen')
  await dest.press('Enter')
  await expect(page.locator('.net-node.arrival')).toHaveText('Borksen')
  await toggleRelation(page, 'Protection')
  await page.locator('.net-zoom button').last().click()
  await page.locator('.net-save > button').click()
  await page.locator('#view-name').fill('Traversée')
  await page.locator('.net-saved form button').click()
  const url = await page.locator('#net-share').inputValue()
  expect(url).toContain('to=borksen')
  expect(url).toContain('zoom=1.25')
  await page.goto('/fr/war/alliances?actor=queen-oito')
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  await page.locator('.net-save > button').click()
  await page.getByRole('link', { name: /Traversée/ }).click()
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  await expect(page.locator('.net-node.arrival')).toHaveText('Borksen')
  await expect(page.locator('.net-zoom output')).toHaveText('125%')
  await expect(page.locator('.net-legend button').last()).toHaveAttribute('aria-pressed', 'false')
  await toggleRelation(page, 'Rivalité')
  await expect(page.locator('.net-message')).toContainText('Aucun chemin')
})

test('compares dated accounts and applies the spoiler ceiling to a shared URL', async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto('/fr/war/alliances?chapter=405&compare=403')
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  await page.locator('.net-row').filter({ hasText: 'Benjamin' }).click()
  await expect(page.locator('.net-pair')).toContainText('Balsamilco')
  await expect(page.locator('.net-split article').last()).toContainText('conseiller')
  await page.locator('.net-dates select').last().selectOption('404')
  await expect(page.locator('.net-pick select')).toHaveValue('404')
  await expect(page.locator('.net-ledger')).not.toContainText('Lynch')
  await context.addCookies([{ name: 'userSpoilerLimit', value: '370', url: baseURL! }])
  await page.goto('/fr/war/alliances?chapter=420&actor=kurapika&to=borksen')
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  await expect(page.locator('.net-pick select')).toHaveValue('370')
  await expect(page.locator('.network-page')).not.toContainText('Borksen')
  await page.locator('.net-tools input').fill('borksen')
  await expect(page.locator('.net-tools .matches')).toContainText('Aucun résultat')
})

test('navigates the phone view with a faction search and a chapter change', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/war?view=network')
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  const search = page.locator('.net-tools input')
  await search.fill('heilly')
  await search.press('Enter')
  await expect(page.locator('.net-node.main')).toHaveText('Heil-Ly')
  await page.locator('.net-pick select').selectOption('399')
  await expect(page.locator('.net-node.main')).toHaveText('Heil-Ly')
  await expect(page.locator('.network-page')).not.toContainText('Borksen')
  await page.locator('[data-node="phantom-troupe"]').click()
  await expect(page.locator('.net-node.main')).toHaveText('Phantom Troupe')
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390)
})

test('opens the event shown by a thread and keeps the table usable without WebGL', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = new Proxy(get, {
      apply(target, canvas, args) {
        return String(args[0]).startsWith('webgl') ? null : Reflect.apply(target, canvas, args)
      },
    })
  })
  await page.goto('/fr/war/alliances?chapter=420')
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  await expect(page.locator('.net-node.main .medal img')).toBeVisible()
  const tie = page.getByRole('button', { name: /Kurapika · Woble.*Protection/ })
  await tie.focus()
  await expect(page.locator('.net-reading')).toContainText('Protection de Woble')
  await page.keyboard.press('Enter')
  await expect(page.locator('.net-proof').first()).toContainText('Protection de Woble')
  await page.keyboard.press('Escape')
  await expect(page.locator('.net-ledger')).toHaveCount(0)
  await expect(page.locator('.net-reading')).toContainText('Message au continent')
  if (isMobile) {
    await page.getByRole('button', { name: /Kurapika · Oito.*Message au continent/ }).click()
  } else {
    await page.locator('.net-reading').click()
  }
  await expect(page.locator('.net-proof').first()).toContainText('Message au continent')
})

test('keeps the connection handles clear of names on the phone table', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/war/alliances?chapter=420')
  await expect(page.locator('.network-page[data-ready=true]')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const hidden = () =>
    page.locator('.net-tag').evaluateAll((buttons) =>
      buttons
        .filter((button) => {
          const { x, y, width, height } = button.getBoundingClientRect()
          return !button.contains(document.elementFromPoint(x + width / 2, y + height / 2))
        })
        .map((button) => button.getAttribute('aria-label')),
    )
  await expect(page.locator('.net-tag').first()).toBeVisible()
  await expect.poll(hidden).toEqual([])
  await page.locator('.net-depth button').last().click()
  await expect(page.locator('[data-node="prince-benjamin"]')).toBeVisible()
  await expect.poll(hidden).toEqual([])
  await page.locator('.net-filter').click()
  await page.locator('.net-legend button').filter({ hasText: 'Alliance' }).click()
  await expect(page.locator('[data-node="prince-tubeppa"]')).toHaveCount(0)
})

async function toggleRelation(page: Page, name: string) {
  const filters = page.locator('.net-filter')
  const compact = await filters.isVisible()
  if (compact) await filters.click()
  await page.locator('.net-legend').getByRole('button', { name, exact: true }).click()
  if (compact) await filters.click()
}
