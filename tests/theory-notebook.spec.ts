import { expect, test, type Page } from 'playwright/test'

const theory = '/theories/silent-majority-kurapika'
const creator = '/theories/creators/oneeyedking-bbeebd45d150'

async function expectNotebook(page: Page) {
  await expect(page.locator('.bw-workspace[data-ready=true] .bw-reader')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test('reads the original theory from its creator and returns from a scenario', async ({ page }) => {
  await page.goto(creator)
  await page
    .locator('#publications a.command.primary[href="' + theory + '"]')
    .first()
    .click()
  await expectNotebook(page)
  await expect(page).toHaveURL(theory)
  await expect(page.locator('.bw-reader .byline a').first()).toHaveAttribute('href', creator)
  const bookmark = page.locator('.reader-title button')
  await bookmark.click()
  await expect(bookmark).toHaveAttribute('aria-pressed', 'true')
  await bookmark.click()
  await expect(bookmark).toHaveAttribute('aria-pressed', 'false')
  await page.locator('.reader-contents select').selectOption('whatif')
  await expect(page).toHaveURL(theory + '#whatif')
  const toggle = page.locator('#whatif .switch')
  await expect(toggle).toBeInViewport()
  await toggle.click()
  await expect(page).toHaveURL(/&whatif=1#whatif$/)
  await expect(toggle).toHaveAttribute('href', /\?chapter=\d+#whatif$/)
  await toggle.click()
  await expect(page).toHaveURL(/\?chapter=\d+#whatif$/)
  await expect(page.locator('#whatif h2')).toBeInViewport()
  await expect(page.locator('#assessment a[href$="#graph"]')).toHaveCount(1)
})

test('keeps chapter limits and downloads a share card from a French deep link', async ({
  page,
}) => {
  await page.goto('/fr' + theory + '?chapter=376&whatif=1#whatif')
  await expectNotebook(page)
  await expect(page.locator('#whatif h2')).toBeInViewport()
  await expect(page.locator('#whatif .switch')).toContainText('Quitter le scénario')
  await expect(page.locator('.bw-reader .byline a').first()).toHaveAttribute(
    'href',
    '/fr' + creator + '?chapter=376',
  )
  await page.locator('.reader-contents select').selectOption('share')
  await page.locator('#share .share > summary').click()
  await expect(page.locator('#share img')).toHaveCount(2)
  for (const image of await page.locator('#share img').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
  }
  const download = page.waitForEvent('download')
  await page.locator('#share a[download]').click()
  expect((await download).suggestedFilename()).toBe('black-whale.png')
})

test('preserves evidence and timestamp links despite unrelated comparison parameters', async ({
  page,
}) => {
  await page.goto(theory + '?track=bw-005&compare=bw-001#evidence')
  await expectNotebook(page)
  await expect(page.locator('#reader-evidence')).toBeInViewport()
  await expect(page.locator('.track-list a[aria-current=page]')).toHaveAttribute('href', theory)
  const filters = page.locator('#evidence [role=group] button:enabled')
  await filters.last().click()
  await expect(filters.last()).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.reader-contents select').selectOption('video-passages')
  await expect(page).toHaveURL(theory + '?track=bw-005&compare=bw-001#video-passages')
  await expect(page.locator('#video-passages')).toBeInViewport()
  await expect(page.locator('.reasoning sup a').first()).toHaveAttribute('href', /[?&]t=\d+s$/)
  await page.getByRole('button', { name: 'Dark mode' }).click()
  await expect(page.locator('.bw-workspace')).toHaveClass(/night/)
})

test('opens a theory without a mystery directly at its discussion', async ({ page }) => {
  const path = '/theories/bw-128-hisoka-could-be-the-final-antagonist-aboard-the-black'
  await page.goto(path + '#discussion-x')
  await expectNotebook(page)
  await expect(page.locator('#discussion-heading')).toBeInViewport()
  await expect(page.locator('.track-list a')).toHaveCount(1)
  await expect(page.locator('.track-list a')).toHaveAttribute('href', path)
  await expect(page.locator('.bw-more')).toHaveAttribute('href', /\/theories\?chapter=\d+#results$/)
  await page.locator('.reader-contents select').selectOption('reader-start')
  await expect(page.locator('#reader-start')).toBeInViewport()
})

test('moves between the mystery reader, the full theory and comparison', async ({ page }) => {
  await page.goto('/mysteries/silent-majority?chapter=420&track=silent-majority-kurapika&mode=read')
  await expectNotebook(page)
  await page.locator('.reader-end a[href*="' + theory + '"]').click()
  await expect(page).toHaveURL(theory)
  await expect(page.locator('#assessment')).toBeVisible()
  await page.locator('.compare-toggle').click()
  await expect(page).toHaveURL(
    /\/mysteries\/silent-majority\?chapter=\d+&track=silent-majority-kurapika&compare=/,
  )
  await expect(page.locator('.compare-toggle')).toHaveAttribute('aria-pressed', 'true')
})
