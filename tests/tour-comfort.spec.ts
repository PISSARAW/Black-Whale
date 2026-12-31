import { keepTourControls, revealTourControls } from './helpers/tour-toolbar'
import { expect, test } from 'playwright/test'

test.beforeEach(keepTourControls)

const storageKey = 'black-whale:tour-comfort'

test('changing the carried light in reduced-motion mode preserves movement preferences', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript((key) => {
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(
        key,
        JSON.stringify({ fov: 84, headBob: 0.6, jumpOnly: false, nightLight: 3, quality: 'low' }),
      )
    }
  }, storageKey)
  await page.goto('/tour')
  await expect(page.locator('.tour-toolbar')).toBeVisible({ timeout: 30_000 })
  await revealTourControls(page)
  const options = page.getByRole('button', { name: /Options$/ })
  await options.click()
  const dialog = page.getByRole('dialog')
  const view = dialog.getByRole('slider', { name: /Field of view/ })
  const head = dialog.getByRole('slider', { name: /Head movement/ })
  const jump = dialog.getByRole('checkbox', { name: /Do not walk/ })
  const light = dialog.getByRole('slider', { name: /Light you carry/ })

  await expect(view).toHaveValue('84')
  await expect(head).toHaveValue('0.6')
  await expect(jump).not.toBeChecked()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(view).toHaveValue('62')
  await expect(head).toHaveValue('0')
  await expect(jump).toBeChecked()

  await light.press('ArrowRight')
  await expect(light).toHaveValue('4')
  await page.reload()
  await expect(page.locator('.tour-toolbar')).toBeVisible({ timeout: 30_000 })
  await revealTourControls(page)
  await options.click()
  await expect(light).toHaveValue('4')
  await expect(head).toHaveValue('0')

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(view).toHaveValue('84')
  await expect(head).toHaveValue('0.6')
  await expect(jump).not.toBeChecked()
  await expect(light).toHaveValue('4')
})
