import { expect, test } from 'playwright/test'

test('Arena takes the selected site models from the deck to the moving camera', async ({
  page,
  isMobile,
}) => {
  test.slow()
  const errors: string[] = []
  const legacy: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('request', (req) => {
    if (/(feitan|hisoka)[^/]*\.glb/i.test(req.url())) legacy.push(req.url())
  })
  await page.goto('/fr/arena')
  const preview = page.locator('.ring canvas')
  await expect(preview).toHaveAttribute('data-models', '2', { timeout: 60000 })
  const next = page.getByRole('button', { name: 'Ton combattant · Suivant' })
  for (let i = 0; i < 5; i++) await next.click()
  await expect(page.locator('.lineup div').first()).toContainText(/feitan/i)
  const play = page.locator('.quick-play')
  await expect(play).toHaveAttribute('href', /fighter=feitan&enemy=hisoka/)
  await play.click()
  const canvas = page.locator('.arena-world canvas[data-duel]')
  await expect(canvas).toHaveAttribute('data-duel', 'feitan-hisoka', { timeout: 60000 })
  await expect(page.locator('.ring')).toHaveCount(0)
  const target = page.locator('.arena-world .reticle')
  await expect(target).toHaveAttribute('style', /left: [\d.]+%/)
  const before = await target.getAttribute('style')
  if (isMobile) await page.locator('[data-arena-action="rush"]').tap()
  else await page.keyboard.press('KeyF')
  await expect(target).not.toHaveAttribute('style', before!)
  await expect(target).toHaveClass(/locked/)
  expect(errors).toEqual([])
  expect(legacy).toEqual([])
})

test('a held guard follows a change of direction through the next Ryu shift', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'uses the default keyboard mapping')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/fr/arena?play=1&terrain=tier-3-observation-deck')
  await page.getByRole('button', { name: 'Entrer dans l’arène' }).click()
  await expect(page.locator('.arena-world canvas[data-duel]')).toBeVisible({ timeout: 60000 })
  const cue = page.locator('.arena-world .cue')
  await page.keyboard.down('KeyQ')
  await page.keyboard.down('Space')
  await expect(cue).toContainText('←')
  await page.keyboard.up('KeyQ')
  await page.keyboard.down('KeyS')
  await expect(cue).toContainText('↓')
  await page.keyboard.up('KeyS')
  await page.keyboard.up('Space')
  expect(errors).toEqual([])
})
