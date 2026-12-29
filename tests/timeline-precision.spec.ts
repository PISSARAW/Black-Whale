import { expect, test, type Page } from 'playwright/test'

const meeting = '#event-ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17'
async function open(page: Page, query: string) {
  await page.goto('/fr/timeline' + query, { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.timeline-page')).toHaveAttribute('style', /--tools-height:\s*\d+px/)
}

test('retains the chosen scene when leaving the picker and switching to mobile', async ({
  page,
}) => {
  await open(page, meeting)
  const selected = page.locator(meeting + ' article')
  await expect(selected).toHaveAttribute('aria-current', 'step')
  await page.locator('.compare-action').click()
  await expect(page.locator('.people-list')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.people-list')).toHaveCount(0)
  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: 844 })
    await expect
      .poll(() =>
        selected.evaluate((node) => {
          const top = node.getBoundingClientRect().top
          return (
            top >= document.querySelector('.timeline-tools')!.getBoundingClientRect().bottom - 1 &&
            top < innerHeight / 2
          )
        }),
      )
      .toBe(true)
    await expect(selected).toHaveAttribute('aria-current', 'step')
    await expect(page).toHaveURL(new RegExp(meeting + '$'))
  }
})

test('a lone encounter is illustrated with the matching interactive Ship plan', async ({
  page,
}) => {
  await open(page, '?compare=prince-benjamin,prince-tubeppa,prince-tyson&shared=together' + meeting)
  const detail = page.locator('.meeting-detail')
  await expect(detail.locator('p')).toContainText('Benjamin convoque Tubeppa et Tyson')
  await expect(detail.locator('a')).toHaveAttribute('href', /\/ship\?.*location=.*room-1001/)
  await expect(detail.locator('.plate')).toBeVisible()
  await detail.getByRole('button', { name: 'Aperçu 3D' }).click()
  await expect(detail.locator('select option:checked')).toContainText('Salon')
  const model = detail.locator('.model')
  await model.press('ArrowRight')
  await expect(model).toHaveAttribute('aria-valuenow', '47')
})

test('day 12 offers time windows without treating their centres as observed hours', async ({
  page,
}) => {
  await open(page, '?order=chronological#event-ch-404-halkenburg-s-body-dies')
  await page.locator('.timeline-toggle').click()
  await page.locator('.rail-levels').getByText('Jour', { exact: true }).click()
  const windows = page.getByRole('navigation', { name: 'Scènes sans heure précise' })
  await expect(windows).toContainText('Avant 08:00')
  await expect(page.locator('.ruler .cell.other, .ruler .cursor')).toHaveCount(0)
  const group = windows.getByRole('button', { name: /14:15 – 14:35/ })
  await group.click()
  await expect(group).toContainText('1/14')
  await group.click()
  await expect(group).toContainText('2/14')
  await expect(page.locator('article[aria-current=step] .event-time')).toContainText(
    '14:15 – 14:35',
  )
})

test('the solo journey shows the right room and companions for each stop', async ({ page }) => {
  await open(page, '?follow=prince-tubeppa')
  const rows = page.locator('article[data-scene]')
  await expect(rows).toHaveCount(4)
  await expect(rows.nth(1)).toContainText('Butch fait son rapport à Tubeppa')
  await expect(rows.nth(1).locator('.companions button')).toHaveText(['Butch'])
  await expect(rows.nth(1).locator('.journey-note a')).toHaveAttribute('href', /room-1005/)
  await expect(rows.nth(3).locator('.journey-note a')).toHaveAttribute('href', /room-1001/)
  await expect(page.locator('.time-break').first()).toContainText('11 jours plus tard')
})

test('separate guard posts are never shown as a reunion', async ({ page }) => {
  await open(page, '?compare=coventoba,yushohi,chiyamasi&shared=together')
  await expect(page.locator('article[data-scene]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Voir les parcours séparés' }).click()
  await expect(
    page.locator('#event-ch-413-benjamin-s-soldiers-take-their-pre-martial-law-posts article'),
  ).toHaveClass(/split/)
})

test('a later URL cannot override the reader’s spoiler limit on a floor plan', async ({
  page,
  context,
  baseURL,
}) => {
  const url = '/fr/timeline/plan/tier-1-royal-residential-sector-room-1001'
  await context.addCookies([{ name: 'userSpoilerLimit', value: '340', url: baseURL! }])
  const response = await page.request.get(url + '?through=420')
  expect(response.ok()).toBe(true)
  expect(await response.json()).toEqual([])
})
