import { expect, test, type Page } from 'playwright/test'
import { installTourCameraCapture } from './helpers/tour-camera'
import { revealTourControls, wakeTour } from './helpers/tour-toolbar'
import { TOUR_CAMERA_TRACE_ATTRIBUTE } from '../apps/web/src/lib/components/tour/TourCameraTrace'

const banquet = '/fr/tour?space=tier-1-banquet-hall&at=-3.6,3.9&heading=-0.08&pitch=-0.12'
const frame = (page: Page) => page.evaluate(() => window.tourCameraCapture.current!)
async function open(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 })
  const canvas = page.locator('#tour-stage-container canvas[data-engine]').first()
  await canvas.waitFor({ state: 'visible', timeout: 90000 })
  await canvas.evaluate((el, attr) => el.setAttribute(attr, ''), TOUR_CAMERA_TRACE_ATTRIBUTE)
  await page.waitForFunction(() => window.tourCameraCapture.current?.spaceId, undefined, {
    timeout: 60000,
  })
  return canvas
}
test.beforeEach(async ({ page }) => {
  await installTourCameraCapture(page)
})
test('first visit, automatic pan, next room, user takeover and saved mode', async ({
  page,
  isMobile,
}) => {
  test.slow()
  const canvas = await open(page, '/fr/tour')
  const welcome = page.locator('.welcome')
  await expect(welcome.locator('div button')).toHaveCount(5)
  await welcome.getByRole('button', { name: 'Cinématique', exact: true }).click()
  await expect(welcome).toHaveCount(0)
  const bar = page.locator('.cinema-bar')
  await expect(bar.locator('.toggle')).toHaveAccessibleName('Mettre en pause')
  const initial = await frame(page)
  await expect
    .poll(async () => Math.abs((await frame(page)).yaw - initial.yaw))
    .toBeGreaterThan(0.03)
  // The 12-second pan advances by at most 100 ms per rendered frame.
  await page.waitForFunction(
    (room) => {
      const current = window.tourCameraCapture.current?.spaceId
      return current && current !== room
    },
    initial.spaceId,
    { timeout: 180_000 },
  )
  const destination = await frame(page)
  const position = { x: isMobile ? 180 : 610, y: 210 }
  if (isMobile) await canvas.tap({ position })
  else await canvas.click({ position })
  await expect(bar.locator('.toggle')).toHaveAccessibleName('Lancer le voyage')
  await wakeTour(page)
  await bar.locator('.next').press('Enter')
  await expect.poll(async () => (await frame(page)).spaceId).not.toBe(destination.spaceId)
  await wakeTour(page)
  await bar.locator('.previous').press('Enter')
  await expect.poll(async () => (await frame(page)).spaceId).toBe(destination.spaceId)
  await open(page, '/fr/tour')
  await expect(welcome).toHaveCount(0)
  await expect(bar.locator('.toggle')).toHaveAccessibleName('Lancer le voyage')
})
test('walkable distances, contextual exit, share and restore camera zoom', async ({
  page,
  isMobile,
}) => {
  test.slow()
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (url: string) => {
          document.documentElement.dataset.lastCopied = url
        },
      },
    }),
  )
  await open(page, banquet + '&zoom=1.8')
  await expect(page.locator('.welcome')).toHaveCount(0)
  await expect(page.locator('.directions .exit')).toHaveCount(1)
  await wakeTour(page)
  await page.locator('.nearby').press('Enter')
  const stops = page.locator('.nearby-dialog .place')
  await expect(stops.first()).toContainText('18 m')
  await expect(stops.filter({ hasText: /Vestibule/ }).first()).toContainText('45 m')
  await page.keyboard.press('Escape')
  const fov = (await frame(page)).fov
  await revealTourControls(page)
  if (isMobile)
    await expect(page.locator('.tour-toolbar .more')).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('button', { name: 'Copier ce point de vue' }).click()
  const url = new URL(await page.evaluate(() => document.documentElement.dataset.lastCopied!))
  expect(url.searchParams.get('zoom')).toBe('1.8')
  await open(page, url.href)
  await expect.poll(async () => (await frame(page)).fov).toBeCloseTo(fov, 1)
  await page.locator('.choose').press('Enter')
  await expect(page.locator('.zoom')).toContainText('180 %')
})
test('cinematic tour starts paused when visitors prefer reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/fr/tour')
  await page.locator('.welcome').getByRole('button', { name: 'Cinématique' }).click()
  await expect(page.locator('.cinema-bar .toggle')).toHaveAccessibleName('Lancer le voyage')
})

test(
  'the exit keeps its proportions after rotation and waking does not quit the tour',
  { tag: '@touch' },
  async ({ page }) => {
    test.slow()
    await open(page, banquet)
    const guide = page.locator('.directions .exit svg path').first()
    await expect(guide).toBeAttached()
    for (const [width, height] of [
      [568, 320],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height })
      await expect
        .poll(async () =>
          page.evaluate(() => {
            const svg = document.querySelector<SVGPathElement>('.directions .exit svg path')
            const canvas = document.querySelector<HTMLCanvasElement>(
              '#tour-stage-container canvas[data-engine]',
            )
            if (!canvas || Math.abs(canvas.width / canvas.height - innerWidth / innerHeight) > 0.03)
              return 0
            return Math.round(svg?.getBBox().width ?? 0)
          }),
        )
        .toBeGreaterThan(50)
      await expect
        .poll(async () => guide.evaluate((el) => el.getBoundingClientRect().width))
        .toBeLessThan(110)
    }
    await page.locator('.wake').click({ timeout: 18000 })
    await expect(page.locator('.wake')).toHaveCount(0)
    await expect(page.locator('.tour-workspace')).toHaveClass(/immersive/)
    await expect(page.locator('.directions .exit')).toHaveCount(1)
  },
)
