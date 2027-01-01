import { expect, test } from 'playwright/test'
import { TOUR_AWAKENING_STORAGE_KEY } from '../apps/web/src/lib/tour/awakening'
import { engageTourDrag, installTourCameraCapture } from './helpers/tour-camera'

test(
  'Grimmel fires in first person and sends the visitor into the target at impact',
  { tag: '@keyboard' },
  async ({ page }) => {
    test.slow()
    await installTourCameraCapture(page)
    await page.addInitScript((key) => localStorage.setItem(key, 'true'), TOUR_AWAKENING_STORAGE_KEY)
    await page.goto(
      '/tour?hatsu=grimmel-the-dissonance&grimmel=practice&space=tier-1-royal-residential-sector-room-1009-living&world=free',
    )
    await engageTourDrag(page)
    await page.waitForFunction(() => {
      const frame = window.tourCameraCapture.current
      return frame?.at[0] === 0.08 && frame.at[1] === -0.65
    })
    await page.keyboard.press('t')
    await expect(page.getByText('Aim at a character and use your Hatsu')).toBeVisible()

    await page.keyboard.press('h')
    const capture = () => page.evaluate(() => window.tourCameraCapture.frames)
    await expect
      .poll(async () => (await capture()).some((frame) => frame.grimmel?.phase === 'impact'), {
        timeout: 15_000,
      })
      .toBe(true)

    const frames = await capture()
    const draw = frames.find((frame) => frame.grimmel?.phase === 'draw')
    const flight = frames.find((frame) => frame.grimmel?.phase === 'flight')
    const impact = frames.find((frame) => frame.grimmel?.phase === 'impact')
    expect(draw?.at).toEqual([0.08, -0.65])
    expect(flight?.at).toEqual(draw?.at)
    expect(flight?.grimmel).toMatchObject({ targetId: 'cast:balsamilco-might', bodyId: null })
    expect(impact?.at).toEqual([0.08, -4.88])
    expect(impact?.yaw).toBeCloseTo(Math.PI)
    expect(impact?.grimmel).toMatchObject({
      bodyId: 'cast:balsamilco-might',
      formerBodyIds: ['cast:prince-halkenburg'],
    })

    await page.keyboard.down('ArrowUp')
    await expect
      .poll(() => page.evaluate(() => window.tourCameraCapture.current?.at[1] ?? -4.88))
      .toBeGreaterThan(-4.52)
    await page.keyboard.up('ArrowUp')
    await page.mouse.up()
    expect(await page.evaluate(() => window.tourCameraCapture.current?.grimmel?.bodyId)).toBe(
      'cast:balsamilco-might',
    )
  },
)
