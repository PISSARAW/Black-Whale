import { expect, test, type Locator, type Page } from 'playwright/test'
import { wakeTour } from './helpers/tour-toolbar'
import { installTourCameraCapture } from './helpers/tour-camera'
import { TOUR_CAMERA_TRACE_ATTRIBUTE } from '../apps/web/src/lib/components/tour/TourCameraTrace'

const start = '/fr/tour?space=tier-1-banquet-hall&at=-3.6,3.9&heading=-0.08&pitch=-0.12'
const camera = (page: Page) => page.evaluate(() => window.tourCameraCapture.current!)

async function showControls(page: Page) {
  // Idle can begin between checking the wake button and reading the workspace.
  const active = page.locator('.tour-workspace:not(.idle)')
  await expect
    .poll(async () => {
      await wakeTour(page)
      return active.isVisible()
    })
    .toBe(true)
}

async function activateVisitControl(button: Locator, touch: boolean) {
  if (touch) {
    await showControls(button.page())
    await button.tap()
    return
  }
  // Focus wakes the controls even if the idle timer fired while Chrome rendered a frame.
  await button.focus()
  await expect(button).toBeFocused()
  await button.press('Enter')
}

async function observe(page: Page) {
  const canvas = page.locator('#tour-stage-container canvas[data-engine]').first()
  await canvas.waitFor({ state: 'visible', timeout: 90000 })
  await canvas.evaluate((el, attr) => el.setAttribute(attr, ''), TOUR_CAMERA_TRACE_ATTRIBUTE)
  await page.waitForFunction(
    () => window.tourCameraCapture.current?.spaceId === 'tier-1-banquet-hall',
  )
  await showControls(page)
  return canvas
}
async function choose(page: Page, name: string) {
  await showControls(page)
  await page.locator('.choose').press('Enter')
  await page.locator('.visit-picker').getByRole('button', { name, exact: true }).click()
  await expect(page.locator('.choose')).toContainText(name)
}

async function pinch(canvas: Locator) {
  // Playwright's touchscreen API supports single taps only.
  await canvas.evaluate((surface) => {
    const { x, y, width, height } = surface.getBoundingClientRect()
    const points = (gap: number) =>
      [-gap, gap].map((dx, identifier) => ({
        identifier,
        target: surface,
        clientX: x + width / 2 + dx,
        clientY: y + height / 2,
      }))
    const gesture = (type: string, touches: TouchInit[], changedTouches = touches) =>
      surface.dispatchEvent(
        Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
          touches,
          changedTouches,
        }),
      )
    gesture('touchstart', points(42))
    gesture('touchmove', points(80))
    gesture('touchend', [], points(80))
  })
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
  if (isMobile) await pinch(canvas)
  else {
    await page.mouse.move(640, 500)
    await expect(page.locator('.destination-ring')).toBeVisible()
    await page.mouse.wheel(0, -215)
  }
  await expect.poll(async () => (await camera(page)).fov).toBeLessThan(original.fov - 3)
  expect((await camera(page)).at).toEqual(original.at)
  await expect(page.locator('.stop')).toHaveCount(0)
  await showControls(page)
  await page.getByRole('button', { name: 'Masquer les flèches', exact: true }).press('Enter')
  await expect(exit).toHaveCount(0)
  await showControls(page)
  await page.locator('.choose').press('Enter')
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
  await showControls(page)
  await page.getByRole('button', { name: 'Afficher les flèches', exact: true }).press('Enter')
  await expect(exit).toBeVisible()
  await showControls(page)
  await page.getByRole('button', { name: 'Masquer les flèches', exact: true }).press('Enter')
  await choose(page, 'Épuré')
  await expect(page.locator('.locator')).toBeHidden()
  // Idle mode preserves keyboard controls while focus remains in the toolbar.
  await canvas.focus()
  await expect(canvas).toBeFocused()
  await expect(page.locator('.wake')).toBeVisible({ timeout: 15000 })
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
  await activateVisitControl(nearby, isMobile)
  await expect(page.locator('.tour-workspace')).not.toHaveClass(/\bidle\b/)
  const places = page.locator('.nearby-dialog .place')
  await expect(places.first()).toContainText(/\d+ m/)
  await page.keyboard.press('Escape')
  await expect(nearby).toBeFocused()
  await nearby.press('Enter')
  await places.first().click()
  await expect(page.locator('button.stop b')).toBeVisible()
  await expect.poll(async () => Math.abs((await camera(page)).yaw + 0.08)).toBeGreaterThan(0.03)
  await page.locator('button.stop').click()
  await activateVisitControl(page.locator('.share-map'), isMobile)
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
  await bar.locator('.next').press('Enter')
  await expect.poll(async () => (await camera(page)).spaceId).not.toBe(before.spaceId)
  await expect(bar.locator('small')).toContainText(/Ch(?:ap)?\.\s*\d+/)
  await activateVisitControl(bar.locator('.notice'), isMobile)
  await expect(page.locator('#evidence-heading')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#evidence-heading')).toBeHidden()
  await expect(bar).toBeVisible()
})
