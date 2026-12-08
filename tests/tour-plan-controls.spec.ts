import { expect, test, type Page } from 'playwright/test'
import { disableWebGl } from './helpers/disable-webgl'

const navigation = (page: Page) => page.getByRole('navigation', { name: 'Navigation de la visite' })
const enterPlan = async (page: Page) => {
  await disableWebGl(page)
  await page.goto('/fr/tour?deck=tier-1')
  await expect(page.locator('#tour-stage-container').getByRole('alert')).toContainText('WebGL')
  const open = navigation(page).getByRole('button', { name: /^Plans\b/ })
  const dialog = page.getByRole('dialog', { name: 'Plans', exact: true })
  await open.click()
  await expect(dialog).toBeVisible()
  return dialog
}

test('single clicks bring an off-screen plan crossing into view', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 })
  const dialog = await enterPlan(page)
  const zoom = dialog.getByRole('button', { name: 'Agrandir', exact: true })
  const pan = dialog.getByRole('group', { name: 'Déplacement dans le plan' })
  const right = pan.getByRole('button', { name: 'Déplacer la vue vers la droite' })
  const drawing = dialog.locator('.drawing')
  await expect(right).toBeDisabled()
  await zoom.click({ clickCount: 3 })
  await expect(dialog.getByRole('button', { name: 'Voir tout le plan' })).toContainText('274%')

  const crossingIndex = await drawing.evaluate((viewport) => {
    const visible = viewport.getBoundingClientRect()
    return [...viewport.querySelectorAll('.crossing')].findIndex((marker) => {
      const markerRect = marker.getBoundingClientRect()
      return (
        markerRect.left > visible.right &&
        markerRect.top > visible.top &&
        markerRect.bottom < visible.bottom
      )
    })
  })
  expect(crossingIndex).toBeGreaterThanOrEqual(0)
  const crossing = drawing.locator('.crossing').nth(crossingIndex)
  const bounds = (await drawing.boundingBox())!
  const rightEdge = bounds.x + bounds.width
  expect((await crossing.boundingBox())!.x).toBeGreaterThan(rightEdge)
  for (let step = 0; step < 5; step++) {
    const before = (await crossing.boundingBox())!
    if (before.x + before.width < rightEdge) break
    await right.click()
    await expect.poll(async () => (await crossing.boundingBox())!.x).toBeLessThan(before.x)
  }
  await expect(crossing).toBeInViewport()
  const marker = (await crossing.boundingBox())!
  expect(marker.x).toBeGreaterThan(bounds.x)
  expect(marker.x + marker.width).toBeLessThan(rightEdge)
  await expect(dialog).toBeVisible()
  await expect(navigation(page).getByRole('combobox')).toHaveValue('tier-1')
})

test('at 320 px keyboard panning leaves the room index and navigation available', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: 320, height: 740 })
  const dialog = await enterPlan(page)
  const levels = dialog.getByRole('combobox', { name: 'Niveau à afficher' })
  await levels.selectOption('tier-2')
  const surface = dialog.locator('.pan-surface')
  // Changing decks remounts the viewport. Let its first resize lay out the
  // unzoomed plan before sending the zoom key.
  await expect(surface).toHaveCSS('transform', /^matrix\(1, 0, 0, 1, /)
  const zoom = dialog.getByRole('button', { name: 'Agrandir', exact: true })
  await zoom.focus()
  await page.keyboard.press('Enter')
  await expect(dialog.getByRole('button', { name: 'Voir tout le plan' })).toContainText('140%')
  const controls = dialog.getByRole('group', { name: 'Déplacement dans le plan' })
  const left = controls.getByRole('button', { name: 'Déplacer la vue vers la gauche' })
  const x = async () => (await surface.boundingBox())!.x
  const before = await x()
  if (isMobile) await left.focus()
  else await page.keyboard.press('Tab')
  await expect(left).toBeFocused()
  await page.keyboard.press('Enter')
  await expect.poll(x).toBeGreaterThan(before)
  const after = await x()
  await page.keyboard.press('ArrowRight')
  await expect.poll(x).toBeLessThan(after)
  await expect(left).toBeFocused()
  await expect(dialog).toBeVisible()
  await expect(navigation(page).getByRole('combobox')).toHaveValue('tier-1')
  expect(await dialog.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(320)
  for (const control of await controls.getByRole('button').all()) {
    const box = (await control.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(320)
    expect(box.width).toBeGreaterThanOrEqual(44)
    expect(box.height).toBeGreaterThanOrEqual(44)
  }

  const index = dialog.locator('.room-index')
  await expect(index).not.toHaveAttribute('open', '')
  await index.locator('summary').press('Enter')
  await index.getByRole('searchbox').fill('projection')
  const room = index.getByRole('button', { name: 'Rejoindre Salle de projection' })
  await expect(room).toBeVisible()
  await room.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(navigation(page).getByRole('combobox')).toHaveValue('tier-2')
})
