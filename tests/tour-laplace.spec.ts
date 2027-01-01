import { keepTourControls } from './helpers/tour-toolbar'
import { expect, test } from 'playwright/test'
import { TOUR_AWAKENING_STORAGE_KEY } from '../apps/web/src/lib/tour/awakening'
import { engageTourCamera, installTourCameraCapture } from './helpers/tour-camera'
import type { TourCameraSample } from '../apps/web/src/lib/components/tour/TourCameraTrace'

test.beforeEach(keepTourControls)

const simulationKey = 'black-whale:tour:simulation:v1'
const distance = (a: TourCameraSample['at'], b: TourCameraSample['at']) =>
  Math.hypot(a[0] - b[0], a[1] - b[1])

test(
  'Laplace returns the POV and replays its walk under the hovering Nen beast',
  { tag: '@keyboard' },
  async ({ page }) => {
    // CI renders with a software GPU. Both phases need ten seconds of scene
    // time, which can take much longer than ten wall-clock seconds.
    test.setTimeout(300_000)
    await page.setViewportSize({ width: 900, height: 650 })

    await installTourCameraCapture(page)
    await page.addInitScript((key) => {
      localStorage.setItem(key, 'true')
      // Keep the entry heading stable when headless Chrome recentres the mouse.
      HTMLCanvasElement.prototype.requestPointerLock = () => Promise.resolve()
    }, TOUR_AWAKENING_STORAGE_KEY)
    await page.goto('/tour?hatsu=parallel-future&space=tier-1-banquet-hall&world=free')
    const canvas = page.locator('#tour-stage-container canvas').first()
    await expect(canvas).toBeVisible({ timeout: 45_000 })

    const nen = page.getByRole('button', { name: /^Nen · (ten|zetsu)$/i })
    await nen.click()
    await page.getByRole('button', { name: 'Zetsu', exact: true }).click()
    await nen.click()
    await engageTourCamera(page)

    await page.keyboard.press('h')
    const current = () => page.evaluate(() => window.tourCameraCapture.current!)
    await expect.poll(async () => (await current()).laplace?.phase).toBe('vision')
    const origin = await page.evaluate(() =>
      window.tourCameraCapture.frames.find((frame) => frame.laplace?.phase === 'vision')!,
    )
    const saved = await page.evaluate((key) => localStorage.getItem(key), simulationKey)
    expect(origin.laplace?.beastY).toBeNull()

    // The open aisle is behind the starting point. Ahead, the banquet table
    // can stop the camera before it has walked a metre.
    await page.keyboard.down('ArrowDown')
    await expect
      .poll(async () => distance((await current()).at, origin.at), { timeout: 30_000 })
      .toBeGreaterThan(1)
    await page.keyboard.up('ArrowDown')
    await page.keyboard.press('t')
    await expect(page.getByRole('button', { name: 'Nen · ten' })).toBeVisible()
    await expect.poll(async () => (await current()).laplace?.elapsed).toBeGreaterThan(2)
    expect(await page.evaluate((key) => localStorage.getItem(key), simulationKey)).toBe(saved)

    await expect
      .poll(async () => (await current()).laplace?.phase, { timeout: 120_000 })
      .toBe('replay')
    const firstReplay = await page.evaluate(() =>
      window.tourCameraCapture.frames.find((frame) => frame.laplace?.phase === 'replay')!,
    )
    expect(distance(firstReplay.at, origin.at)).toBeLessThan(0.1)
    expect(distance(firstReplay.laplace!.doubleAt!, origin.at)).toBeLessThan(0.1)
    expect(firstReplay.laplace?.doubleVisible).toBe(false)
    expect(firstReplay.laplace?.beastY).toBeGreaterThan(firstReplay.position[1])
    await expect(page.getByRole('button', { name: 'Nen · zetsu' })).toBeVisible()

    await page.keyboard.down('ArrowUp')
    await expect
      .poll(
        async () => {
          const frame = await current()
          return Boolean(
            frame.laplace?.doubleVisible &&
            frame.laplace.doubleAt &&
            distance(frame.at, frame.laplace.doubleAt) > 1 &&
            distance(frame.at, origin.at) > 0.35,
          )
        },
        { timeout: 30_000 },
      )
      .toBe(true)
    await page.keyboard.up('ArrowUp')
    await page.keyboard.press('t')
    await expect(page.getByRole('button', { name: 'Nen · ten' })).toBeVisible()
    expect((await current()).laplace?.phase).toBe('replay')
    await page.mouse.up()

    await expect
      .poll(async () => (await current()).laplace?.phase, { timeout: 120_000 })
      .toBe('idle')
    expect((await current()).laplace?.beastY).toBeNull()
    expect((await current()).laplace?.doubleAt).toBeNull()
  },
)
