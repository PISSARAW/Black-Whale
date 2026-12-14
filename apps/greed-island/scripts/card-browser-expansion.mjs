import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { catchFieldCreature } from './card-browser-creatures.mjs'
import { beatRazor, store, walkNearby, walkToSite } from './card-browser-fresh-scenes.mjs'
import { activities, button, genthru, press, state } from './card-browser-island-scenes.mjs'

const scene = (page) => page.locator('.island-panel .exploration-view[aria-busy="false"]')

async function start(page) {
  await page.getByRole('radio', { name: 'Gon Freecss', exact: true }).check()
  await press(button(page, /^Commencer l’exploration/))
  await scene(page).waitFor({ timeout: 75_000 })
  assert.equal((await state(page)).book.jenny, 0)
  const { book } = await state(page)
  assert.deepEqual(book.specified, [])
  assert.deepEqual(book.free, [])
}

async function action(page, label) {
  await press(button(await activities(page), label))
}

async function exitSector(page) {
  if (!(await state(page)).sector) return
  const close = button(page, 'Fermer les actions de terrain')
  if (await close.isVisible()) await press(close)
  await press(button(page, 'Retour à l’île'))
  await scene(page).waitFor({ timeout: 75_000 })
}

async function horseAndLizard(page, step) {
  for (const id of ['585', '697']) {
    await catchFieldCreature(page, id, step)
    await store(page, id, 'libre')
    assert.ok((await state(page)).book.free.some((copy) => copy.id === id))
  }
  console.log(
    'Créatures · mauvais Nen refusé, Zetsu et Ten actifs, dos du lézard, deux cartes rangées.',
  )
}

export async function verifyExpansion(page) {
  const { points } = JSON.parse(readFileSync(process.env.GREED_QUEST_FIXTURES, 'utf8'))
  await start(page)
  console.log('NOUVELLE PARTIE · Gon, classeur vide.')
  const go = (site) => walkToSite(page, site, points[site])
  await go('16')
  await horseAndLizard(page, (point) => walkNearby(page, point))
  await walkNearby(page, points['16'])
  await action(page, 'Convertir un gros rocher')
  await store(page, '25008', 'libre')
  await go('40')
  await action(page, 'Assister à la réunion de Nickes')
  await action(page, 'Écouter la révélation de Genthru')
  const timer = page.getByRole('region', { name: 'Alliance de Nickes' }).locator('output')
  const remaining = Number(await timer.textContent())
  assert.ok(remaining > 0 && remaining <= 6000)
  await page.waitForFunction(
    (initial) =>
      Number(document.querySelector('[aria-label="Alliance de Nickes"] output')?.textContent) <
      initial,
    remaining,
  )
  await action(page, 'Voir l’issue du marché des Bombers')
  await exitSector(page)
  await go('67')
  await beatRazor(page, true)
  await exitSector(page)
  await go('68')
  const cave = await activities(page)
  const tide = button(cave, 'Attendre la marée du matin')
  if (await tide.isVisible()) await press(tide)
  await press(button(cave, 'Convertir l’entrée · 002'))
  await store(page, '002', 'imposée')
  assert.ok((await state(page)).book.specified.some(({ id }) => id === '002'))
  await exitSector(page)
  await go('77')
  await action(page, 'Balayer la lisière')
  assert.equal((await state(page)).book.field.fields['bombers:étape'], 'trahison')
  await action(page, 'Observer la tour de Shiso')
  await exitSector(page)
  await go('82')
  await action(page, 'Révéler sa forme avant le premier échange')
  await action(page, 'Jauger Bara sous la petite forme de Biscuit')
  await action(page, 'Reprendre sa vraie forme et frapper Bara')
  await exitSector(page)
  await go('83')
  await action(page, 'Forcer Sub à suivre les deux yo-yos')
  await action(page, 'Détourner son regard et lancer le second yo-yo')
  const side = (await state(page)).book.field.fields
  assert.equal(side['bombers:bara'], '2')
  assert.equal(side['bombers:sub'], '2')
  console.log('Bombers · compte à rebours, trahison, surveillance et les deux duels vérifiés.')
  await exitSector(page)
  await go('80')
  await genthru(page, (point) => walkNearby(page, point))
}

export async function verifyExpansionControls(page) {
  const { book } = JSON.parse(readFileSync(process.env.GREED_QUEST_FIXTURES, 'utf8'))
  async function reset(site) {
    await page.evaluate((fixture) => window.cardAudit.reset(fixture), { book, site })
    await scene(page).waitFor({ timeout: 75_000 })
    console.log(`Interface · lieu ${site} chargé.`)
  }
  await reset('67')
  await beatRazor(page, true)
  await reset('16')
  await horseAndLizard(page)
}
