import { expect, test, type Page } from 'playwright/test'
import { installTourCameraCapture } from './helpers/tour-camera'
import { TOUR_CAMERA_TRACE_ATTRIBUTE } from '../apps/web/src/lib/components/tour/TourCameraTrace'

const start = '/fr/tour?space=tier-1-banquet-hall&at=-3.6,3.9&heading=-0.08&pitch=-0.12'
const camera = (page: Page) => page.evaluate(() => window.tourCameraCapture.current!)
async function observe(page: Page) {
  const canvas = page.locator('#tour-stage-container canvas[data-engine]').first()
  await canvas.waitFor({ state: 'visible', timeout: 90000 })
  await canvas.evaluate((el, attr) => el.setAttribute(attr, ''), TOUR_CAMERA_TRACE_ATTRIBUTE)
  await page.waitForFunction(
    () => window.tourCameraCapture.current?.spaceId === 'tier-1-banquet-hall',
  )
  return canvas
}
async function choose(page: Page, name: string) {
  await page.locator('.choose').click()
  await page.locator('.visit-picker').getByRole('button', { name, exact: true }).click()
  await expect(page.locator('.choose')).toContainText(name)
}

async function pinch(page: Page) {
  const session = await page.context().newCDPSession(page)
  const points = (gap: number) => [
    { x: 195 - gap, y: 448, id: 0 },
    { x: 195 + gap, y: 448, id: 1 },
  ]
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points(42) })
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points(80) })
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await session.detach()
}

test.beforeEach(async ({ page }) => {
  await installTourCameraCapture(page)
  await page.goto(start)
})

test('camera zoom, arrows, idle controls and saved preferences', async ({ page, isMobile }) => {
  test.slow()
  const canvas = await observe(page)
  const original = await camera(page)
  const exit = page.locator('.directions .exit').first()
  await expect(exit).toBeVisible()
  await expect(exit).toHaveAccessibleName(/\d+ m$/)
  if (isMobile) await pinch(page)
  else {
    await page.mouse.move(640, 500)
    await expect(page.locator('.destination-ring')).toBeVisible()
    await page.mouse.wheel(0, -215)
  }
  await expect.poll(async () => (await camera(page)).fov).toBeLessThan(original.fov - 3)
  expect((await camera(page)).at).toEqual(original.at)
  await expect(page.locator('.stop')).toHaveCount(0)
  await page.getByRole('button', { name: 'Masquer les flèches', exact: true }).click()
  await expect(exit).toHaveCount(0)
  await page.locator('.choose').click()
  await page.getByRole('button', { name: 'Réinitialiser le zoom' }).click()
  await page.locator('.visit-picker').getByRole('button', { name: 'Street View' }).click()
  await expect.poll(async () => (await camera(page)).fov).toBeCloseTo(original.fov, 0)
  await expect(page.locator('#tour-stage-container [role="application"]')).toHaveCount(0)
  await expect(page.locator('.hatsu-dock')).toBeHidden()
  await expect(exit).toHaveCount(0)
  await page.reload()
  await observe(page)
  await expect(page.locator('.choose')).toContainText('Street View')
  await expect(page.locator('.directions')).toHaveCount(0)
  await page.getByRole('button', { name: 'Afficher les flèches', exact: true }).click()
  await expect(exit).toBeVisible()
  await page.getByRole('button', { name: 'Masquer les flèches', exact: true }).click()
  await choose(page, 'Épuré')
  await expect(page.locator('.locator')).toBeHidden()
  await expect(page.locator('.wake')).toBeVisible({ timeout: 11000 })
  if (isMobile) await canvas.tap({ position: { x: 190, y: 560 } })
  else await page.mouse.move(620, 520)
  await expect(page.locator('.wake')).toHaveCount(0)
  await expect(page.locator('.stop')).toHaveCount(0)
  await choose(page, 'Open World')
  if (isMobile)
    await expect(page.locator('#tour-stage-container [role="application"]')).toBeVisible()
  await expect(exit).toHaveCount(0)
})

test('interactive split plan, destinations and museum stops', async ({ page, isMobile }) => {
  test.slow()
  const canvas = await observe(page)
  const full = (await canvas.boundingBox())!
  await choose(page, 'Street View')
  const nearby = page.locator('.nearby')
  if (isMobile) await nearby.tap()
  else await nearby.click()
  const places = page.locator('.nearby-dialog .place')
  await expect(places.first()).toContainText(/\d+ m/)
  await page.keyboard.press('Escape')
  await expect(nearby).toBeFocused()
  await nearby.press('Enter')
  await places.first().click()
  await expect(page.locator('button.stop b')).toBeVisible()
  await expect.poll(async () => Math.abs((await camera(page)).yaw + 0.08)).toBeGreaterThan(0.03)
  await page.locator('button.stop').click()
  await page.locator('.share-map').click()
  const split = page.locator('.split-panel')
  await expect(split).toBeVisible()
  const box = (await canvas.boundingBox())!
  if (isMobile) expect(box.height).toBeLessThan(full.height)
  else expect(box.width).toBeLessThan(full.width)
  await split.locator('.control-group button').nth(2).click()
  await expect(split.locator('.reset')).not.toContainText('100%')
  const target = split.getByRole('button', { name: /Vestibule de la salle de banquet/ }).first()
  await target.focus()
  await target.press('Enter')
  await expect.poll(async () => (await camera(page)).spaceId).not.toBe('tier-1-banquet-hall')
  await split.locator('header button').click()
  await expect.poll(async () => await canvas.boundingBox()).toEqual(full)
  await choose(page, 'Musée')
  const bar = page.locator('.museum-bar')
  await expect(bar).toBeVisible()
  await expect(page.locator('.directions')).toHaveCount(0)
  const before = await camera(page)
  await bar.locator('.next').click()
  await expect.poll(async () => (await camera(page)).spaceId).not.toBe(before.spaceId)
  await expect(bar.locator('small')).toContainText(/Ch(?:ap)?\.\s*\d+/)
  await bar.locator('.notice').click()
  await expect(page.locator('#evidence-heading')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#evidence-heading')).toBeHidden()
  await expect(bar).toBeVisible()
})
