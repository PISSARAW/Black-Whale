import { expect, test, type Page } from 'playwright/test'

const banquet = 'ch-359-the-inaugural-banquet-gathers-the-royal-family'
const active = 'article[data-scene][aria-current="step"]'
const title = '.timeline-bar .event-title'

async function read(page: Page, path = '/fr/timeline') {
  await page.goto(path, { waitUntil: 'networkidle' })
  await expect(page.locator(active)).toHaveCount(1)
}

test('the reader, scene details and cinema keep the reading position', async ({
  page,
  isMobile,
}) => {
  await read(page)
  await expect(page.locator(active + ' h3')).toBeInViewport()
  await expect(page.locator('.ship-expand svg')).toBeVisible()
  await expect(page.locator(title)).toContainText('Départ du navire')
  await page.locator('.timeline-bar .step').last().click()
  await expect(page.locator(title)).toContainText('Woody')
  await expect(page.locator('.desktop-links a[href*="/ship?"]')).toHaveAttribute(
    'href',
    /location=.*1014/,
  )
  const trigger = page.locator(active + ' h3 button')
  const position = await page.evaluate(() => window.scrollY)
  await trigger.click()
  const details = page.locator('dialog.scene-dialog')
  await expect(details.getByRole('heading')).toContainText('Woody')
  if (isMobile) {
    await details.locator('.sheet-handle').click()
    await expect(details.locator('.sheet-handle')).toHaveAttribute('aria-expanded', 'true')
  }
  await page.keyboard.press('Escape')
  await expect(details).toHaveCount(0)
  await expect(trigger).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(position)
  await page.locator('.ship-expand').click()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('dialog[open] h2')).toContainText('banquet')
  await page.getByRole('button', { name: 'Reprendre ici' }).click()
  await expect(page.locator(title)).toContainText('banquet')
  await expect(page).toHaveURL(new RegExp('#event-' + banquet + '$'))
  await page.locator('.timeline-toggle').click()
  await expect(page.locator('#ship-event')).toHaveValue('2')
  await page.locator('#ship-event').selectOption('0')
  await expect(page.locator(title)).toContainText('Départ du navire')
})

test('filters combine with character follow and survive a change of order', async ({ page }) => {
  await read(page)
  const search = page.locator('.finder input')
  const choices = page.locator('.finder [role=option]')
  const selection = page.locator('.timeline-tools .selection')
  const cards = page.locator('article[data-scene]')
  const total = await cards.count()
  await search.fill('1014')
  await choices.filter({ hasText: 'Chambre 1014 (Woble)' }).first().click()
  await expect(selection).toContainText('Chambre 1014')
  await expect(page.locator(title)).toContainText('Woody')
  expect(await cards.count()).toBeLessThan(total)
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.querySelector('article[aria-current]')!.getBoundingClientRect().top -
          document.querySelector('.timeline-tools')!.getBoundingClientRect().bottom,
      ),
    )
    .toBeGreaterThanOrEqual(0)
  await page.locator('.ship-actions').getByRole('button', { name: 'Suivre' }).click()
  await page.locator('.people-list button').filter({ hasText: 'Kurapika' }).click()
  await expect(selection.locator('button')).toHaveCount(2)
  await expect(selection).toContainText('Kurapika')
  const filtered = await cards.count()
  const before = await page.locator(active).getAttribute('data-scene')
  await page.locator('.mode select').selectOption('chronological')
  await expect(cards).toHaveCount(filtered)
  await expect(page.locator(active)).toHaveAttribute('data-scene', before!)
  await selection.locator('button').first().click()
  await expect(selection.locator('button')).toHaveCount(1)
  await selection.locator('button').click()
  await expect(cards).toHaveCount(total)
  await search.click()
  await page.locator('.finder .types').getByText('Nen', { exact: true }).click()
  await choices.filter({ hasText: 'Contagion' }).first().click()
  await expect(selection).toContainText('Contagion')
  await expect(page.locator(active)).toBeInViewport()
})

test('a day-only scene links to its room in Ship and back to the same event', async ({ page }) => {
  await read(page, '/fr/timeline#event-' + banquet)
  await expect(page.locator(title)).toContainText('banquet')
  await expect(page.locator('.ship-breadcrumb select').first()).toHaveValue('1')
  await page.locator(active + ' h3 button').click()
  await page.locator('dialog.scene-dialog a[href*="/ship?eventId="]').click()
  await expect(page).toHaveURL(/location=tier-1-banquet-hall/)
  await expect(page.locator(title)).toContainText('banquet')
  const link = page.locator('.ship-sources a[href*="/timeline#event-"]').first()
  if (!(await link.isVisible()))
    await page.getByRole('button', { name: 'Repères', exact: true }).click()
  await expect(link).toHaveAttribute('href', '/fr/timeline#event-' + banquet)
  if (await link.isVisible()) await link.click()
  else await page.goBack()
  await expect(page.locator('#event-' + banquet + ' article')).toHaveAttribute(
    'aria-current',
    'step',
  )
})

test('the English search respects the chapter limit, including recent searches', async ({
  page,
  context,
  baseURL,
}) => {
  await read(page, '/timeline')
  const search = page.locator('.finder input')
  const choices = page.locator('.finder [role=option]')
  await search.fill('Morena')
  await choices.first().click()
  await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
  await read(page, '/timeline')
  await search.click()
  await expect(choices).toHaveCount(0)
  await search.fill('Morena')
  await expect(page.locator('.finder [role=status]')).toContainText('No results')
  await search.fill('banquet')
  await page.locator('.finder .types').getByText('Events', { exact: true }).click()
  await search.press('Enter')
  await expect(page.locator(title)).toContainText('banquet')
  await expect(page.locator('.ship-breadcrumb select').last()).toHaveValue('359')
})

test('Nen references attached to a whole chapter open its heading', async ({ page }) => {
  await read(page)
  await page.locator('.mode select').selectOption('chronological')
  await page.locator('.finder input').fill('Culdcept')
  await page
    .locator('.finder [role=option]')
    .filter({ hasText: 'Nen · Chapitre 411' })
    .first()
    .click()
  await expect(page).toHaveURL(/#chapter-411$/)
  await expect(page.locator('.mode select')).toHaveValue('story')
  const note = page.locator('#chapter-411 .chapter-hatsu')
  await expect(note).toBeInViewport()
  await expect(note).toContainText('Culdcept')
})

test('collapsing the player keeps the selected scene near the end of the page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Requires enough vertical space for the last two scenes to fit together')
  await page.setViewportSize({ width: 1800, height: 1200 })
  await read(page)
  const cards = page.locator('article[data-scene]')
  const position = (await cards.count()) - 2
  const scene = cards.nth(position)
  const toggle = page.locator('.timeline-toggle')
  await toggle.click()
  await page.locator('#ship-event').selectOption(String(position))
  await expect(scene).toHaveAttribute('aria-current', 'step')
  await toggle.click()
  await expect(page.locator('#ship-event')).toHaveCount(0)
  await expect(scene).toHaveAttribute('aria-current', 'step')
  await page.locator('.timeline-bar .step').last().click()
  await expect(cards.last()).toHaveAttribute('aria-current', 'step')
  await page.locator('.timeline-bar .step').first().click()
  await expect(scene).toHaveAttribute('aria-current', 'step')
})
