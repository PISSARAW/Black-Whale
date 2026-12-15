import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { prepareRazor, store, walkToSite } from './card-browser-fresh-scenes.mjs'
import { activities, button, press, state } from './card-browser-island-scenes.mjs'

const scene = (page) => page.locator('.island-panel .exploration-view[aria-busy="false"]')
const worldCanvas = (page) => scene(page).locator('canvas[tabindex="0"]')

async function exitSector(page) {
  if (!(await state(page)).sector) return
  const close = button(page, 'Fermer les actions de terrain')
  if (await close.isVisible()) await press(close)
  await press(button(page, 'Retour à l’île'))
  await scene(page).waitFor({ timeout: 75_000 })
}

export async function verifyFreshRazorGym(page) {
  const { points } = JSON.parse(readFileSync(process.env.GREED_QUEST_FIXTURES, 'utf8'))
  await page.getByRole('radio', { name: 'Gon Freecss', exact: true }).check()
  const initial = (await state(page)).book
  assert.deepEqual(initial.specified, [])
  assert.deepEqual(initial.free, [])
  assert.deepEqual(initial.flags, [])
  await press(button(page, /^Commencer l’exploration/))
  await scene(page).waitFor({ timeout: 75_000 })
  console.log('NOUVELLE PARTIE · Shiso, Gon, aucun prérequis et classeur vide.')
  await walkToSite(page, '67', points['67'])
  await playGym(page)

  await exitSector(page)
  await walkToSite(page, '68', points['68'])
  const cave = await activities(page)
  const tide = button(cave, 'Attendre la marée du matin')
  if (await tide.isVisible()) await press(tide)
  await press(button(cave, 'Convertir l’entrée · 002'))
  await store(page, '002', 'imposée')
  assert.ok((await state(page)).book.specified.some(({ id }) => id === '002'))
  console.log(
    'Carte 002 · accès par le sentier, conversion à marée basse et rangement en poche imposée vérifiés.',
  )
}

async function playGym(page) {
  const court = await prepareRazor(page)
  const position = (await state(page)).position
  const explorationCanvas = await worldCanvas(page).elementHandle()
  await press(button(court, 'Lancer l’entre-deux'))
  const gym = page.getByRole('region', { name: 'Match de Razor dans le gymnase 3D' })
  const canvas = scene(page).getByLabel('Parquet 3D de Soufrabi')
  await gym.getByRole('group', { name: 'Déplacement sur le parquet' }).waitFor({ timeout: 45_000 })
  assert.ok(
    await canvas.evaluate((surface) => (surface.getContext('webgl2')?.drawingBufferWidth ?? 0) > 0),
  )
  assert.ok(await canvas.evaluate((surface, previous) => surface === previous, explorationCanvas))
  assert.equal(await scene(page).locator('canvas').count(), 1)
  assert.equal(await page.getByRole('region', { name: 'Actions sur le terrain' }).count(), 0)
  console.log('GYMNASE 3D · même scène WebGL et panneau d’exploration fermé.')
  if (process.env.GREED_RAZOR_SCREENSHOT)
    await scene(page).screenshot({
      path: process.env.GREED_RAZOR_SCREENSHOT,
      type: 'jpeg',
      quality: 91,
    })

  await button(gym, 'Activer la visée souris').click()
  await page.waitForFunction(
    () => document.pointerLockElement?.getAttribute('aria-label') === 'Parquet 3D de Soufrabi',
  )
  await page.evaluate(() => document.exitPointerLock())
  await button(gym, 'Activer la visée souris').waitFor()
  const { x, y, width, height } = await canvas.boundingBox()
  await page.mouse.move(x + width * 0.358, y + height * 0.5)
  await gym
    .locator('[data-court-aim]')
    .filter({ hasText: /^Diable nº 1$/ })
    .waitFor()
  await page.mouse.down()
  await button(gym, 'Lâcher le ballon').waitFor()
  await page.mouse.up()
  const incoming = gym.locator('[data-court-phase="pirate"]')
  await incoming.waitFor({ timeout: 20_000 })
  await canvas.focus()
  await page.waitForFunction(() => {
    if (!document.querySelector('[data-razor-court] [data-court-phase="pirate"]')) return false
    window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }))
    window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true }))
    return true
  })
  await gym
    .getByRole('status')
    .filter({ hasText: /La balle tombe.*la récupère/ })
    .waitFor({ timeout: 25_000 })
  assert.match(await gym.getByText(/^Balle ·/).textContent(), /Terrain 7–6/)
  console.log(
    'COMMANDE DIRECTE · visée sur un adversaire, lancer à la souris et tir de Razor évité par une esquive.',
  )

  const controlled = gym.getByLabel('Joueur contrôlé')
  if ((await controlled.inputValue()) !== 'Gon') {
    await controlled.selectOption('Gon')
    await canvas.focus()
    await page.keyboard.down('w')
    await page.waitForTimeout(740)
    await page.keyboard.up('w')
    await throwAt(gym, canvas, { name: 'Gon', key: 'k' })
    await gym
      .getByRole('status')
      .filter({ hasText: /Gon reçoit la passe/ })
      .waitFor()
  }

  await throwAt(gym, canvas, { name: 'Diable nº 2', key: 'j' })
  await gym
    .getByRole('status')
    .filter({ hasText: /Gon est touché/ })
    .waitFor({ timeout: 25_000 })
  await press(button(gym, 'Back · Gon'))
  assert.equal(await button(gym, /^Back ·/).count(), 0)
  console.log('BACK · Gon touché et sorti, retour effectif, droit à Back consommé.')

  await throwAt(gym, canvas, { name: 'Diable nº 3', key: 'j' })
  await receivePirates(gym, canvas)
  await throwAt(gym, canvas, { name: 'Diable nº 4', key: 'j' })
  await receivePirates(gym, canvas)
  await gym
    .getByRole('status')
    .filter({ hasText: /Gon reçoit, Killua le soutient et Hisoka stabilise/ })
    .waitFor()
  console.log('RÉCEPTION À TROIS · formation et réception déclenchées au clavier.')

  await throwAt(gym, canvas, { name: 'Razor', key: 'v' })
  await receivePirates(gym, canvas)
  for (let index = 5; index <= 6; index++) {
    await throwAt(gym, canvas, { name: `Diable nº ${index}`, key: 'j' })
    await receivePirates(gym, canvas)
  }
  await throwAt(gym, canvas, { name: 'Razor', key: 'v' })
  await gym
    .getByRole('status')
    .filter({ hasText: /Razor renvoie le Jajanken/ })
    .waitFor()
  await readyKey(gym, canvas, { label: 'Renvoyer le rebond avec le Bungee Gum', key: 'v' })
  await page.waitForFunction(
    () => window.cardAudit.status().book.flags.includes('razor'),
    undefined,
    { timeout: 20_000 },
  )
  assert.match((await state(page)).message, /Razor est battu/)
  console.log('REBOND · Hisoka renvoie la balle et la victoire révèle la grotte.')
  await press(button(gym, 'Quitter le terrain'))
  assert.ok(
    await worldCanvas(page).evaluate(
      (surface, previous) => surface === previous,
      explorationCanvas,
    ),
  )
  assert.deepEqual((await state(page)).position, position)
}

async function readyKey(gym, canvas, { label, key }) {
  const page = gym.page()
  await canvas.focus()
  await page
    .waitForFunction(
      ({ name, shortcut }) => {
        const root = document.querySelector('[data-razor-court]')
        if (!root) return false
        const control = [...root.querySelectorAll('button')].find(
          (item) => item.textContent.trim() === name,
        )
        if (!control || control.disabled) return false
        // Sample the frame where reception becomes possible, including on slow renderers.
        window.dispatchEvent(new KeyboardEvent('keydown', { key: shortcut, bubbles: true }))
        window.dispatchEvent(new KeyboardEvent('keyup', { key: shortcut, bubbles: true }))
        return true
      },
      { name: label, shortcut: key },
      { timeout: 20_000, polling: 'raf' },
    )
    .catch(async (error) => {
      throw new Error(`${label} indisponible. ${await gym.getByRole('status').textContent()}`, {
        cause: error,
      })
    })
}

async function throwAt(gym, canvas, { name, key }) {
  const page = gym.page()
  await button(gym, 'Quitter le terrain').hover()
  await gym.getByLabel('Viser un joueur').selectOption(name)
  await canvas.focus()
  await page.keyboard.down(key)
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-razor-court] button')].some(
      (control) => control.textContent.trim() === 'Lâcher le ballon' && !control.disabled,
    ),
  )
  await page.keyboard.up(key)
}

async function receivePirates(gym, canvas) {
  const flight = gym.locator('[data-court-phase="pirate"]')
  await flight.waitFor({ timeout: 20_000 })
  await canvas.focus()
  await gym.page().waitForFunction(() => {
    if (!document.querySelector('[data-razor-court] [data-court-phase="pirate"]')) return false
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }))
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'e', bubbles: true }))
    return true
  })
  await gym
    .getByRole('status')
    .filter({ hasText: /Gon reçoit, Killua le soutient|réceptionne la balle/ })
    .waitFor({ timeout: 25_000 })
}
