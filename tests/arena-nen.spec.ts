import { expect, test, type Page } from 'playwright/test'

async function checkTouchLayout(page: Page) {
  const box = async (selector: string) => {
    const target = page.locator(selector).first()
    await expect(target).toBeVisible()
    return (await target.boundingBox())!
  }
  const stick = await box('.arena-world [role="application"]')
  const panel = await box('[data-nen-focus]')
  expect(panel.x).toBeGreaterThanOrEqual(stick.x + stick.width)
  const actions = await box('.fighting-controls')
  const picker = await box('.app-header .nen-toggle')
  expect(picker.y + picker.height).toBeLessThan(actions.y)
  const audio = await box('.sound-controls')
  const lesson = await box('.arena-lesson')
  expect(audio.y + audio.height).toBeLessThanOrEqual(lesson.y)
}

test('Arena Nen shows En range and clears it in Zetsu on keyboard and touch', async ({
  page,
  isMobile,
}) => {
  test.slow()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/fr/arena?play=1&terrain=tier-3-observation-deck')
  await page.getByRole('button', { name: 'Entrer dans l’arène' }).click()
  const readout = page.locator('[data-nen-focus]')
  await expect(readout).toHaveAttribute('data-nen-focus', 'ten')
  const en = page.locator('[data-arena-nen="en"]')
  const shu = page.locator('[data-arena-nen="shu"]')
  if (isMobile) {
    await expect(shu).toBeInViewport({ ratio: 1 })
    await checkTouchLayout(page)
    await en.tap()
  } else await page.keyboard.press('v+j')
  await expect(readout).toHaveAttribute('data-nen-focus', 'en')
  await expect(readout).toContainText('8 m')
  await expect(readout).toContainText('-7.6/s')
  if (isMobile) {
    await expect(en).toHaveAttribute('aria-pressed', 'true')
    await page.locator('[data-arena-nen="zetsu"]').tap()
  } else await page.keyboard.press('v+c')
  await expect(readout).toHaveAttribute('data-nen-focus', 'zetsu')
  await expect(readout).toContainText('+10/s')
  await expect(readout).not.toContainText('8 m')
  await expect(en).toHaveAttribute('aria-pressed', 'false')
  await expect(shu).toBeDisabled()
  expect(errors).toEqual([])
})

test('the shared Nen search takes keyboard input without firing arena commands', async ({
  page,
  isMobile,
}) => {
  await page.goto('/fr/arena')
  const launcher = page.locator('.app-header .nen-toggle')
  const picker = page.locator('dialog.hatsu-picker')
  await expect(async () => {
    if (!(await picker.isVisible())) await launcher.click()
    await expect(picker.locator('.gate-hint')).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 15000 })
  const field = picker.getByRole('textbox')
  await field.pressSequentially('texture')
  await expect(field).toHaveValue('texture')
  await expect(picker.getByRole('button', { name: /Texture Surprise/ })).toBeDisabled()
  await field.press('Enter')
  await expect(field).toBeFocused()
  await field.fill('bungee')
  await field.press('Enter')
  await expect(picker.locator('.hatsu-detail')).toContainText('Bungee Gum')
  await expect(picker.locator('.voyage-action')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(field).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(launcher).toBeFocused()

  await launcher.press('Enter')
  await expect(picker).toBeVisible()
  const close = picker.locator('button.close')
  if (isMobile) await close.tap()
  else await close.click()
  await expect(launcher).toBeFocused()

  await page.locator('.app-header .menu-toggle').focus()
  if (isMobile) await launcher.tap()
  else await launcher.click()
  await expect(picker).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(launcher).toBeFocused()
})
