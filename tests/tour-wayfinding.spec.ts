import { keepTourControls, revealTourControls } from './helpers/tour-toolbar'
import { expect, test, type Page } from 'playwright/test'
import { installTourCameraCapture } from './helpers/tour-camera'
import { TOUR_CAMERA_TRACE_ATTRIBUTE } from '../apps/web/src/lib/components/tour/TourCameraTrace'

test.beforeEach(keepTourControls)

async function observe(page: Page) {
  const canvas = page.locator('#tour-stage-container canvas[data-engine]').first()
  await canvas.waitFor({ state: 'visible', timeout: 90000 })
  await canvas.evaluate((el, attr) => el.setAttribute(attr, ''), TOUR_CAMERA_TRACE_ATTRIBUTE)
  await page.waitForFunction(
    () => window.tourCameraCapture.current?.spaceId === 'tier-1-banquet-hall',
  )
  return canvas
}

const read = (page: Page) => page.evaluate(() => window.tourCameraCapture.current!)
const share = async (page: Page) => {
  await revealTourControls(page)
  await page
    .locator('.tour-toolbar')
    .getByRole('button', { name: 'Copier ce point de vue' })
    .click()
  return new URL(await page.evaluate(() => document.documentElement.dataset.lastCopied!))
}

test('walk, orient, share and change chapters in the same room', async ({ page, isMobile }) => {
  test.slow()
  await installTourCameraCapture(page)
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (url: string) => {
          document.documentElement.dataset.lastCopied = url
        },
      },
    }),
  )
  await page.goto('/fr/tour?space=tier-1-banquet-hall&at=-3.6,3.9&heading=-0.08&pitch=-0.12')
  const canvas = await observe(page)
  const { width, height } = page.viewportSize()!
  await expect(page.locator('.tour-workspace')).toHaveClass(/immersive/)
  expect(await canvas.boundingBox()).toMatchObject({ width, height, x: 0, y: 0 })
  await expect(page.locator('.directions .exit').first()).toBeVisible()
  await expect.poll(async () => (await read(page)).yaw).toBeCloseTo(-0.08, 3)
  const start = await read(page)
  const point = { x: Math.round(width * 0.52), y: Math.round(height * 0.62) }
  if (isMobile) await canvas.tap({ position: point })
  else await canvas.click({ position: point })
  await expect.poll(async () => (await read(page)).at[1]).toBeLessThan(start.at[1] - 0.1)
  await expect(page.getByRole('button', { name: 'Arrêter la marche' })).toBeHidden({
    timeout: 30000,
  })
  const url = await share(page)
  expect(url.searchParams.get('eventId')).toBeTruthy()
  expect(Number(url.searchParams.get('pitch'))).toBeCloseTo(-0.12, 3)
  const at = url.searchParams.get('at')!.split(',').map(Number)
  await page.goto(url.href)
  await observe(page)
  await expect.poll(async () => (await read(page)).at[1]).toBeCloseTo(at[1], 2)
  expect((await read(page)).at[0]).toBeCloseTo(at[0], 2)
  expect((await read(page)).yaw).toBeCloseTo(-0.08, 3)
  await page.getByRole('button', { name: 'Recentrer la vue vers le nord' }).click()
  await expect.poll(async () => (await read(page)).yaw).toBeCloseTo(0, 4)
  expect(Number((await share(page)).searchParams.get('pitch'))).toBe(0)
  await page.getByRole('button', { name: 'Réduire la mini-carte' }).click()
  await expect(page.locator('.locator .map')).toHaveCount(0)
  await page.getByRole('button', { name: 'Afficher la mini-carte' }).click()
  await page.locator('.locator .expand').click()
  const plan = page.getByRole('dialog', { name: 'Plans', exact: true })
  await expect(plan).toBeVisible()
  await plan.getByRole('button', { name: /Fermer/ }).click()
  await page.locator('.scene-tools > summary').click()
  const arrows = page.getByRole('checkbox', { name: 'Flèches de sortie' })
  await arrows.uncheck()
  await expect(page.locator('.directions')).toHaveCount(0)
  await arrows.check()
  await page.locator('.scene-tools > summary').click()
  await revealTourControls(page)
  await page.locator('.tour-toolbar summary').click()
  const chapters = page.getByRole('combobox', { name: 'Chapitre', exact: true })
  const previous = await chapters.inputValue()
  await chapters.selectOption({ index: 0 })
  await expect(page.locator('.tour-toolbar summary')).not.toHaveAttribute(
    'aria-label',
    new RegExp(previous + '$'),
  )
  await expect.poll(async () => (await read(page)).at[1]).toBeCloseTo(at[1], 2)
  await page.locator('.tour-toolbar summary').click()
  await page.locator('.directions .exit').first().click()
  const stop = page.getByRole('button', { name: 'Arrêter la marche' })
  await stop.click()
  await expect(stop).toBeHidden()
})
