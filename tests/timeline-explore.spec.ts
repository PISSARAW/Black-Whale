import { scrollTimeline } from './helpers/timeline'
import { expect, test, type Page } from 'playwright/test'

const pair = '/fr/timeline?compare=kurapika,queen-oito'
const four = pair + ',prince-benjamin,prince-tserriednich'
const chapter = '#event-ch-411-kurapika-opens-the-second-nen-class'
const active = 'article[data-scene][aria-current="step"]'
async function open(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'networkidle' })
  await expect(page.locator(active)).toHaveCount(1)
}
test('a late deep link stays visible and filtering prefers the same day', async ({ page }) => {
  await open(page, pair + chapter)
  const current = page.locator(active)
  await expect(current.locator('h3')).toContainText('ouvre')
  await expect
    .poll(() =>
      current.evaluate((el) =>
        Math.floor(
          el.getBoundingClientRect().top -
            document.querySelector('.track-head')!.getBoundingClientRect().bottom,
        ),
      ),
    )
    .toBeGreaterThanOrEqual(0)
  await page.locator('.shared-toggle').click()
  await expect(page.locator('.period-nav span')).toHaveText('Jour 12')
  await expect(current.locator('.rail.here')).toHaveCount(2)
  const scene = await current.getAttribute('data-scene')
  await page.locator('.mode select').selectOption('story')
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.locator('.shared-toggle')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.mode select')).toHaveValue('story')
  await expect(current).toHaveAttribute('data-scene', scene!)
  await expect(page.locator('article[data-scene]')).toHaveCount(10)
  await expect(
    page.locator('#event-ch-365-zhang-lei-and-tubeppa-approach-room-1014 .stop a'),
  ).toHaveAttribute('href', /location=.*1003/)
})

test('focus, reorder tracks and save one duo among four characters', async ({ page }) => {
  await open(page, four)
  const first = page.locator('.highlight').first()
  await first.click()
  await expect(first).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('article.muted').first()).toBeVisible()
  await first.click()
  await page.locator('.shared-toggle').click()
  const select = page.locator('.pair-choice select')
  await select.selectOption('prince-benjamin,prince-tserriednich')
  await expect(page.locator('article[data-scene]')).toHaveCount(3)
  await page.getByRole('button', { name: 'Modifier', exact: true }).click()
  await page.getByRole('button', { name: 'Déplacer à droite · Kurapika' }).click()
  await page.locator('.apply').click()
  await expect(page.locator('.track-name strong')).toHaveText(['Benjamin', 'Tserriednich'])
  await page.reload({ waitUntil: 'networkidle' })
  await expect(select).toHaveValue('prince-benjamin,prince-tserriednich')
  await expect(page.locator('article[data-scene]')).toHaveCount(3)
  await expect(page.locator('.track-name strong')).toHaveText(['Benjamin', 'Tserriednich'])
  await page.locator('.shared-toggle').click()
  await expect(page.locator('.track-name strong')).toHaveText([
    'Oito',
    'Kurapika',
    'Benjamin',
    'Tserriednich',
  ])
})
test('scrub the voyage, zoom to a clock and locate its scene on Ship', async ({ page }) => {
  await open(page, '/fr/timeline')
  const slider = page.getByRole('slider', { name: 'Frise du voyage' })
  const plus = page.locator('.zoom button').last()
  await plus.click()
  await expect(page.locator('.zoom span')).toHaveText('Jour 1')
  await plus.click()
  await expect(page.locator('.zoom span')).toHaveText('12 h')
  await slider.press('ArrowRight')
  await expect(page.locator(active + ' h3')).toContainText('Woody')
  await expect(page.locator('.time-rail .ship-pointer')).toHaveAttribute('href', /location=.*1014/)
  await expect(page.locator('.ship-pointer .lit')).toHaveCount(1)
  await expect(page.locator('.ruler .range')).toHaveCount(1)
  await page.locator('.zoom button').first().click()
  await page.locator('.zoom button').first().click()
  const box = await slider.boundingBox()
  const y = box!.y + box!.height / 2
  await page.mouse.move(box!.x + 4, y)
  await page.mouse.down()
  await page.mouse.move(box!.x + box!.width - 2, y, { steps: 5 })
  await page.mouse.up()
  await expect(page.locator('.ship-breadcrumb select').first()).toHaveValue('12')
  await slider.press('Home')
  await expect(page.locator('.ship-breadcrumb select').first()).toHaveValue('1')
})

test('reading down hides the mobile toolbar and a swipe advances to the next day', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, pair)
  const shell = page.locator('.timeline-page')
  await page.mouse.move(160, 455)
  await scrollTimeline(page, 320)
  await expect(shell).toHaveClass(/reading-down/)
  await expect(page.locator('.track-name').first()).toBeInViewport()
  await scrollTimeline(page, -125)
  await expect(shell).not.toHaveClass(/reading-down/)
  const list = page.locator('.reading-list')
  await list.evaluate((node) => {
    for (const [type, x] of [
      ['touchstart', 295],
      ['touchend', 65],
    ] as const) {
      const point = { identifier: 1, target: node, clientX: x, clientY: 460 }
      node.dispatchEvent(
        Object.assign(new Event(type, { bubbles: true }), {
          touches: type === 'touchstart' ? [point] : [],
          changedTouches: [point],
        }),
      )
    }
  })
  await expect(page.locator('.period-nav span')).toHaveText('Jour 2')
  await expect(page.locator(active + ' h3')).toBeInViewport()
})
