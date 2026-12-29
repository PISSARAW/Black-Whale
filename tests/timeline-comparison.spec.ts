import { expect, test, type Page } from 'playwright/test'

const pair = '/fr/timeline?compare=kurapika,queen-oito'
const active = 'article[data-scene][aria-current="step"]'
const visible = 'article[data-scene]'
async function read(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' })
  await expect(page.locator(active)).toHaveCount(1)
}
test('compare, edit, filter shared scenes and return to the same event', async ({ page }) => {
  await read(page, '/fr/timeline')
  const rows = page.locator(visible)
  const total = await rows.count()
  await page.locator('.compare-action').click()
  const picker = page.locator('.picker')
  const choice = (name: string) =>
    picker.locator('.people-list button').filter({ hasText: name }).first()
  await choice('Kurapika').click()
  await expect(picker.locator('.apply')).toBeDisabled()
  await picker.locator('input').fill('oito')
  await choice('Oito').click()
  await picker.locator('.apply').click()
  await expect(page.locator('.track-name strong')).toHaveText(['Kurapika', 'Oito'])
  expect(new URL(page.url()).searchParams.get('compare')).toBe('kurapika,queen-oito')
  await expect(page.locator(active + ' h3')).toContainText('Woody')
  await expect(page.locator(active + ' .rail.here')).toHaveCount(1)
  await page.locator('.timeline-bar .step').last().click()
  await expect(page.locator(active + ' h3')).toContainText('banquet')
  await expect(page.locator(active + ' .stop a')).toHaveAttribute(
    'href',
    /location=tier-1-banquet-hall/,
  )
  await page.locator(active + ' h3 button').click()
  await expect(page.locator('.scene-dialog h2')).toContainText('banquet')
  await page.keyboard.press('Escape')
  const before = await rows.count()
  expect(before).toBeLessThan(total)
  await page.locator('.shared-toggle').click()
  await expect(page.locator('.shared-toggle')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('article[data-scene]:not(.common)')).toHaveCount(0)
  expect(await rows.count()).toBeLessThan(before)
  await expect(page.locator(active + ' .rail.here')).toHaveCount(2)
  await page.locator('.timeline-toggle').click()
  await expect(page.locator('#ship-event option')).toHaveCount(await rows.count())
  await page.locator('.timeline-toggle').click()
  const id = await page.locator(active).getAttribute('data-scene')
  await page.locator('.mode select').selectOption('story')
  await expect(page.locator('.period-nav span')).toContainText('Chapitre')
  await expect(page.locator(active)).toHaveAttribute('data-scene', id!)
  await page.locator('.ship-actions').getByRole('button', { name: 'Modifier' }).click()
  await choice('Bill').click()
  await choice('Benjamin').click()
  await expect(choice('Tserriednich')).toBeDisabled()
  await picker.locator('.apply').click()
  await expect(page.locator('.track-name')).toHaveCount(4)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
  await page.locator('.leave').click()
  await expect(rows).toHaveCount(total)
  await expect(page.locator(active)).toHaveAttribute('data-scene', id!)
  expect(new URL(page.url()).searchParams.has('compare')).toBe(false)
})

test('day navigation, event links and a saved comparison survive reload', async ({ page }) => {
  await read(page, pair)
  await page.locator('.period-nav button').last().click()
  await expect(page.locator('.period-nav span')).toHaveText('Jour 2')
  await expect(page.locator('.ship-breadcrumb select').first()).toHaveValue('2')
  const scene = await page.locator(active).getAttribute('data-scene')
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.locator(active)).toHaveAttribute('data-scene', scene!)
  await expect(page.locator('.track-name')).toHaveCount(2)
  await page.locator('.period-nav button').first().click()
  await expect(page.locator('.period-nav span')).toHaveText('Jour 1')
  await page.locator('.track-name button').last().click()
  await expect(page.locator('.journeys')).toHaveCount(0)
  await expect(page.locator('.timeline-tools .selection')).toContainText('Kurapika')
  await page.locator('.compare-action').click()
  await expect(page.locator('.chosen')).toContainText('Kurapika')
})

test('English comparison uses only people and scenes revealed by the spoiler cap', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  await read(page, '/timeline?compare=kurapika,morena,queen-oito,kurapika')
  await expect(page.locator('.track-name strong')).toHaveText(['Kurapika', 'Oito'])
  await expect(page.locator('.period-nav span')).toHaveText('Day 1')
  await expect(page.locator(visible)).toHaveCount(3)
  await expect(page.locator('.common[data-scene]')).toHaveCount(1)
  await page.locator('.ship-actions').getByRole('button', { name: 'Edit' }).click()
  await expect(page.locator('.picker')).not.toContainText('Morena')
  await page.keyboard.press('Escape')
  await page.locator('.shared-toggle').click()
  await expect(page.locator(visible)).toHaveCount(1)
  await expect(page.locator('.timeline-bar .step').last()).toBeDisabled()
})
