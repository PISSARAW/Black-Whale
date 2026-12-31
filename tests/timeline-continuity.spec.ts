import { scrollTimeline } from './helpers/timeline'
import { expect, test, type Page } from 'playwright/test'

const pair = '/fr/timeline?compare=kurapika,queen-oito'
const four = pair + ',prince-benjamin,prince-tserriednich'
const firstClass = '#event-ch-411-kurapika-opens-the-second-nen-class'
const active = 'article[aria-current="step"]'
async function open(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' })
  await expect(page.locator(active)).toHaveCount(1)
}

test('reloading retains a room and a tracked character', async ({ page }) => {
  await open(page, '/fr/timeline')
  const count = await page.locator('article[data-scene]').count()
  await page.locator('.finder input').fill('1014')
  await page
    .locator('.finder [role=option]')
    .filter({ hasText: 'Chambre 1014 (Woble)' })
    .first()
    .click()
  await page.locator('.ship-actions').getByRole('button', { name: 'Suivre', exact: true }).click()
  await page.locator('.people-list button').filter({ hasText: 'Kurapika' }).click()
  const filters = page.locator('.timeline-tools .selection button')
  await expect(filters).toHaveCount(2)
  const before = await page.locator('article[data-scene]').count()
  expect(before).toBeLessThan(count)
  await page.reload({ waitUntil: 'networkidle' })
  await expect(filters).toHaveText(['Chambre 1014 (Woble)', 'Kurapika'])
  await expect(page.locator('article[data-scene]')).toHaveCount(before)
  await filters.first().click()
  await expect(page).not.toHaveURL(/filter=/)
  await expect(page).toHaveURL(/follow=kurapika/)
})

test('scrolling updates a deep link even after jumping to a day', async ({ page }) => {
  await open(page, four)
  await page.locator('.period-nav button').last().click()
  const before = page.url()
  await page.mouse.move(260, 435)
  await scrollTimeline(page, 1650)
  await expect.poll(() => page.url()).not.toBe(before)
  const id = await page.locator(active).getAttribute('data-scene')
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.locator(active)).toHaveAttribute('data-scene', id!)
  await expect(page.locator('.track-name')).toHaveCount(4)
})

test('a visit to Ship preserves the exact shared scene, participants and filter', async ({
  page,
}) => {
  await open(page, pair + firstClass)
  await page.locator('.shared-toggle').click()
  const selected = page.locator(active)
  await expect(selected.locator('.event-time')).toContainText('≈ 13:50')
  const id = await selected.getAttribute('data-scene')
  await page.locator('.time-rail .ship-pointer').click()
  await expect(page).toHaveURL(/\/fr\/ship\?.*location=.*1014/)
  await page.getByRole('link', { name: 'Retour à la chronologie' }).click()
  await expect(page.locator('.shared-toggle')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.track-name strong')).toHaveText(['Kurapika', 'Oito'])
  await expect(selected).toHaveAttribute('data-scene', id!)
  await page.locator('.leave').click()
  await expect(selected.locator('.event-time')).toContainText('≈ 13:50')
  await selected.locator('.event-time').click()
  await expect(page.locator('.date-evidence')).toContainText('Heure estimée')
  await expect(page.locator('.date-evidence')).toContainText('Hunterpedia')
  await expect(page.locator('.date-evidence a')).toHaveAttribute('href', /\/events\/ch-415/)
})

test('browsing a portrait follows its appearances and next shared scene', async ({ page }) => {
  await open(page, four)
  const current = page.locator(active)
  const initial = await current.getAttribute('data-scene')
  await page.locator('.highlight').first().click()
  const focus = page.locator('.journey-focus')
  await expect(focus).toContainText('1014')
  await focus.getByRole('button', { name: 'Apparition suivante · Kurapika' }).click()
  await expect(current).not.toHaveAttribute('data-scene', initial!)
  await expect(current.locator('.rail').first()).toHaveClass(/here/)
  await focus.getByRole('button', { name: 'Apparition précédente · Kurapika' }).click()
  await expect(current).toHaveAttribute('data-scene', initial!)
  await focus.locator('.meeting').click()
  await expect(current.locator('.rail.here')).toHaveCount(2)
  await focus.locator('.close').click()
  await expect(focus).toHaveCount(0)
})

test('one zoomable scale covers the whole crossing and previews grouped scenes', async ({
  page,
}) => {
  await open(page, '/fr/timeline')
  const ruler = page.locator('.ruler input')
  await expect(page.locator('.tick.cluster').first()).toBeVisible()
  await ruler.click({ position: { x: 1, y: 21 } })
  const hint = page.locator('.rail-hint')
  await expect(hint).toContainText('Départ du navire')
  await expect(hint.locator('img')).toBeVisible()
  await expect(hint).toBeInViewport({ ratio: 1 })
  await hint.getByRole('button', { name: 'Repère suivant' }).click()
  await expect(hint).toContainText('Woody')
  await hint.locator('.dismiss').click()
  await page.locator('.timeline-toggle').click()
  await expect(page.locator('.reading-bar input[type=range]')).toHaveCount(1)
  await page.locator('.rail-levels').getByText('56 jours').click()
  await expect(page.locator('.ruler .cell')).toHaveCount(56)
  await expect(page.locator('.ruler .waters')).toHaveText('J21')
  await page.locator('.rail-levels').getByText('Chapitres').click()
  await expect(page.locator('.zoom span')).toHaveText('Chap. 359')
  await page.locator('.rail-levels').getByText('Heure').click()
  await expect(page.locator('.zoom span')).toHaveText('12 h')
  await expect(page.locator('.range')).toHaveCount(1)
})

test('the current cast comes first and their actual meeting survives reload', async ({ page }) => {
  const scene = '#event-ch-417-benjamin-infects-tubeppa-and-tyson-with-tsk-17'
  await open(page, '/fr/timeline' + scene)
  await page.locator('.compare-action').click()
  const names = page.locator('.people-list .person-name')
  for (const [i, name] of ['Benjamin', 'Tubeppa', 'Tyson'].entries()) {
    await expect(names.nth(i)).toHaveText(name)
    await names.nth(i).click()
  }
  await page.locator('.apply').click()
  await page.locator('.shared-toggle').click()
  await page.locator('.pair-choice select').selectOption('together')
  await expect(page.locator('article[data-scene]')).toHaveCount(1)
  await expect(page.locator(scene + ' .reunion .here')).toHaveCount(3)
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.locator('.pair-choice select')).toHaveValue('together')
  await expect(page.locator(scene + ' .reunion')).toHaveAttribute('aria-current', 'step')
})

test('a call from another room is not a shared stop', async ({ page }) => {
  const id = '#event-ch-365-zhang-lei-and-tubeppa-approach-room-1014'
  await open(page, '/fr/timeline?compare=prince-tubeppa,prince-benjamin' + id)
  const scene = page.locator(id + ' article')
  await expect(scene).toHaveClass(/split/)
  await expect(scene.locator('.here')).toHaveCount(2)
  await expect(scene.locator('.meeting')).toHaveCount(0)
  await page.locator('.shared-toggle').click()
  await expect(scene).toHaveCount(0)
  await expect(page.locator(active + ' h3')).toContainText('Benjamin infecte')
})

test('the rail and character controls share space on a phone', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 390, height: 844 })
  await open(page, four)
  const portrait = page.locator('.highlight').first()
  await portrait.click()
  await expect(page.locator('.journey-focus')).toBeVisible()
  await page.locator('.timeline-toggle').click()
  const frames = page.locator('.rail-still')
  await expect(frames.first()).toBeVisible()
  if (isMobile) {
    await expect(page.locator('.journey-focus')).toHaveCount(0)
    const gap = await page
      .locator('.track-head')
      .evaluate(
        (node) =>
          document.querySelector('.reading-bar')!.getBoundingClientRect().top -
          node.getBoundingClientRect().bottom,
      )
    expect(gap).toBeGreaterThan(340)
    await page.setViewportSize({ width: 390, height: 664 })
    await expect(page.locator('.track-head')).toBeInViewport()
    await expect(page.locator('.reading-bar')).toBeInViewport()
    const space = await page
      .locator('.track-head')
      .evaluate(
        (node) =>
          document.querySelector('.reading-bar')!.getBoundingClientRect().top -
          node.getBoundingClientRect().bottom,
      )
    expect(space).toBeGreaterThan(170)
    await portrait.click()
    await expect(page.locator('.reading-bar')).not.toHaveClass(/expanded/)
    await expect(page.locator('.journey-focus')).toBeVisible()
  } else {
    await expect(page.locator('.journey-focus')).toBeVisible()
    const frame = frames.last()
    const target = await frame.getAttribute('aria-label')
    await frame.click()
    await expect(page.locator('.ruler input')).toHaveAttribute('aria-valuetext', target!)
  }
})
