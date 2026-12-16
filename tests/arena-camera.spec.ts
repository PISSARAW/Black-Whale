import { expect, test, type Page } from 'playwright/test'
import { installTourCameraCapture } from './helpers/tour-camera'

async function observe(page: Page) {
  const canvas = page.locator('canvas').first()
  await expect(canvas).toBeVisible({ timeout: 45000 })
  await canvas.evaluate((el) => el.setAttribute('data-observe-tour-camera', ''))
  await page.waitForFunction(() => window.tourCameraCapture.current !== null)
  return canvas
}

test('Arena camera switches perspective and remembers the chosen lens', async ({
  page,
  isMobile,
}) => {
  test.slow()
  await installTourCameraCapture(page)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/fr/arena?play=1')
  const enter = page.getByRole('button', { name: 'Entrer dans l’arène' })
  await enter.click()
  const canvas = await observe(page)
  const pullback = () =>
    page.evaluate(() => {
      const { position, at } = window.tourCameraCapture.current!
      return Math.hypot(position[0] - at[0], position[2] - at[1])
    })
  await expect.poll(pullback).toBeGreaterThan(0)
  const camera = page.getByRole('button', { name: 'Caméra et déplacements' })
  if (isMobile) await camera.tap()
  else await camera.click()
  const dialog = page.getByRole('dialog', { name: 'Caméra et déplacements' })
  await dialog.getByRole('button', { name: 'Première personne' }).click()
  const fov = dialog.getByRole('slider').first()
  await fov.press('ArrowRight')
  await dialog.getByRole('checkbox').check()
  await dialog.getByRole('button', { name: 'Reprendre' }).click()
  await expect.poll(pullback).toBeLessThan(0.01)
  await expect.poll(() => page.evaluate(() => window.tourCameraCapture.current?.fov)).toBe(73)
  const yaw = () => page.evaluate(() => window.tourCameraCapture.current!.yaw)
  const before = await yaw()
  if (isMobile) {
    await canvas.evaluate((target) => {
      for (const [type, x] of [
        ['touchstart', 110],
        ['touchmove', 190],
        ['touchend', 190],
      ] as const) {
        const event = new Event(type, { bubbles: true, cancelable: true })
        Object.defineProperty(event, 'changedTouches', {
          value: [{ identifier: 5, target, clientX: x, clientY: 240 }],
        })
        target.dispatchEvent(event)
      }
    })
  } else {
    await canvas.hover()
    await page.mouse.down()
    await page.mouse.move(260, 240, { steps: 3 })
    await page.mouse.up()
    await page.keyboard.press('Tab')
  }
  await expect.poll(async () => Math.abs((await yaw()) - before)).toBeGreaterThan(0.01)
  await page.reload()
  await enter.click()
  await camera.click()
  await expect(dialog.getByRole('button', { name: 'Première personne' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(fov).toHaveValue('73')
  await expect(dialog.getByRole('checkbox')).toBeChecked()
  await dialog.getByRole('button', { name: 'Réinitialiser' }).click()
  await expect(fov).toHaveValue('72')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  expect(errors).toEqual([])
})

test('movement controls move the player and release on blur', async ({ page, isMobile }) => {
  test.slow()
  await installTourCameraCapture(page)
  await page.goto('/arena?play=1')
  await page.getByRole('button', { name: 'Enter the arena' }).click()
  await observe(page)
  const position = () => page.evaluate(() => window.tourCameraCapture.current!.at)
  const start = await position()
  if (isMobile) {
    const stick = page.locator('.arena-world [role="application"]').first()
    await expect(stick).toBeVisible()
    await stick.tap({ trial: true })
    await stick.evaluate((target) => {
      const box = target.getBoundingClientRect()
      const event = new Event('touchstart', { bubbles: true, cancelable: true })
      Object.defineProperty(event, 'changedTouches', {
        value: [
          {
            identifier: 1,
            target,
            clientX: box.left + box.width / 2 + 30,
            clientY: box.top + box.height / 2,
          },
        ],
      })
      target.dispatchEvent(event)
    })
  } else await page.keyboard.down('KeyD')
  const distanceFrom = async (point: readonly number[]) => {
    const now = await position()
    return Math.hypot(now[0] - point[0], now[1] - point[1])
  }
  await expect.poll(() => distanceFrom(start)).toBeGreaterThan(0.04)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  const stopped = await position()
  const count = await page.evaluate(() => window.tourCameraCapture.frames.length)
  await page.waitForFunction((n) => window.tourCameraCapture.frames.length >= n + 3, count)
  expect(await distanceFrom(stopped)).toBeLessThan(0.03)
})
