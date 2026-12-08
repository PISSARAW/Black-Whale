import { expect, test, type Locator, type Page } from 'playwright/test'

const suite = (number: number) => `tier-1-royal-residential-sector-room-${number}`
async function selectedEventId(page: Page) {
  await page.goto('/fr/ship')
  const timeline = page.getByRole('button', { name: /^Chronologie/i })
  const events = page.getByLabel('Choisir un événement', { exact: true })
  await expect(async () => {
    if (!(await events.isVisible())) await timeline.click()
    await expect(events).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 30_000 })
  await expect(events.locator('option').first()).toBeAttached()
  await events.selectOption({ index: 0 })
  await expect(page).toHaveURL(/eventId=/)
  return new URL(page.url()).searchParams.get('eventId')!
}

async function roomIndex(plan: Locator) {
  const index = plan.locator('details.room-index')
  if ((await index.getAttribute('open')) === null) await index.locator('summary').click()
  return index
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type.startsWith('webgl') || type === 'experimental-webgl') return null
        return Reflect.apply(getContext, this, [type, ...args])
      },
    })
  })
})

test('FR opens the room plan by keyboard and returns to the newly selected room on the ship map', async ({
  page,
}) => {
  const event = await selectedEventId(page)
  await page.goto(`/fr/tour?space=${suite(1014)}&eventId=${event}`)
  const stage = page.locator('#tour-stage-container')
  await expect(stage.getByRole('alert')).toContainText('WebGL')
  await expect(stage.locator('canvas')).toHaveAttribute('tabindex', '-1')
  await expect(stage.locator('canvas')).toHaveJSProperty('inert', true)

  const open = stage.getByRole('button', { name: 'Ouvrir le plan', exact: true })
  await open.focus()
  await page.keyboard.press('Enter')
  const plan = page.getByRole('dialog')
  await expect(plan).toBeVisible()
  await expect(plan.getByRole('combobox').first()).toHaveValue('tier-1')
  await expect(plan.locator('[aria-current="location"]')).toContainText('Chambre 1014')
  await page.keyboard.press('Escape')
  await expect(plan).toBeHidden()
  await expect(open).toBeFocused()

  await open.press('Enter')
  await expect(plan).toBeVisible()
  const index = await roomIndex(plan)
  const next = index.getByRole('button', { name: /^Rejoindre Chambre 1013/ })
  await next.focus()
  await page.keyboard.press('Enter')
  await expect(plan).toBeHidden()
  await open.click()
  await expect(plan.locator('[aria-current="location"]')).toContainText('Chambre 1013')
  await page.keyboard.press('Escape')

  const back = stage.getByRole('link', { name: 'Retour à la carte', exact: true })
  await back.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/fr/ship' &&
      url.searchParams.get('tier') === 'tier-1' &&
      url.searchParams.get('location') === suite(1013) &&
      url.searchParams.get('eventId') === event,
  )
  await expect(page.getByRole('link', { name: /^Y aller à pied/ })).toHaveAttribute(
    'href',
    new RegExp(`space=${suite(1013)}`),
  )
})

test('EN links a vestibule to its parent deck and catalogued room on the ship map', async ({
  page,
}) => {
  const event = await selectedEventId(page)
  const location = 'tier-1-king-living-quarters'
  await page.goto(`/tour?space=${location}-vestibule&eventId=${event}`)
  const stage = page.locator('#tour-stage-container')
  await expect(stage.getByRole('alert')).toContainText('WebGL')
  await stage.getByRole('button', { name: 'Open plan', exact: true }).click()
  const plan = page.getByRole('dialog')
  await expect(plan.getByRole('combobox').first()).toHaveValue('interior-king-quarters')
  const index = await roomIndex(plan)
  await expect(index.locator('[aria-current="location"]')).toContainText('Royal Vestibule')
  await page.keyboard.press('Escape')
  const back = stage.getByRole('link', { name: 'Back to ship map', exact: true })
  await expect(back).toHaveAttribute(
    'href',
    `/ship?tier=tier-1&location=${location}&eventId=${event}`,
  )
  await back.click()
  await expect(page.getByRole('link', { name: /^Walk this room/ })).toHaveAttribute(
    'href',
    new RegExp(`space=${location}`),
  )
})
