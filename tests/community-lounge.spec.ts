import { expect, test } from 'playwright/test'

test('walks an avatar between rooms with a following camera and an overhead view', async ({
  page,
}) => {
  await page.goto('/fr/community', { waitUntil: 'domcontentloaded' })
  const canvas = page.locator('.world canvas')
  const rooms = page.locator('.world nav')
  await expect(page.locator('.world')).toHaveAttribute('data-state', 'ready', { timeout: 35000 })
  await expect(canvas).toHaveAttribute('data-camera', /.+/)
  const camera = await canvas.getAttribute('data-camera')
  await rooms.getByText('Théories').click()
  await expect(page.locator('.pane h2')).toHaveText('Théories')
  await expect(page).toHaveURL(/salon=theories/)
  await expect(canvas).not.toHaveAttribute('data-camera', camera!)
  await expect.poll(async () => Number(await canvas.getAttribute('data-x'))).toBeLessThan(-0.15)
  await page.getByRole('button', { name: 'Vue du dessus' }).click()
  await expect(page.getByRole('button', { name: 'Suivre mon avatar' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.getByRole('button', { name: 'Suivre mon avatar' }).click()
  await canvas.focus()
  await page.keyboard.down('ArrowDown')
  try {
    const z = await canvas.getAttribute('data-z')
    await expect(canvas).not.toHaveAttribute('data-z', z!)
  } finally {
    await page.keyboard.up('ArrowDown')
  }
  await rooms.getByText('Discussions').click()
  await expect(
    page.getByRole('link', { name: /Se connecter avec son profil Hunter/ }),
  ).toHaveAttribute('href', '/fr/hunter')
  await expect(page.locator('.community')).toHaveCount(1)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(1)
})

test('filters creators, saves a theory locally and retains the community links without WebGL', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        if (type.startsWith('webgl')) return null
        return Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.goto('/fr/community?chapter=390', { waitUntil: 'domcontentloaded' })
  const pane = page.locator('.pane')
  const fallback = page.locator('.world[data-state="fallback"]')
  await expect(fallback).toBeVisible({ timeout: 30000 })
  await fallback.locator('nav').getByText('Théories').click()
  const story = pane.locator('.story').first()
  await expect(story.locator('.story-body')).toHaveAttribute('href', /chapter=390/)
  const title = await story.locator('h3').innerText()
  await story.locator('.bookmark').click()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(fallback).toBeVisible({ timeout: 30000 })
  await pane.getByText('Favoris', { exact: true }).click()
  await expect(story.locator('h3')).toHaveText(title)
  await expect(story.locator('.bookmark')).toHaveAttribute('aria-pressed', 'true')
  await fallback.locator('nav').getByText('Créateurs').click()
  await pane.getByRole('button', { name: 'Rechercher' }).click()
  const names = pane.locator('section strong')
  const name = await names.first().innerText()
  await pane.getByRole('searchbox').fill(name)
  await expect(names.first()).toHaveText(name)
  await pane.getByRole('searchbox').fill('zzzzzz-no-match')
  await expect(names).toHaveCount(0)
  await pane.getByRole('button', { name: 'Réseaux et RSS' }).click()
  await expect(pane.locator('a[rel="me external"]').first()).toBeVisible()
  await expect(pane.getByRole('link', { name: /RSS/ })).toHaveCount(2)
  await page.goto('/community?salon=games', { waitUntil: 'domcontentloaded' })
  await expect(pane.locator('h2')).toHaveText('Games')
  await expect(pane.locator('.game').first()).toBeVisible()
})

test('opens a 3D marker, orbits the camera and restores the room after fullscreen', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/fr/community', { waitUntil: 'domcontentloaded' })
  const world = page.locator('.world')
  await expect(world).toHaveAttribute('data-state', 'ready', { timeout: 35000 })
  const canvas = world.locator('canvas')
  const cinema = world.locator('.pin').filter({ hasText: 'Cinéma' })
  if (await cinema.isVisible()) await cinema.click()
  else
    await world
      .getByRole('navigation', { name: 'Salons' })
      .getByRole('button', { name: 'Cinéma' })
      .click()
  await expect(page.locator('.pane h2')).toHaveText('Cinéma')
  await expect(canvas).toHaveAttribute('data-z', '-7.60')
  await expect(page.locator('.pane a[href$="#watch"]').first()).toBeVisible()
  const box = await canvas.boundingBox()
  if (!box) throw Error('Missing canvas')
  const x = box.x + box.width * 0.3
  const y = box.y + box.height * 0.6
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 72, y, { steps: 4 })
  await page.mouse.up()
  await expect
    .poll(async () => Math.abs(Number(await canvas.getAttribute('data-bearing'))))
    .toBeGreaterThan(0.35)
  await world.getByRole('button', { name: 'Plein écran' }).click()
  await expect(world).toHaveClass(/expanded/)
  await world.getByRole('button', { name: 'Réduire', exact: true }).click()
  await expect(world).not.toHaveClass(/expanded/)
  await expect(page.locator('.pane h2')).toHaveText('Cinéma')
})
