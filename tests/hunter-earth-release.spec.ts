import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from 'playwright/test'
async function openAtlas(page: Page, path: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path)
  const earth = page.locator('.earth')
  await expect(earth.locator('canvas.ready')).toBeVisible()
  return earth
}
test('Hunter Earth · keyboard search keeps the shared edition', async ({ page }) => {
  const earth = await openAtlas(page, '/fr/earth?chapter=190')
  const search = earth.locator('.finder input')
  await search.fill('Yorknew City')
  await search.press('ArrowDown')
  const first = earth.locator('#earth-results button').first()
  await expect(first).toBeFocused()
  await first.press('Enter')
  await expect(earth.locator('.card')).toBeVisible()
  await expect(earth.locator('.card a[href*="place=he-047"]')).toHaveAttribute(
    'href',
    '?place=he-047&chapter=190',
  )
  await search.fill('Black Whale')
  await expect(earth.locator('#earth-results button')).toHaveCount(0)
})

test('Hunter Earth · answer once and finish the daily round', async ({ page }) => {
  const earth = await openAtlas(page, '/earth?chapter=359')
  await earth.getByRole('button', { name: 'Atlas menu', exact: true }).click()
  const quiz = earth
    .locator('details')
    .filter({ has: page.locator('summary').filter({ hasText: 'Hunter challenges' }) })
    .last()
  await quiz.locator('summary').first().click()
  await quiz.getByRole('button', { name: /Daily challenge/ }).click()
  for (let i = 1; i <= 5; i++) {
    await expect(quiz.locator('h3')).toContainText(i + '/5')
    const choices = quiz.locator('button[aria-pressed]')
    await choices.first().click()
    await expect(choices.first()).toHaveAttribute('aria-pressed', 'true')
    await expect(choices.last()).toHaveAttribute('aria-disabled', 'true')
    await quiz.getByRole('button', { name: 'Continue', exact: true }).click()
  }
  await expect(quiz.locator('h3')).toHaveText(/Score · [0-5]\/5/)
})

test('Hunter Earth · private notes stay in their reading edition', async ({ page }) => {
  const earth = await openAtlas(page, '/earth?chapter=190&place=he-047')
  const card = earth.locator('.card')
  await card.getByText('Add a contribution', { exact: true }).click()
  await card.getByLabel('Reason or note').fill('Private field note')
  await card.getByRole('button', { name: 'Save locally' }).click()
  await expect(card.getByText('Saved locally', { exact: true })).toBeVisible()
  await earth.getByRole('button', { name: 'Atlas menu', exact: true }).click()
  await earth.locator('summary').filter({ hasText: 'Community notebook' }).click()
  await expect(earth.locator('#earth-panel')).toContainText('Private field note')
  await expect(earth.locator('#earth-panel a[download="hunter-earth-proposals.json"]')).toHaveCount(
    0,
  )
  await openAtlas(page, '/earth?chapter=39')
  await earth.getByRole('button', { name: 'Atlas menu', exact: true }).click()
  await earth.locator('summary').filter({ hasText: 'Community notebook' }).click()
  await expect(earth.locator('#earth-panel')).not.toContainText('Private field note')
})

test('Hunter Earth · preview and PNG sizes respect the selected edition', async ({
  page,
  isMobile,
}) => {
  const earth = await openAtlas(page, '/earth?chapter=39')
  await earth.getByRole('button', { name: 'Atlas menu', exact: true }).click()
  await earth.locator('summary').filter({ hasText: 'Export & print' }).click()
  const preview = earth.getByAltText('Atlas preview')
  await expect(preview).toBeVisible()
  await preview.evaluate(async (el) => {
    await (el as HTMLImageElement).decode()
  })
  expect(decodeURIComponent((await preview.getAttribute('src')) ?? '')).not.toContain('Yorknew')
  const width = isMobile ? 1920 : 3840
  await earth
    .getByLabel('PNG', { exact: true })
    .selectOption({ label: width === 1920 ? '1920 × 1080' : '3840 × 2160' })
  await earth.getByRole('button', { name: 'Prepare PNG', exact: true }).click()
  const ready = earth.getByRole('button', { name: 'Download PNG', exact: true })
  await expect(ready).toBeVisible({ timeout: 20000 })
  const [download] = await Promise.all([page.waitForEvent('download'), ready.click()])
  const bytes = await readFile(await download.path())
  expect(bytes.subarray(1, 4).toString()).toBe('PNG')
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([width, (width * 9) / 16])
})
